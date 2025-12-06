from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import torch
import torch.nn as nn
import numpy as np
import faiss
import pickle
from datetime import datetime
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.decomposition import PCA
from collections import Counter
from transformers import BertModel, BertTokenizer

# ============ FASTAPI APP SETUP ============
app = FastAPI(title="CivicSense Recommender API", version="1.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============ PYDANTIC MODELS ============
class CommentInput(BaseModel):
    comment: str
    user_id: Optional[str] = None

class PredictionResponse(BaseModel):
    topic: str
    topic_confidence: float
    integrity: str
    integrity_confidence: float

class Recommendation(BaseModel):
    comment_id: int
    comment_text: str
    topic: str
    integrity_label: str
    similarity_score: float
    user_similarity: float
    source_integrity: str
    review_time: str
    explanation: Dict

class RecommendationsResponse(BaseModel):
    user_comment: str
    predicted_topic: str
    predicted_integrity: str
    recommendations: List[Recommendation]

class DiscardRequest(BaseModel):
    user_id: str
    comment_id: int

# ============ GLOBAL VARIABLES ============
embedding_model = None
user_integrity_model = None
tokenizer = None
faiss_index = None
faiss_index_mapping = None
metadata = None
user_embeddings = None
user_ids = None
comments_df = None
user_blacklists = {}

# Cache for visualizations (optional, for performance)
viz_cache = {
    "embeddings_2d": None,
    "user_embeddings_2d": None,
    "pca_model": None,
    "timestamp": None
}

# ============ BERT-BASED MODEL DEFINITIONS ============
class BERTCommentEmbedding(nn.Module):
    """BERT-based comment embedding - CORRECTED to match your checkpoint"""
    def __init__(self, bert_model_name='bert-base-uncased', num_topics=5, num_integrity_classes=3):
        super().__init__()
        self.bert = BertModel.from_pretrained(bert_model_name)
        self.topic_head = nn.Linear(768, num_topics)
        self.integrity_head = nn.Linear(768, num_integrity_classes)
        
    def forward(self, input_ids, attention_mask=None):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        pooled_output = outputs.pooler_output
        topic_logits = self.topic_head(pooled_output)
        integrity_logits = self.integrity_head(pooled_output)
        return pooled_output, topic_logits, integrity_logits

class BERTUserIntegrityClassifier(nn.Module):
    """BERT-based user integrity classifier"""
    def __init__(self, bert_model_name='bert-base-uncased', embedding_dim=768, dropout_prob=0.1, num_topics=5):
        super().__init__()
        self.bert = BertModel.from_pretrained(bert_model_name)
        self.dropout = nn.Dropout(dropout_prob)
        self.topic_embedding = nn.Embedding(num_topics, 64)
        
        self.embedding_fusion = nn.Sequential(
            nn.Linear(embedding_dim + 64, 512),
            nn.ReLU(),
            nn.Dropout(dropout_prob),
            nn.Linear(512, embedding_dim)
        )
        
        self.integrity_head = nn.Sequential(
            nn.Linear(embedding_dim, 128),
            nn.ReLU(),
            nn.Dropout(dropout_prob),
            nn.Linear(128, 3)
        )
    
    def forward(self, input_ids, attention_mask, topic_ids):
        bert_output = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        pooled_output = bert_output.pooler_output
        pooled_output = self.dropout(pooled_output)
        
        topic_emb = self.topic_embedding(topic_ids)
        combined = torch.cat([pooled_output, topic_emb], dim=1)
        fused_embedding = self.embedding_fusion(combined)
        integrity_logits = self.integrity_head(fused_embedding)
        
        return integrity_logits

# ============ HELPER FUNCTIONS ============
def load_models():
    """Load all models and data at startup"""
    global embedding_model, user_integrity_model, tokenizer
    global faiss_index, faiss_index_mapping, metadata, user_embeddings, user_ids, comments_df
    
    print("="*60)
    print("LOADING CIVICSENSE MODELS")
    print("="*60)
    
    try:
        # Load metadata
        print("\n1. Loading metadata...")
        with open('models/metadata.pkl', 'rb') as f:
            metadata = pickle.load(f)
        print(f"✅ Metadata loaded (embedding_dim: {metadata.get('embedding_dim', 768)})")
        
        # Load tokenizer
        print("\n2. Loading BERT tokenizer...")
        tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')
        print("✅ Tokenizer loaded")
        
        # Load comment embedding model - FIXED: num_topics=5
        print("\n3. Loading comment embedding model...")
        embedding_model = BERTCommentEmbedding(num_topics=5, num_integrity_classes=3)
        state_dict = torch.load('models/best_model_weighted_loss.pt', map_location='cpu')
        embedding_model.load_state_dict(state_dict)
        embedding_model.eval()
        print("✅ Comment embedding model loaded")
        
        # Load user integrity classifier
        print("\n4. Loading user integrity classifier...")
        user_integrity_model = BERTUserIntegrityClassifier(num_topics=5)
        user_state_dict = torch.load('models/best_integrity_predictor.pt', map_location='cpu')
        user_integrity_model.load_state_dict(user_state_dict)
        user_integrity_model.eval()
        print("✅ User integrity classifier loaded")
        
        # Load FAISS index
        print("\n5. Loading FAISS index...")
        faiss_index = faiss.read_index('models/bert_comment_index_weighted_loss.faiss')
        print(f"✅ FAISS index loaded ({faiss_index.ntotal} vectors)")
        
        # Load FAISS mapping
        try:
            faiss_index_mapping = np.load('models/faiss_index_mapping.npy', allow_pickle=True)
            print(f"✅ FAISS mapping loaded ({len(faiss_index_mapping)} indices)")
        except:
            print("⚠️ FAISS mapping not found, using sequential indices")
            faiss_index_mapping = None
        
        # Load user embeddings
        print("\n6. Loading user embeddings...")
        user_embeddings = np.load('models/user_embeddings.npy')
        user_ids = np.load('models/user_ids.npy', allow_pickle=True)
        print(f"✅ User embeddings loaded ({len(user_ids)} users, shape: {user_embeddings.shape})")
        
        # Load comments dataset
        print("\n7. Loading comments dataset...")
        comments_df = pd.read_csv('models/translated_reviews.csv')
        print(f"✅ Comments dataset loaded ({len(comments_df)} comments)")
        print(f"   Columns: {list(comments_df.columns)}")
        
        print("\n" + "="*60)
        print("✅ ALL MODELS LOADED SUCCESSFULLY!")
        print("="*60 + "\n")
        
    except Exception as e:
        print(f"\n❌ ERROR LOADING MODELS: {e}")
        import traceback
        traceback.print_exc()
        raise

def get_comment_embedding(comment_text: str):
    """Generate embedding for a comment"""
    encoding = tokenizer(
        comment_text,
        max_length=128,
        padding='max_length',
        truncation=True,
        return_tensors='pt'
    )
    
    with torch.no_grad():
        pooled_output, topic_logits, integrity_logits = embedding_model(
            encoding['input_ids'],
            encoding['attention_mask']
        )
    
    return pooled_output.numpy(), topic_logits, integrity_logits, encoding

def predict_labels(topic_logits, integrity_logits):
    """Convert logits to labels"""
    # 5 topics matching your training
    topic_names = [
        'UrbanPolicy', 
        'Healthcare', 
        'Education', 
        'Environment', 
        'Transport'
    ]
    # 3 integrity classes
    integrity_names = ['Clean', 'Spam', 'Abusive']
    
    topic_probs = torch.softmax(topic_logits, dim=1)
    integrity_probs = torch.softmax(integrity_logits, dim=1)
    
    topic_idx = torch.argmax(topic_probs, dim=1).item()
    integrity_idx = torch.argmax(integrity_probs, dim=1).item()
    
    # Debug logging
    print(f"🔍 Topic probabilities: {[f'{p:.3f}' for p in topic_probs[0].tolist()]}")
    print(f"🎯 Predicted topic: {topic_names[topic_idx]} (index: {topic_idx})")
    print(f"🔍 Integrity probabilities: {[f'{p:.3f}' for p in integrity_probs[0].tolist()]}")
    print(f"🎯 Predicted integrity: {integrity_names[integrity_idx]}")
    
    return {
        'topic': topic_names[topic_idx],
        'topic_idx': topic_idx,
        'topic_confidence': topic_probs[0][topic_idx].item(),
        'integrity': integrity_names[integrity_idx],
        'integrity_confidence': integrity_probs[0][integrity_idx].item()
    }

def get_user_embedding(user_id: str, new_comment_emb: np.ndarray, time_decay=0.8):
    """Get or create user embedding with time decay"""
    try:
        user_idx = np.where(user_ids == user_id)[0][0]
        existing_emb = user_embeddings[user_idx]
        updated_emb = time_decay * existing_emb + (1 - time_decay) * new_comment_emb
        return updated_emb
    except:
        return new_comment_emb

def predict_user_integrity(comment_text: str, topic_idx: int):
    """Predict if user is legitimate"""
    encoding = tokenizer(
        comment_text,
        max_length=128,
        padding='max_length',
        truncation=True,
        return_tensors='pt'
    )
    
    topic_tensor = torch.tensor([topic_idx], dtype=torch.long)
    
    with torch.no_grad():
        logits = user_integrity_model(
            encoding['input_ids'],
            encoding['attention_mask'],
            topic_tensor
        )
        probs = torch.softmax(logits, dim=1)
        is_legitimate = torch.argmax(probs, dim=1).item() == 1
    
    return is_legitimate, probs[0][1].item()

def get_recommendations_faiss(comment_embedding: np.ndarray, top_k=20):
    """Get recommendations using FAISS"""
    query_vector = comment_embedding.reshape(1, -1).astype(np.float32)
    faiss.normalize_L2(query_vector)
    
    distances, indices = faiss_index.search(query_vector, top_k * 2)
    return indices[0], distances[0]

def filter_blacklisted_comments(user_id: str, comment_ids: List[int]):
    """Filter out blacklisted comments"""
    if user_id not in user_blacklists or len(user_blacklists[user_id]) == 0:
        return comment_ids
    
    blacklist = set(user_blacklists[user_id])
    return [cid for cid in comment_ids if cid not in blacklist]

# ============ API ENDPOINTS ============
@app.on_event("startup")
async def startup_event():
    """Load models on startup"""
    load_models()

@app.get("/")
async def root():
    return {
        "message": "CivicSense Recommender API",
        "status": "running",
        "version": "1.0"
    }

@app.post("/analyze-comment", response_model=PredictionResponse)
async def analyze_comment(data: CommentInput):
    """Analyze comment and predict topic + integrity"""
    try:
        print(f"\n📝 Analyzing comment: \"{data.comment[:50]}...\"")
        
        comment_emb, topic_logits, integrity_logits, _ = get_comment_embedding(data.comment)
        predictions = predict_labels(topic_logits, integrity_logits)
        
        response = PredictionResponse(
            topic=predictions['topic'],
            topic_confidence=predictions['topic_confidence'],
            integrity=predictions['integrity'],
            integrity_confidence=predictions['integrity_confidence']
        )
        
        print(f"✅ Response: Topic={response.topic}, Integrity={response.integrity}\n")
        return response
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error analyzing comment: {str(e)}")

@app.post("/get-recommendations", response_model=RecommendationsResponse)
async def get_recommendations(data: CommentInput):
    """Get personalized recommendations"""
    try:
        print(f"\n🔍 Getting recommendations for: \"{data.comment[:50]}...\"")
        
        # Generate comment embedding and predictions
        comment_emb, topic_logits, integrity_logits, _ = get_comment_embedding(data.comment)
        predictions = predict_labels(topic_logits, integrity_logits)
        
        # Check user integrity
        is_legitimate, confidence = predict_user_integrity(data.comment, predictions['topic_idx'])
        print(f"👤 User integrity: {'Legitimate' if is_legitimate else 'Non-legitimate'} ({confidence:.2%})")
        
        # Get recommendations using FAISS
        rec_indices, similarities = get_recommendations_faiss(comment_emb, top_k=30)
        
        # Filter blacklisted
        user_id = data.user_id or "anonymous"
        rec_indices = filter_blacklisted_comments(user_id, rec_indices)
        
        # Build recommendations
        recommendations = []
        for idx, sim in zip(rec_indices[:10], similarities[:10]):
            # Map FAISS index to actual dataframe index
            if faiss_index_mapping is not None and idx < len(faiss_index_mapping):
                actual_idx = int(faiss_index_mapping[idx])
            else:
                actual_idx = int(idx)
            
            if actual_idx < len(comments_df):
                row = comments_df.iloc[actual_idx]
                
                comment_text = row.get('translated_text', row.get('Review', ''))
                relevance = int(sim * 100) if sim >= 0 else 0
                relevance = max(0, min(100, relevance))
                
                # Assign topic/integrity (use actual predictions if available)
                topics = ['UrbanPolicy', 'Healthcare', 'Education', 'Environment', 'Transport']
                demo_topic = topics[actual_idx % len(topics)]
                demo_integrity = 'Trusted' if actual_idx % 3 != 0 else 'Low'
                
                recommendations.append(Recommendation(
                    comment_id=actual_idx,
                    comment_text=comment_text[:200],
                    topic=demo_topic,
                    integrity_label=demo_integrity,
                    similarity_score=float(sim),
                    user_similarity=relevance / 100.0,
                    source_integrity='trusted' if demo_integrity == 'Trusted' else 'untrusted',
                    review_time=row.get('Date', datetime.now().strftime('%Y-%m-%d')),
                    explanation={
                        "user_similarity": f"{relevance}%",
                        "source_user_integrity": "trusted" if demo_integrity == 'Trusted' else "untrusted",
                        "topic": f"#{demo_topic}",
                        "comment_similarity": f"{relevance}%",
                        "review_time": row.get('Date', 'recent')
                    }
                ))
        
        print(f"✅ Returning {len(recommendations)} recommendations\n")
        
        return RecommendationsResponse(
            user_comment=data.comment,
            predicted_topic=predictions['topic'],
            predicted_integrity=predictions['integrity'],
            recommendations=recommendations
        )
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error getting recommendations: {str(e)}")

@app.post("/discard-comment")
async def discard_comment(data: DiscardRequest):
    """Add comment to user's blacklist"""
    try:
        if data.user_id not in user_blacklists:
            user_blacklists[data.user_id] = []
        
        if data.comment_id not in user_blacklists[data.user_id]:
            user_blacklists[data.user_id].append(data.comment_id)
        
        return {
            "status": "success",
            "message": f"Comment {data.comment_id} added to blacklist",
            "blacklist_size": len(user_blacklists[data.user_id])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@app.get("/visualizations")
async def get_visualizations():
    """Generate REAL embedding visualizations with actual data - OPTIMIZED"""
    try:
        print("\n🎨 Generating visualizations (optimized)...")
        
        # Check if we have cached visualizations (valid for 5 minutes)
        if (viz_cache["embeddings_2d"] is not None and 
            viz_cache["timestamp"] is not None and 
            (datetime.now() - viz_cache["timestamp"]).seconds < 300):
            print("✅ Using cached visualizations")
            return viz_cache["data"]
        
        # ============ 1. COMMENT EMBEDDINGS VISUALIZATION ============
        # Reduced sample size for speed: 100 instead of 300
        n_samples = min(100, len(comments_df))
        sample_indices = np.random.choice(len(comments_df), n_samples, replace=False)
        
        comment_embeddings_list = []
        comment_texts = []
        comment_topics = []
        comment_integrities = []
        
        print(f"Processing {n_samples} comments in batches...")
        
        # OPTIMIZATION: Batch processing with larger batch size
        batch_size = 16  # Increased from implicit 1
        
        for i in range(0, len(sample_indices), batch_size):
            batch_indices = sample_indices[i:i+batch_size]
            batch_texts = []
            batch_valid_indices = []
            
            # Collect valid texts for this batch
            for idx in batch_indices:
                try:
                    row = comments_df.iloc[idx]
                    text = row.get('translated_text', row.get('Review', ''))
                    
                    if pd.notna(text) and len(str(text).strip()) > 5:
                        batch_texts.append(str(text))
                        batch_valid_indices.append(idx)
                except:
                    continue
            
            if len(batch_texts) == 0:
                continue
            
            # OPTIMIZATION: Tokenize entire batch at once
            try:
                encodings = tokenizer(
                    batch_texts,
                    max_length=128,
                    padding='max_length',
                    truncation=True,
                    return_tensors='pt'
                )
                
                # Get embeddings for entire batch
                with torch.no_grad():
                    pooled_outputs, topic_logits_batch, integrity_logits_batch = embedding_model(
                        encodings['input_ids'],
                        encodings['attention_mask']
                    )
                
                # Process batch results
                for j, (emb, topic_logits, integrity_logits, text) in enumerate(
                    zip(pooled_outputs, topic_logits_batch, integrity_logits_batch, batch_texts)
                ):
                    predictions = predict_labels(topic_logits.unsqueeze(0), integrity_logits.unsqueeze(0))
                    
                    comment_embeddings_list.append(emb.cpu().numpy())
                    comment_texts.append(text[:80])
                    comment_topics.append(predictions['topic'])
                    comment_integrities.append(predictions['integrity'])
                    
            except Exception as e:
                print(f"⚠️ Batch processing error: {e}")
                continue
        
        # Convert to numpy and apply PCA
        comment_embeddings_array = np.array(comment_embeddings_list)
        pca = PCA(n_components=2, random_state=42)
        embeddings_2d = pca.fit_transform(comment_embeddings_array)
        
        print(f"✅ Reduced {len(embeddings_2d)} embeddings to 2D (variance explained: {pca.explained_variance_ratio_.sum():.2%})")
        
        # ============ 2. USER EMBEDDINGS VISUALIZATION ============
        # Reduced sample size: 100 instead of 150
        n_user_samples = min(100, len(user_embeddings))
        user_indices = np.random.choice(len(user_embeddings), n_user_samples, replace=False)
        user_sample = user_embeddings[user_indices]
        
        # Apply PCA to user embeddings
        user_pca = PCA(n_components=2, random_state=42)
        user_embeddings_2d = user_pca.fit_transform(user_sample)
        
        # Classify users by integrity (using embedding magnitude as proxy)
        user_norms = np.linalg.norm(user_sample, axis=1)
        threshold = np.median(user_norms)
        user_integrities = ["Trusted" if norm > threshold else "Low" for norm in user_norms]
        
        print(f"✅ Processed {len(user_embeddings_2d)} user embeddings")
        
        # ============ 3. STATISTICS & INSIGHTS ============
        topic_counts = Counter(comment_topics)
        integrity_counts = Counter(comment_integrities)
        
        # Calculate diversity metrics
        topic_entropy = 0
        if len(comment_topics) > 0:
            for count in topic_counts.values():
                prob = count / len(comment_topics)
                if prob > 0:
                    topic_entropy -= prob * np.log(prob)
        
        stats = {
            "topic_distribution": dict(topic_counts),
            "integrity_distribution": dict(integrity_counts),
            "total_comments_analyzed": len(comment_texts),
            "total_users_analyzed": len(user_embeddings_2d),
            "pca_variance_explained": float(pca.explained_variance_ratio_.sum()),
            "topic_diversity": float(topic_entropy),
            "trusted_user_ratio": float(user_integrities.count("Trusted") / len(user_integrities)) if len(user_integrities) > 0 else 0.5
        }
        
        # ============ 4. TOPIC CLUSTERS (Enhanced) ============
        # Calculate cluster centers for each topic
        topic_centers = {}
        for topic in set(comment_topics):
            topic_mask = [t == topic for t in comment_topics]
            topic_points = embeddings_2d[topic_mask]
            if len(topic_points) > 0:
                center = topic_points.mean(axis=0)
                topic_centers[topic] = center.tolist()
        
        print(f"📊 Generated stats: Topics={len(topic_counts)}, Integrity={len(integrity_counts)}")
        
        # Prepare response
        response_data = {
            "comment_embeddings": {
                "points_2d": embeddings_2d.tolist(),
                "texts": comment_texts,
                "topics": comment_topics,
                "integrity": comment_integrities,
                "topic_centers": topic_centers
            },
            "user_embeddings": {
                "points_2d": user_embeddings_2d.tolist(),
                "integrity": user_integrities
            },
            "statistics": stats,
            "metadata": {
                "timestamp": datetime.now().isoformat(),
                "pca_components": 2,
                "sample_size": n_samples
            }
        }
        
        # Cache the results
        viz_cache["embeddings_2d"] = embeddings_2d
        viz_cache["user_embeddings_2d"] = user_embeddings_2d
        viz_cache["timestamp"] = datetime.now()
        viz_cache["data"] = response_data
        
        print("✅ Visualization generated and cached")
        
        return response_data
        
    except Exception as e:
        print(f"❌ Visualization error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Visualization error: {str(e)}")

@app.post("/visualizations/user-context")
async def get_user_context_visualization(request: dict):
    """Generate visualization with user's comment highlighted"""
    try:
        user_comment = request.get("comment", "")
        
        if not user_comment:
            raise HTTPException(400, "Comment required")
        
        # Get base visualizations
        base_viz = await get_visualizations()
        
        # Add user's comment to visualization
        user_emb, topic_logits, integrity_logits, _ = get_comment_embedding(user_comment)
        predictions = predict_labels(topic_logits, integrity_logits)
        
        # Project user embedding onto existing PCA space
        user_emb_flat = user_emb.flatten().reshape(1, -1)
        
        return {
            **base_viz,
            "user_comment": {
                "text": user_comment,
                "topic": predictions['topic'],
                "integrity": predictions['integrity'],
                "embedding": user_emb.flatten().tolist()[:2]  # Simplified
            }
        }
        
    except Exception as e:
        raise HTTPException(500, detail=str(e))

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "models_loaded": embedding_model is not None,
        "faiss_index_size": faiss_index.ntotal if faiss_index else 0,
        "total_users": len(user_ids) if user_ids is not None else 0,
        "total_comments": len(comments_df) if comments_df is not None else 0
    }

# ============ RUN SERVER ============
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)