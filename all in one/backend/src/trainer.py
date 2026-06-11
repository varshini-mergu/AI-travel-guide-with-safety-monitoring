import pandas as pd
import pickle
import os
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def train_models():
    base_data_path = r"c:\Users\shiva\finalll\AI-Travel-Guide\data"
    base_model_path = r"c:\Users\shiva\finalll\AI-Travel-Guide\models"
    
    if not os.path.exists(base_model_path):
        os.makedirs(base_model_path)

    # 1. Train Destination Model
    print("Training Destination Model...")
    dest = pd.read_csv(os.path.join(base_data_path, "destinations.csv"))
    dest["features"] = (
        dest["category"].fillna("") + " " +
        dest["budget_level"].fillna("") + " " +
        dest["best_season"].fillna("") + " " +
        dest["description"].fillna("")
    )
    vectorizer = TfidfVectorizer(stop_words="english")
    feature_matrix = vectorizer.fit_transform(dest["features"])
    
    with open(os.path.join(base_model_path, "destination_model.pkl"), "wb") as f:
        pickle.dump((vectorizer, feature_matrix, dest), f)
    print("Destination Model saved.")

    # 2. Train Hotel Model
    print("Training Hotel Model...")
    hotels = pd.read_csv(os.path.join(base_data_path, "hotels.csv"))
    # Assuming columns: hotel_name, city, hotel_type, amenities
    hotels["features"] = (
        hotels["hotel_name"].fillna("") + " " +
        hotels["city"].fillna("") + " " +
        hotels["hotel_type"].fillna("") + " " +
        hotels["amenities"].fillna("")
    )
    h_vectorizer = TfidfVectorizer(stop_words="english")
    h_matrix = h_vectorizer.fit_transform(hotels["features"])
    
    with open(os.path.join(base_model_path, "hotel_model.pkl"), "wb") as f:
        pickle.dump((h_vectorizer, h_matrix, hotels), f)
    print("Hotel Model saved.")

    # 3. Train Restaurant Model
    print("Training Restaurant Model...")
    rest = pd.read_csv(os.path.join(base_data_path, "restaurants.csv"))
    # Assuming columns: restaurant_name, city, cuisine_type, dietary_options
    rest["features"] = (
        rest["restaurant_name"].fillna("") + " " +
        rest["city"].fillna("") + " " +
        rest["cuisine_type"].fillna("") + " " +
        rest["dietary_options"].fillna("")
    )
    r_vectorizer = TfidfVectorizer(stop_words="english")
    r_matrix = r_vectorizer.fit_transform(rest["features"])
    
    with open(os.path.join(base_model_path, "restaurant_model.pkl"), "wb") as f:
        pickle.dump((r_vectorizer, r_matrix, rest), f)
    print("Restaurant Model saved.")

if __name__ == "__main__":
    train_models()
