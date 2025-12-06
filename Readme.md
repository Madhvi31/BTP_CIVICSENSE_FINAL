# 🏛️ CivicSense - Integrity-Aware Civic Comment Recommender System

An intelligent recommendation system for civic engagement platforms that provides personalized, integrity-filtered comment recommendations using BERT embeddings and user behavior analysis.

## 🎯 Features

- **Real-time Comment Analysis**: Predicts topic and integrity of civic comments
- **Personalized Recommendations**: Uses user embeddings with time-decay for contextual recommendations
- **Integrity Filtering**: Classifies users and comments to prevent spam/abuse
- **FAISS-powered Search**: Fast similarity search over 14K+ comments
- **Interactive Visualizations**: PCA-projected embedding spaces for comments and users
- **Blacklist Management**: Users can discard unwanted recommendations

##  Architecture

### Backend (FastAPI)
- **BERT-based Embedding Model**: Generates 768-dimensional embeddings
- **Multi-task Learning**: Simultaneous topic (5 classes) and integrity (3 classes) prediction
- **User Integrity Classifier**: Identifies legitimate vs non-legitimate users
- **FAISS Index**: Efficient similarity search with ~15K vectors

### Frontend (React)
- **Input Screen**: Real-time comment analysis
- **Recommendations Screen**: Personalized comment suggestions with explanations
- **Visualizations**: Interactive scatter plots and statistics

## Models

1. **Comment Embedding Model** (`best_model_weighted_loss.pt`)
   - Architecture: BERT-base + classification heads
   - Topics: UrbanPolicy, Healthcare, Education, Environment, Transport
   - Integrity: Clean, Spam, Abusive

2. **User Integrity Classifier** (`best_integrity_predictor.pt`)
   - Combines BERT embeddings with topic information
   - Predicts user trustworthiness

3. **FAISS Index** (`bert_comment_index_weighted_loss.faiss`)
   - 14,864 comment embeddings
   - Normalized for cosine similarity

##  Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 14+
- Git

### Backend Setup

```bash
# 1. Clone repository
git clone https://github.com/yourusername/civicsense.git
cd civicsense

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Download model files (see Model Files section below)
# Place in Backend/models/ directory

# 5. Run backend
cd Backend
python main.py
```

Backend will run on: `http://localhost:8000`

### Frontend Setup

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Start development server
npm start
```

Frontend will run on: `http://localhost:3000`

## 📁 Project Structure

```
civicsense/
├── Backend/
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt        # Python dependencies
│   ├── build_faiss_index.py   # FAISS index builder
│   └── models/                # Model files (see below)
│       ├── best_model_weighted_loss.pt
│       ├── best_integrity_predictor.pt
│       ├── bert_comment_index_weighted_loss.faiss
│       ├── faiss_index_mapping.npy
│       ├── user_embeddings.npy
│       ├── user_ids.npy
│       ├── metadata.pkl
│       └── translated_reviews.csv
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── InputScreen.js
│   │   ├── RecommendationsScreen.js
│   │   ├── VisualizationsScreen.js
│   │   ├── api.js
│   │   └── App.css
│   ├── package.json
│   └── public/
├── .gitignore
└── README.md
```

## Model Files (Not in Repository)

Due to file size limitations, model files are not included in the repository. Download them separately:

### Required Files:
- `best_model_weighted_loss.pt` (~440 MB)
- `best_integrity_predictor.pt` (~440 MB)
- `bert_comment_index_weighted_loss.faiss` (~45 MB)
- `faiss_index_mapping.npy` (~500 KB)
- `user_embeddings.npy` (~4 MB)
- `user_ids.npy` (~50 KB)
- `metadata.pkl` (~1 KB)
- `translated_reviews.csv` (~5 MB)

**Download Link**: [Add your Google Drive/Dropbox link here]

### Building FAISS Index (Alternative)

If you have the trained models but not the FAISS index:

```bash
cd Backend
python build_faiss_index.py
```

This will generate:
- `bert_comment_index_weighted_loss.faiss`
- `faiss_index_mapping.npy`

## 🔧 Configuration

### Backend Configuration
Edit `main.py` to change:
- **Port**: Default 8000
- **Sample sizes**: For faster visualizations
- **Cache duration**: Default 5 minutes

### Frontend Configuration
Edit `api.js` to change:
- **Backend URL**: Default `http://localhost:8000`

##  API Endpoints

### Core Endpoints
- `POST /analyze-comment` - Analyze single comment
- `POST /get-recommendations` - Get personalized recommendations
- `POST /discard-comment` - Blacklist a comment
- `GET /visualizations` - Get embedding visualizations
- `GET /health` - Health check

### Example Request

```bash
curl -X POST "http://localhost:8000/analyze-comment" \
  -H "Content-Type: application/json" \
  -d '{"comment": "We need better healthcare facilities"}'
```

### Example Response

```json
{
  "topic": "Healthcare",
  "topic_confidence": 0.92,
  "integrity": "Clean",
  "integrity_confidence": 0.88
}
```

## 📈 Performance

- **Comment Analysis**: ~100-200ms per comment
- **Recommendations**: ~500ms-1s (with FAISS)
- **Visualizations**: ~5-10s (cached for 5 minutes)
- **FAISS Search**: ~10ms for top-20 results

## 🛠️ Technologies Used

### Backend
- FastAPI
- PyTorch
- Transformers (BERT)
- FAISS
- scikit-learn
- NumPy, Pandas

### Frontend
- React
- Chart.js / react-chartjs-2
- Axios
- CSS3

## 🔒 Security Considerations

- CORS configured for localhost only
- No API authentication (add for production)
- Sensitive data (models) excluded from repository
- Input validation on all endpoints
