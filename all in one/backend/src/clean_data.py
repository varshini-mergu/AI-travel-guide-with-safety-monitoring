import pandas as pd
import random
import os

# Define clean Indian data
indian_destinations = [
    {"place": "Goa", "category": "Beach", "budget_level": "Medium", "best_season": "Winter", "description": "Paradise for beach lovers, famous for nightlife and seafood.", "rating": 4.8},
    {"place": "Manali", "category": "Mountain", "budget_level": "Medium", "best_season": "Winter", "description": "Scenic hill station perfect for adventure and snow lovers.", "rating": 4.7},
    {"place": "Kerala", "category": "Nature", "budget_level": "Medium", "best_season": "Spring", "description": "God's own country, famous for backwaters and lush greenery.", "rating": 4.9},
    {"place": "Delhi", "category": "City", "budget_level": "Medium", "best_season": "Autumn", "description": "Capital city with rich history and iconic monuments like Red Fort.", "rating": 4.5},
    {"place": "Mumbai", "category": "City", "budget_level": "Medium", "best_season": "Winter", "description": "The city that never sleeps, home to Bollywood and Marine Drive.", "rating": 4.6},
    {"place": "Shimla", "category": "Mountain", "budget_level": "Medium", "best_season": "Winter", "description": "Queen of hills, perfect for a colonial-era vibe and views.", "rating": 4.4},
    {"place": "Jaipur", "category": "Cultural", "budget_level": "Medium", "best_season": "Winter", "description": "The Pink City, famous for its majestic palaces and forts.", "rating": 4.7},
    {"place": "Agra", "category": "Historical", "budget_level": "Medium", "best_season": "Winter", "description": "Home to the Taj Mahal, one of the seven wonders of the world.", "rating": 4.9},
    {"place": "Varanasi", "category": "Cultural", "budget_level": "Low", "best_season": "Winter", "description": "Spiritual capital of India, famous for its Ghats and evening Aarti.", "rating": 4.6},
    {"place": "Udaipur", "category": "Cultural", "budget_level": "High", "best_season": "Winter", "description": "City of Lakes, known for its romantic palaces and heritage hotels.", "rating": 4.8},
    {"place": "Ladakh", "category": "Adventure", "budget_level": "High", "best_season": "Summer", "description": "Stunning landscapes, high-altitude passes, and Buddhist monasteries.", "rating": 4.9},
    {"place": "Munnar", "category": "Nature", "budget_level": "Medium", "best_season": "Spring", "description": "Rolling hills and tea plantations in the Western Ghats.", "rating": 4.7},
    {"place": "Hampi", "category": "Historical", "budget_level": "Low", "best_season": "Winter", "description": "UNESCO World Heritage site with ancient ruins of Vijayanagara empire.", "rating": 4.8},
    {"place": "Pondicherry", "category": "Cultural", "budget_level": "Medium", "best_season": "Winter", "description": "French colony vibe with beautiful beaches and spiritual centers.", "rating": 4.5},
    {"place": "Rishikesh", "category": "Adventure", "budget_level": "Low", "best_season": "Spring", "description": "Yoga capital and adventure hub for river rafting and bungee jumping.", "rating": 4.7}
]

# Expand to 100 rows for training variety (just duplicating with slight variations)
expanded_dest = []
for i in range(100):
    base = random.choice(indian_destinations)
    expanded_dest.append({
        "destination_id": i,
        "place": base["place"],
        "city": base["place"],
        "country": "India",
        "continent": "Asia",
        "category": base["category"],
        "budget_level": base["budget_level"],
        "best_season": base["best_season"],
        "avg_cost_per_day": random.randint(30, 300),
        "popularity_score": round(random.uniform(1, 10), 1),
        "rating": base["rating"],
        "description": base["description"],
        "family_friendly": random.randint(0, 1),
        "adventure_score": random.randint(1, 10),
        "nightlife_score": random.randint(1, 10),
        "culture_score": random.randint(1, 10),
        "nature_score": random.randint(1, 10)
    })

df_dest = pd.DataFrame(expanded_dest)
data_path = r"c:\Users\shiva\finalll\AI-Travel-Guide\data\destinations.csv"
df_dest.to_csv(data_path, index=False)
print(f"Cleaned destinations saved to {data_path}")

# Similar for Hotels
hotels_data = []
for i in range(100):
    dest = random.choice(indian_destinations)
    hotels_data.append({
        "hotel_id": i,
        "hotel_name": f"{dest['place']} {random.choice(['Grand', 'Resort', 'Palace', 'Inn', 'Heritage'])}",
        "city": dest["place"],
        "hotel_type": random.choice(["Luxury", "Budget", "Boutique"]),
        "price_per_night": random.randint(1500, 15000),
        "rating": round(random.uniform(3.5, 5.0), 1),
        "amenities": "WiFi, Pool, Breakfast, Parking"
    })
df_hotels = pd.DataFrame(hotels_data)
df_hotels.to_csv(r"c:\Users\shiva\finalll\AI-Travel-Guide\data\hotels.csv", index=False)

# Similar for Restaurants
rest_data = []
for i in range(100):
    dest = random.choice(indian_destinations)
    rest_data.append({
        "restaurant_id": i,
        "restaurant_name": f"{dest['place']} {random.choice(['Kitchen', 'Bistro', 'Diner', 'Flavors', 'Spice'])}",
        "city": dest["place"],
        "cuisine_type": random.choice(["Indian", "Continental", "Chinese", "Multi-cuisine"]),
        "rating": round(random.uniform(3.5, 5.0), 1),
        "dietary_options": "Vegetarian, Non-Vegetarian"
    })
df_rest = pd.DataFrame(rest_data)
df_rest.to_csv(r"c:\Users\shiva\finalll\AI-Travel-Guide\data\restaurants.csv", index=False)
