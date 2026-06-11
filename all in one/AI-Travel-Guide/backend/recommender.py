import pandas as pd
import pickle
from sklearn.metrics.pairwise import cosine_similarity
import os

class RecommenderSystem:
    def __init__(self, models_dir="../models"):
        self.models_dir = models_dir
        self.dest_model = self._load_model("destination_model.pkl")
        # Load other models similarly if needed
        
    def _load_model(self, filename):
        path = os.path.join(self.models_dir, filename)
        if not os.path.exists(path):
            print(f"Warning: Model {filename} not found at {path}")
            return None
        with open(path, "rb") as f:
            return pickle.load(f)

    def recommend_destinations(self, query: str, top_n: int = 5):
        if not self.dest_model:
            return []
            
        vectorizer, feature_matrix, df = self.dest_model
        
        # Transform user query
        user_vec = vectorizer.transform([query])
        
        # Calculate similarity
        scores = cosine_similarity(user_vec, feature_matrix)
        
        # Get top indices
        indices = scores.argsort()[0][-top_n:][::-1]
        
        # Return results as list of dicts
        results = df.iloc[indices][
            ["place", "country", "category", "budget_level", "rating", "description"]
        ].to_dict(orient="records")
        
        return results

# Initialize the system
recommender = RecommenderSystem()
