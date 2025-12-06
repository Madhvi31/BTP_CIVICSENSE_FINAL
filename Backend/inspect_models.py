"""
Script to inspect your model files and understand their structure
Run this to debug what's in your saved models
"""
import torch
import pickle
import numpy as np

print("="*60)
print("INSPECTING MODEL FILES")
print("="*60)

# 1. Check meta.pkl
print("\n1. Checking meta.pkl...")
try:
    with open('models/meta.pkl', 'rb') as f:
        meta = pickle.load(f)
    print(f"✅ meta.pkl loaded successfully")
    print(f"Type: {type(meta)}")
    if isinstance(meta, dict):
        print(f"Keys: {meta.keys()}")
        for key, value in meta.items():
            print(f"  - {key}: {type(value)}")
    else:
        print(f"Content preview: {str(meta)[:200]}")
except Exception as e:
    print(f"❌ Error loading meta.pkl: {e}")

# 2. Check metadata.pkl
print("\n2. Checking metadata.pkl...")
try:
    with open('models/metadata.pkl', 'rb') as f:
        metadata = pickle.load(f)
    print(f"✅ metadata.pkl loaded successfully")
    print(f"Type: {type(metadata)}")
    if isinstance(metadata, dict):
        print(f"Keys: {metadata.keys()}")
        for key, value in metadata.items():
            print(f"  - {key}: {type(value)}")
    else:
        print(f"Content preview: {str(metadata)[:200]}")
except Exception as e:
    print(f"❌ Error loading metadata.pkl: {e}")

# 3. Check best_model_weighted_loss.pt
print("\n3. Checking best_model_weighted_loss.pt...")
try:
    checkpoint = torch.load('models/best_model_weighted_loss.pt', map_location='cpu')
    print(f"✅ Model loaded successfully")
    print(f"Type: {type(checkpoint)}")
    
    if isinstance(checkpoint, dict):
        print(f"Dictionary keys: {checkpoint.keys()}")
        if 'model_state_dict' in checkpoint:
            print("\nModel state_dict keys (first 10):")
            for i, key in enumerate(list(checkpoint['model_state_dict'].keys())[:10]):
                print(f"  {i+1}. {key}")
        if 'epoch' in checkpoint:
            print(f"Saved at epoch: {checkpoint['epoch']}")
        if 'optimizer_state_dict' in checkpoint:
            print("Contains optimizer state")
    else:
        print(f"Model class: {checkpoint.__class__.__name__}")
        try:
            print(f"Model structure:\n{checkpoint}")
        except:
            print("Could not print model structure")
            
except Exception as e:
    print(f"❌ Error loading best_model_weighted_loss.pt: {e}")

# 4. Check best_integrity_predictor.pt
print("\n4. Checking best_integrity_predictor.pt...")
try:
    checkpoint = torch.load('models/best_integrity_predictor.pt', map_location='cpu')
    print(f"✅ Model loaded successfully")
    print(f"Type: {type(checkpoint)}")
    
    if isinstance(checkpoint, dict):
        print(f"Dictionary keys: {checkpoint.keys()}")
    else:
        print(f"Model class: {checkpoint.__class__.__name__}")
            
except Exception as e:
    print(f"❌ Error loading best_integrity_predictor.pt: {e}")

# 5. Check user embeddings
print("\n5. Checking user_embeddings.npy...")
try:
    user_emb = np.load('models/user_embeddings.npy')
    print(f"✅ User embeddings loaded")
    print(f"Shape: {user_emb.shape}")
    print(f"Dtype: {user_emb.dtype}")
except Exception as e:
    print(f"❌ Error loading user_embeddings.npy: {e}")

# 6. Check user IDs
print("\n6. Checking user_ids.npy...")
try:
    user_ids = np.load('models/user_ids.npy', allow_pickle=True)
    print(f"✅ User IDs loaded")
    print(f"Shape: {user_ids.shape}")
    print(f"Sample IDs: {user_ids[:5]}")
except Exception as e:
    print(f"❌ Error loading user_ids.npy: {e}")

# 7. Check CSV
print("\n7. Checking translated_reviews.csv...")
try:
    import pandas as pd
    df = pd.read_csv('models/translated_reviews.csv')
    print(f"✅ CSV loaded")
    print(f"Shape: {df.shape}")
    print(f"Columns: {df.columns.tolist()}")
    print(f"\nFirst row sample:")
    print(df.iloc[0])
except Exception as e:
    print(f"❌ Error loading translated_reviews.csv: {e}")

print("\n" + "="*60)
print("INSPECTION COMPLETE")
print("="*60)