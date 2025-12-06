import torch
import numpy as np
import pandas as pd
import faiss
from transformers import BertModel, BertTokenizer
from tqdm import tqdm
import os

# Suppress warnings
import warnings
warnings.filterwarnings("ignore")

print("="*60)
print("BUILDING FAISS INDEX FROM COMMENT EMBEDDINGS (CORRECTED)")
print("="*60)

# ============ 1. DEFINE SIMPLE ARCHITECTURE (Matches your .pt file) ============
class BERTCommentEmbedding(torch.nn.Module):
    def __init__(self, bert_model_name='bert-base-uncased', num_topics=5, num_integrity_classes=3):
        super().__init__()
        self.bert = BertModel.from_pretrained(bert_model_name)
        # Standard Linear Heads (No Fusion Layer)
        self.topic_head = torch.nn.Linear(768, num_topics)
        self.integrity_head = torch.nn.Linear(768, num_integrity_classes)
        
    def forward(self, input_ids, attention_mask=None, topic_ids=None):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        pooled_output = outputs.pooler_output
        topic_logits = self.topic_head(pooled_output)
        integrity_logits = self.integrity_head(pooled_output)
        return pooled_output, topic_logits, integrity_logits

# ============ 2. LOAD MODEL ============
print("\n1. Loading BERT model...")
try:
    tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')
    model = BERTCommentEmbedding(num_topics=5, num_integrity_classes=3)
    
    # Load your specific checkpoint
    state_dict = torch.load('models/best_model_weighted_loss.pt', map_location='cpu')
    model.load_state_dict(state_dict)
    model.eval()
    print("✅ Model loaded successfully (Architecture matched)")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    print("   (Make sure 'models/best_model_weighted_loss.pt' exists!)")
    exit(1)

# ============ 3. LOAD CSV DATA ============
print("\n2. Loading comments dataset...")
try:
    df = pd.read_csv('models/translated_reviews.csv')
    print(f"✅ Loaded {len(df)} comments")
except Exception as e:
    print(f"❌ Error loading CSV: {e}")
    exit(1)

# ============ 4. GENERATE EMBEDDINGS ============
print("\n3. Generating embeddings (this takes 2-5 mins)...")
embeddings = []
valid_indices = []
batch_size = 32

for i in tqdm(range(0, len(df), batch_size), desc="Processing"):
    batch_df = df.iloc[i:i+batch_size]
    batch_texts = []
    batch_indices = []
    
    for idx, row in batch_df.iterrows():
        # Handle missing or non-string data
        text = row['translated_text'] if pd.notna(row.get('translated_text')) else ""
        if len(str(text)) > 5:
            batch_texts.append(str(text))
            batch_indices.append(idx)
            
    if not batch_texts:
        continue
        
    try:
        # Tokenize
        encoded = tokenizer(batch_texts, max_length=128, padding='max_length', truncation=True, return_tensors='pt')
        
        # Inference
        with torch.no_grad():
            batch_emb, _, _ = model(encoded['input_ids'], encoded['attention_mask'])
            embeddings.extend(batch_emb.numpy())
            
        valid_indices.extend(batch_indices)
    except Exception as e:
        print(f"Error in batch {i}: {e}")

embeddings = np.array(embeddings).astype('float32')
print(f"✅ Generated {len(embeddings)} embeddings")

# ============ 5. BUILD & SAVE FAISS ============
print("\n4. Building and Saving FAISS Index...")
index = faiss.IndexFlatIP(embeddings.shape[1]) # Inner Product (Cosine)
faiss.normalize_L2(embeddings)
index.add(embeddings)

# Save the index AND the mapping
faiss.write_index(index, 'models/bert_comment_index_weighted_loss.faiss')
np.save('models/faiss_index_mapping.npy', np.array(valid_indices))

print("✅ Saved 'models/bert_comment_index_weighted_loss.faiss'")
print("✅ Saved 'models/faiss_index_mapping.npy'")
print("\nDONE! Now restart 'python main.py' and your recommendations will work.")