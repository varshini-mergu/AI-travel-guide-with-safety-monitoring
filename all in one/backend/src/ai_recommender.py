import sys
import pandas as pd
import pickle
import json
import os

def recommend(query):
    # Base path for models
    base_path = r"c:\Users\dabed\travel\finalll\AI-Travel-Guide\models"
    
    try:
        # Load Destination Model
        with open(os.path.join(base_path, "destination_model.pkl"), "rb") as f:
            dest_vectorizer, dest_matrix, dest_df = pickle.load(f)
            
        # Load Hotel Model (assuming it's similar)
        # In the notebook they seemed to have one for destinations and one for hotel/restaurant
        with open(os.path.join(base_path, "hotel_model.pkl"), "rb") as f:
            hotel_vectorizer, hotel_matrix, hotel_df = pickle.load(f)
            
        with open(os.path.join(base_path, "restaurant_model.pkl"), "rb") as f:
            rest_vectorizer, rest_matrix, rest_df = pickle.load(f)
            
        # Recommend Destinations
        dest_vec = dest_vectorizer.transform([query])
        from sklearn.metrics.pairwise import cosine_similarity
        dest_scores = cosine_similarity(dest_vec, dest_matrix)
        dest_indices = dest_scores.argsort()[0][-5:][::-1]
        destinations = dest_df.iloc[dest_indices][["place", "country", "category", "rating"]].to_dict('records')
        
        # Recommend Hotels
        hotel_vec = hotel_vectorizer.transform([query])
        hotel_scores = cosine_similarity(hotel_vec, hotel_matrix)
        hotel_indices = hotel_scores.argsort()[0][-5:][::-1]
        hotels = hotel_df.iloc[hotel_indices][["hotel_name", "city", "price_per_night", "rating"]].to_dict('records')
        
        # Recommend Restaurants
        rest_vec = rest_vectorizer.transform([query])
        rest_scores = cosine_similarity(rest_vec, rest_matrix)
        rest_indices = rest_scores.argsort()[0][-5:][::-1]
        restaurants = rest_df.iloc[rest_indices][["restaurant_name", "city", "cuisine_type", "rating"]].to_dict('records')
        
        return {
            "destinations": destinations,
            "hotels": hotels,
            "restaurants": restaurants
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) > 1:
        query = " ".join(sys.argv[1:])
        result = recommend(query)
        print(json.dumps(result))
    else:
        print(json.dumps({"error": "No query provided"}))
