from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import UserPreference, RecommendationResponse
from recommender import recommender
import uvicorn

app = FastAPI(title="AI Travel Guide API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Travel Guide API"}

@app.post("/recommend/destination", response_model=RecommendationResponse)
def get_destination_recommendations(preference: UserPreference):
    try:
        results = recommender.recommend_destinations(preference.query)
        return {"destinations": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
