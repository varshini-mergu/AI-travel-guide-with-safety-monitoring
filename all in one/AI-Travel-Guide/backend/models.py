from pydantic import BaseModel
from typing import List, Optional

class UserPreference(BaseModel):
    query: str
    budget: Optional[str] = None
    category: Optional[str] = None
    
class Destination(BaseModel):
    place: str
    country: str
    category: str
    budget_level: str
    rating: float
    description: Optional[str] = None

class RecommendationResponse(BaseModel):
    destinations: List[Destination]
