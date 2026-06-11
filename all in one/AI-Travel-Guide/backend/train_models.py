import pandas as pd
import pickle
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def train_destination_model():
    print("Training Destination Model...")
    data_path = "../data/destinations.csv"
    model_path = "../models/destination_model.pkl"
    
    if not os.path.exists(data_path):
        print(f"Error: {data_path} not found.")
        return

    dest = pd.read_csv(data_path)
    
    # Create features
    dest["features"] = (
        dest["category"] + " " +
        dest["budget_level"] + " " +
        dest["best_season"] + " " +
        dest["description"]
    )
    
    # Vectorize
    vectorizer = TfidfVectorizer(stop_words="english")
    feature_matrix = vectorizer.fit_transform(dest["features"].fillna(""))
    
    # Save
    with open(model_path, "wb") as f:
        pickle.dump((vectorizer, feature_matrix, dest), f)
        
    print(f"✅ Model saved to {model_path}")

def train_hotel_restaurant_models():
    # Placeholder if we need to implement this
    pass

if __name__ == "__main__":
    train_destination_model()
