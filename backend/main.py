"""
EcoScan - Environmental Impact Scanner
FastAPI Backend Application
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, List
import httpx
import json
import os

app = FastAPI(
    title="EcoScan API",
    description="Environmental Impact Scanner API",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load mock data
def load_mock_data():
    """Load environmental impact data from JSON"""
    data_path = os.path.join(os.path.dirname(__file__), "data", "dataset.json")
    with open(data_path, "r") as f:
        return json.load(f)

def load_alternatives():
    """Load alternative products data"""
    data_path = os.path.join(os.path.dirname(__file__), "data", "alternatives.json")
    with open(data_path, "r") as f:
        return json.load(f)

def load_local_products():
    """Load local product database for fallback"""
    data_path = os.path.join(os.path.dirname(__file__), "data", "products.json")
    with open(data_path, "r") as f:
        data = json.load(f)
        # Convert list to dict for faster lookup by barcode
        return {p["barcode"]: p for p in data.get("products", [])}

MOCK_DATA = load_mock_data()
ALTERNATIVES_DATA = load_alternatives()
LOCAL_PRODUCTS = load_local_products()

# Example product database for demo
PRODUCTS = {
    "7622210449283": {
        "product_id": "7622210449283",
        "product_name": "Oreo Cookies",
        "carbon_footprint": "1.8 kg CO2",
        "plastic_impact": "20 g",
        "ecoscore": "C",
        "estimated": False
    },
    "3017620422003": {
        "product_id": "3017620422003",
        "product_name": "Nutella Spread",
        "carbon_footprint": "2.3 kg CO2",
        "plastic_impact": "25 g",
        "ecoscore": "D",
        "estimated": False
    },
    "5000159484695": {
        "product_id": "5000159484695",
        "product_name": "Coca-Cola Classic",
        "carbon_footprint": "1.5 kg CO2",
        "plastic_impact": "18 g",
        "ecoscore": "C",
        "estimated": False
    },
    "5449000000996": {
        "product_id": "5449000000996",
        "product_name": "Coca-Cola Zero",
        "carbon_footprint": "1.4 kg CO2",
        "plastic_impact": "18 g",
        "ecoscore": "C",
        "estimated": False
    },
    "4006381333931": {
        "product_id": "4006381333931",
        "product_name": "Haribo Goldbears",
        "carbon_footprint": "1.9 kg CO2",
        "plastic_impact": "22 g",
        "ecoscore": "C",
        "estimated": False
    }
}

# User in-memory storage (for demo purposes)
user_history: List[Dict] = []
eco_points = 0

# ============ Models ============

class ScanRequest(BaseModel):
    barcode: str

class Product(BaseModel):
    product_id: str
    product_name: str
    brand: Optional[str] = None
    category: str
    image_url: Optional[str] = None
    packaging_type: str
    quantity: Optional[str] = None
    is_estimated: bool = False
    # Environmental impact data included directly
    carbon_footprint: Optional[float] = None
    carbon_unit: Optional[str] = None
    plastic_impact: Optional[float] = None
    plastic_unit: Optional[str] = None
    ecoscore: Optional[str] = None
    recyclable: Optional[bool] = None

class EnvironmentalImpact(BaseModel):
    product_id: str
    carbon_footprint: float
    carbon_unit: str
    breakdown: Dict[str, float]
    plastic_impact: float
    plastic_unit: str
    recyclable: bool
    sustainability_index: int

class EcoScore(BaseModel):
    product_id: str
    eco_score: str
    carbon_score: int
    packaging_score: int
    sustainability_score: int
    grade_description: str
    color: str

class AlternativeProduct(BaseModel):
    product_id: str
    product_name: str
    brand: Optional[str]
    eco_score: str
    carbon_footprint: float
    plastic_impact: float
    image_url: Optional[str]

class AlternativesResponse(BaseModel):
    original_product_id: str
    alternatives: List[AlternativeProduct]

class UserScan(BaseModel):
    product_id: str
    product_name: str
    eco_score: str
    carbon_footprint: float
    timestamp: str

class DashboardData(BaseModel):
    total_scans: int
    total_carbon_today: float
    total_plastic_today: float
    eco_points: int
    recent_scans: List[UserScan]

# ============ EcoScore Calculator ============

# Category-based environmental impact defaults
CATEGORY_IMPACT = {
    "beverages": {"carbon": 0.5, "plastic": 25, "ecoscore": "C"},
    "confectionery": {"carbon": 0.6, "plastic": 5, "ecoscore": "C"},
    "snacks": {"carbon": 0.4, "plastic": 8, "ecoscore": "C"},
    "biscuits": {"carbon": 0.45, "plastic": 5, "ecoscore": "C"},
    "dairy": {"carbon": 0.65, "plastic": 8, "ecoscore": "B"},
    "pasta": {"carbon": 0.42, "plastic": 5, "ecoscore": "B"},
    "breakfast_cereals": {"carbon": 0.55, "plastic": 12, "ecoscore": "B"},
    "spreads": {"carbon": 0.72, "plastic": 15, "ecoscore": "C"},
    "sauces": {"carbon": 0.30, "plastic": 15, "ecoscore": "B"},
    "soups": {"carbon": 0.32, "plastic": 4, "ecoscore": "B"},
    "instant_meals": {"carbon": 0.42, "plastic": 8, "ecoscore": "B"},
    "canned_food": {"carbon": 0.42, "plastic": 0, "ecoscore": "B"},
    "meat": {"carbon": 2.5, "plastic": 10, "ecoscore": "D"},
    "fish": {"carbon": 1.8, "plastic": 8, "ecoscore": "C"},
    "fruits_vegetables": {"carbon": 0.3, "plastic": 0, "ecoscore": "A"},
    "bakery": {"carbon": 0.38, "plastic": 3, "ecoscore": "B"},
    "frozen": {"carbon": 0.8, "plastic": 15, "ecoscore": "C"},
    "other": {"carbon": 0.5, "plastic": 10, "ecoscore": "C"}
}

# Packaging recyclability
PACKAGING_RECYCLABLE = {
    "plastic": True,
    "glass": True,
    "metal": True,
    "cardboard": True,
    "plastic_non_recyclable": False,
    "foam": False,
    "none": True
}

def get_impact_for_category(category: str, packaging: str = "plastic") -> Dict:
    """Get environmental impact data for a category"""
    impact = CATEGORY_IMPACT.get(category.lower(), CATEGORY_IMPACT["other"])
    
    # Add some variance based on hash to make it look realistic
    hash_val = hash(category + packaging) % 100
    variance = 0.8 + (hash_val / 250)  # 0.8 to 1.2
    
    return {
        "carbon_footprint": round(impact["carbon"] * variance, 2),
        "carbon_unit": "kg CO2e",
        "plastic_impact": round(impact["plastic"] * variance),
        "plastic_unit": "grams",
        "ecoscore": impact["ecoscore"],
        "recyclable": PACKAGING_RECYCLABLE.get(packaging.lower(), True)
    }

def calculate_eco_score(carbon_footprint: float, packaging_type: str, sustainability_index: int) -> EcoScore:
    """Calculate EcoScore based on carbon, packaging, and sustainability"""
    
    # Carbon Score
    if carbon_footprint < 0.5:
        carbon_score = 95
    elif carbon_footprint < 1.0:
        carbon_score = 80
    elif carbon_footprint < 2.0:
        carbon_score = 60
    elif carbon_footprint < 5.0:
        carbon_score = 40
    else:
        carbon_score = 20
    
    # Packaging Score
    packaging_scores = {
        "none": 100,
        "cardboard": 85,
        "glass": 75,
        "metal": 70,
        "plastic": 50,
        "plastic_non_recyclable": 25,
        "foam": 15
    }
    packaging_score = packaging_scores.get(packaging_type, 50)
    
    # Sustainability Score
    if sustainability_index >= 80:
        sustainability_score = 95
    elif sustainability_index >= 60:
        sustainability_score = 75
    elif sustainability_index >= 40:
        sustainability_score = 55
    elif sustainability_index >= 20:
        sustainability_score = 35
    else:
        sustainability_score = 20
    
    # Calculate final score
    final_score = (carbon_score + packaging_score + sustainability_score) // 3
    
    # Determine grade
    if final_score >= 80:
        grade = "A"
        color = "#22C55E"
        description = "Very Eco Friendly"
    elif final_score >= 60:
        grade = "B"
        color = "#84CC16"
        description = "Eco Friendly"
    elif final_score >= 40:
        grade = "C"
        color = "#F59E0B"
        description = "Moderate Impact"
    else:
        grade = "D"
        color = "#EF4444"
        description = "Harmful"
    
    return EcoScore(
        product_id="",
        eco_score=grade,
        carbon_score=carbon_score,
        packaging_score=packaging_score,
        sustainability_score=sustainability_score,
        grade_description=description,
        color=color
    )

# ============ API Routes ============

@app.get("/")
async def root():
    return {"message": "EcoScan API - Environmental Impact Scanner"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# ============ Search API ============

class SearchResult(BaseModel):
    name: str
    barcode: str
    category: Optional[str] = None
    brand: Optional[str] = None

class PlanetImpact(BaseModel):
    carbon_footprint: float
    carbon_unit: str
    driving_equivalent_km: float
    trees_needed_per_day: float
    lightbulb_hours: float
    smartphone_charges: float

@app.get("/search-products", response_model=List[SearchResult])
async def search_products(q: str = ""):
    """Search products by name (case-insensitive)"""
    if not q or len(q.strip()) < 2:
        return []
    
    query = q.lower().strip()
    results = []
    
    # Search in LOCAL_PRODUCTS
    for barcode, product in LOCAL_PRODUCTS.items():
        name = product.get("name", "").lower()
        if query in name:
            results.append(SearchResult(
                name=product.get("name", "Unknown"),
                barcode=barcode,
                category=product.get("category"),
                brand=product.get("brand")
            ))
            if len(results) >= 10:
                break
    
    return results

# ============ Planet Impact Visualizer (WOW Feature) ============

@app.get("/planet-impact/{product_id}", response_model=PlanetImpact)
async def get_planet_impact(product_id: str, carbon: str = "1.5"):
    """
    Calculate real-world equivalents for carbon footprint.
    
    - Average car emits ~0.12 kg CO2 per km
    - Average tree absorbs ~21.77 kg CO2 per year (~0.06 kg per day)
    - LED bulb uses ~0.01 kWh per hour = ~0.004 kg CO2
    - Smartphone charge = ~0.005 kWh = ~0.002 kg CO2
    """
    # Extract numeric value from carbon string (e.g., "0.17 kg CO2" -> 0.17)
    import re
    carbon_str = str(carbon)
    carbon_match = re.search(r'[\d.]+', carbon_str)
    carbon_footprint = float(carbon_match.group()) if carbon_match else 1.5
    
    import math
    # Calculate equivalents
    driving_equivalent_km = round(carbon_footprint / 0.12, 2)  # kg CO2 / 0.12 kg per km
    trees_needed_per_day = math.ceil(carbon_footprint / 0.06)  # kg CO2 / 0.06 kg per day per tree
    lightbulb_hours = round(carbon_footprint / 0.00005)  # kg CO2 / 0.00005 kg per hour (LED)
    smartphone_charges = round(carbon_footprint / 0.008)  # kg CO2 / 0.008 kg per charge
    
    return PlanetImpact(
        carbon_footprint=carbon_footprint,
        carbon_unit="kg CO2e",
        driving_equivalent_km=driving_equivalent_km,
        trees_needed_per_day=trees_needed_per_day,
        lightbulb_hours=lightbulb_hours,
        smartphone_charges=smartphone_charges
    )

# Product dataset for barcode analysis
PRODUCTS = {
    "7622210449283": {
        "name": "Oreo Cookies",
        "carbon_footprint": "1.8 kg CO2",
        "plastic_impact": "20 g",
        "ecoscore": "C"
    },
    "3017620422003": {
        "name": "Nutella Spread",
        "carbon_footprint": "2.3 kg CO2",
        "plastic_impact": "25 g",
        "ecoscore": "D"
    },
    "5000159484695": {
        "name": "Coca-Cola Classic",
        "carbon_footprint": "1.5 kg CO2",
        "plastic_impact": "18 g",
        "ecoscore": "C"
    },
    "5449000000996": {
        "name": "Coca-Cola Zero",
        "carbon_footprint": "1.4 kg CO2",
        "plastic_impact": "18 g",
        "ecoscore": "C"
    },
    "4006381333931": {
        "name": "Haribo Goldbears",
        "carbon_footprint": "1.2 kg CO2",
        "plastic_impact": "15 g",
        "ecoscore": "C"
    },
    "8000500310427": {
        "name": "Kellogg's Corn Flakes",
        "carbon_footprint": "1.6 kg CO2",
        "plastic_impact": "12 g",
        "ecoscore": "B"
    },
    "5000112546414": {
        "name": "Walkers Crisps",
        "carbon_footprint": "1.3 kg CO2",
        "plastic_impact": "8 g",
        "ecoscore": "C"
    },
    "8076809513753": {
        "name": "Barilla Spaghetti",
        "carbon_footprint": "1.1 kg CO2",
        "plastic_impact": "5 g",
        "ecoscore": "B"
    },
    "3228857000166": {
        "name": "Danone Yogurt",
        "carbon_footprint": "2.0 kg CO2",
        "plastic_impact": "6 g",
        "ecoscore": "B"
    },
    "5000159407236": {
        "name": "Fanta Orange",
        "carbon_footprint": "1.5 kg CO2",
        "plastic_impact": "18 g",
        "ecoscore": "C"
    }
}

@app.get("/analyze/{barcode}")
def analyze_product(barcode: str):
    """Analyze a product by barcode and return environmental impact data"""
    
    # First check local products database (from products.json)
    if barcode in LOCAL_PRODUCTS:
        local_product = LOCAL_PRODUCTS[barcode]
        return {
            "product_id": barcode,
            "name": local_product.get("name", "Unknown Product"),
            "carbon_footprint": f"{local_product.get('carbon_footprint', 1.5)} kg CO2",
            "plastic_impact": f"{local_product.get('plastic_impact', 20)} g",
            "ecoscore": local_product.get("ecoscore", "C"),
            "estimated": False,
            "category": local_product.get("category", "other"),
            "brand": local_product.get("brand"),
            "packaging_type": local_product.get("packaging_type", "plastic")
        }
    
    # Check demo PRODUCTS dictionary
    product = PRODUCTS.get(barcode)
    
    if product:
        # Map product_name to name for frontend compatibility
        return {
            "product_id": product.get("product_id", barcode),
            "name": product.get("name", product.get("product_name", "Unknown Product")),
            "carbon_footprint": product.get("carbon_footprint", "1.5 kg CO2"),
            "plastic_impact": product.get("plastic_impact", "20 g"),
            "ecoscore": product.get("ecoscore", "C"),
            "estimated": product.get("estimated", False)
        }
    
    # Return estimated environmental impact for unknown barcodes
    return {
        "product_id": barcode,
        "name": "Unknown Product",
        "carbon_footprint": "1.5 kg CO2",
        "plastic_impact": "20 g",
        "ecoscore": "C",
        "estimated": True
    }

@app.post("/scan-product", response_model=Product)
async def scan_product(request: ScanRequest):
    """Look up product by barcode using Open Food Facts API"""
    barcode = request.barcode
    
    # First check local database for exact barcode match
    if barcode in LOCAL_PRODUCTS:
        local_product = LOCAL_PRODUCTS[barcode]
        category = local_product.get("category", "other")
        packaging_type = local_product.get("packaging_type", "plastic")
        
        # Get impact from local product data
        impact = get_impact_for_category(category, packaging_type)
        
        return Product(
            product_id=barcode,
            product_name=local_product["name"],
            brand=local_product.get("brand"),
            category=category,
            image_url=None,
            packaging_type=packaging_type,
            quantity=None,
            is_estimated=False,
            carbon_footprint=local_product.get("carbon_footprint", impact["carbon_footprint"]),
            carbon_unit=impact["carbon_unit"],
            plastic_impact=local_product.get("plastic_impact", impact["plastic_impact"]),
            plastic_unit=impact["plastic_unit"],
            ecoscore=local_product.get("ecoscore", impact["ecoscore"]),
            recyclable=impact["recyclable"]
        )
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://world.openfoodfacts.org/api/v0/product/{barcode}.json"
            )
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get("status") == 1:
                    product = data.get("product", {})
                    
                    # Determine category
                    categories = product.get("categories_tags", [])
                    category = "other"
                    if categories:
                        cat = categories[0]
                        if "beverage" in cat:
                            category = "beverages"
                        elif "snack" in cat:
                            category = "snacks"
                        elif "dairy" in cat:
                            category = "dairy"
                        elif "fruit" in cat or "vegetable" in cat:
                            category = "fruits_vegetables"
                        elif "meat" in cat or "poultry" in cat:
                            category = "meat"
                    
                    # Determine packaging type
                    packaging = product.get("packaging_tags", [])
                    packaging_type = "plastic"
                    if packaging:
                        pkg = packaging[0].lower()
                        if "cardboard" in pkg or "paper" in pkg:
                            packaging_type = "cardboard"
                        elif "glass" in pkg:
                            packaging_type = "glass"
                        elif "metal" in pkg or "can" in pkg:
                            packaging_type = "metal"
                        elif "plastic" in pkg:
                            if "pet" in pkg or "hdpe" in pkg:
                                packaging_type = "plastic"
                            else:
                                packaging_type = "plastic_non_recyclable"
                        elif "foam" in pkg or "polystyrene" in pkg:
                            packaging_type = "foam"
                    
                    # Get impact for this category
                    impact = get_impact_for_category(category, packaging_type)
                    
                    return Product(
                        product_id=barcode,
                        product_name=product.get("product_name", "Unknown Product"),
                        brand=product.get("brands"),
                        category=category,
                        image_url=product.get("image_url"),
                        packaging_type=packaging_type,
                        quantity=product.get("quantity"),
                        is_estimated=False,
                        carbon_footprint=impact["carbon_footprint"],
                        carbon_unit=impact["carbon_unit"],
                        plastic_impact=impact["plastic_impact"],
                        plastic_unit=impact["plastic_unit"],
                        ecoscore=impact["ecoscore"],
                        recyclable=impact["recyclable"]
                    )
                
                # Product not found (status = 0) - try local database again
                # (in case user entered a different barcode format)
                # Generate fallback category based on barcode patterns
                elif data.get("status") == 0:
                    categories_list = ["beverages", "snacks", "dairy", "confectionery", "pasta", "breakfast_cereals"]
                    category = categories_list[hash(barcode) % len(categories_list)]
                    packaging_type = "plastic"
                    
                    # Get impact for estimated category
                    impact = get_impact_for_category(category, packaging_type)
                    
                    return Product(
                        product_id=barcode,
                        product_name="Unknown Product (Estimated Environmental Impact)",
                        brand=None,
                        category=category,
                        image_url=None,
                        packaging_type=packaging_type,
                        quantity=None,
                        is_estimated=True,
                        carbon_footprint=impact["carbon_footprint"],
                        carbon_unit=impact["carbon_unit"],
                        plastic_impact=impact["plastic_impact"],
                        plastic_unit=impact["plastic_unit"],
                        ecoscore=impact["ecoscore"],
                        recyclable=impact["recyclable"]
                    )
    
    except Exception as e:
        print(f"Error fetching product: {e}")
    
    # API failed - generate fallback estimated data for demo purposes
    # This ensures the EcoScan hackathon demo never fails
    categories_list = ["beverages", "snacks", "dairy", "confectionery", "pasta", "breakfast_cereals"]
    category = categories_list[hash(barcode) % len(categories_list)]
    packaging_type = "plastic"
    
    # Get impact for estimated category
    impact = get_impact_for_category(category, packaging_type)
    
    return Product(
        product_id=barcode,
        product_name="Unknown Product (Estimated Environmental Impact)",
        brand=None,
        category=category,
        image_url=None,
        packaging_type=packaging_type,
        quantity=None,
        is_estimated=True,
        carbon_footprint=impact["carbon_footprint"],
        carbon_unit=impact["carbon_unit"],
        plastic_impact=impact["plastic_impact"],
        plastic_unit=impact["plastic_unit"],
        ecoscore=impact["ecoscore"],
        recyclable=impact["recyclable"]
    )

@app.get("/product-impact/{product_id}", response_model=EnvironmentalImpact)
async def get_product_impact(product_id: str, category: str = "beverages", packaging: str = "plastic"):
    """Get environmental impact metrics for a product"""
    
    # Get category defaults from mock data
    cat_data = MOCK_DATA["categories"].get(category, MOCK_DATA["categories"]["beverages"])
    
    # Calculate carbon footprint with some variance
    base_carbon = cat_data["average_carbon"]
    carbon_footprint = round(base_carbon * (0.8 + 0.4 * hash(product_id) % 100 / 100), 2)
    
    # Get plastic impact
    plastic_impact = cat_data["average_plastic"]
    
    # Get sustainability index
    sustainability_index = cat_data["sustainability_index"]
    
    # Calculate breakdown
    breakdown = {
        "farming": round(carbon_footprint * 0.15, 2),
        "manufacturing": round(carbon_footprint * 0.35, 2),
        "transport": round(carbon_footprint * 0.30, 2),
        "packaging": round(carbon_footprint * 0.20, 2)
    }
    
    # Check if recyclable
    packaging_info = MOCK_DATA["packaging_impact"].get(packaging, {"recyclable": False})
    recyclable = packaging_info.get("recyclable", False)
    
    return EnvironmentalImpact(
        product_id=product_id,
        carbon_footprint=carbon_footprint,
        carbon_unit="kg CO2e",
        breakdown=breakdown,
        plastic_impact=plastic_impact,
        plastic_unit="grams",
        recyclable=recyclable,
        sustainability_index=sustainability_index
    )

@app.get("/eco-score/{product_id}", response_model=EcoScore)
async def get_eco_score(product_id: str, category: str = "beverages", packaging: str = "plastic"):
    """Calculate EcoScore for a product"""
    
    # Get impact data
    impact = await get_product_impact(product_id, category, packaging)
    
    # Calculate EcoScore
    eco_score = calculate_eco_score(
        impact.carbon_footprint,
        packaging,
        impact.sustainability_index
    )
    
    eco_score.product_id = product_id
    return eco_score

@app.get("/alternatives/{product_id}", response_model=AlternativesResponse)
async def get_alternatives(product_id: str, category: str = "beverages"):
    """Get eco-friendly alternatives for a product"""
    
    alternatives = ALTERNATIVES_DATA.get("alternatives", {}).get(category, [])
    
    return AlternativesResponse(
        original_product_id=product_id,
        alternatives=alternatives
    )

@app.post("/user/scan-history")
async def add_to_history(scan: UserScan):
    """Add a product scan to user history"""
    global eco_points
    
    user_history.append(scan.dict())
    eco_points += 10  # Add points for scanning
    
    return {"message": "Scan added to history", "eco_points": eco_points}

@app.get("/user/dashboard", response_model=DashboardData)
async def get_dashboard():
    """Get user impact dashboard data"""
    global eco_points
    
    from datetime import datetime
    
    # Calculate today's totals
    today = datetime.now().strftime("%Y-%m-%d")
    today_scans = [s for s in user_history if s.get("timestamp", "").startswith(today)]
    
    total_carbon_today = sum(s.get("carbon_footprint", 0) for s in today_scans)
    total_plastic_today = sum(s.get("plastic_impact", 0) for s in today_scans)
    
    return DashboardData(
        total_scans=len(user_history),
        total_carbon_today=round(total_carbon_today, 2),
        total_plastic_today=round(total_plastic_today, 2),
        eco_points=eco_points,
        recent_scans=user_history[-10:] if user_history else []
    )

@app.post("/user/eco-points")
async def add_eco_points(points: int = 10):
    """Add eco points to user account"""
    global eco_points
    eco_points += points
    return {"eco_points": eco_points}

@app.get("/user/points")
async def get_eco_points():
    """Get current eco points"""
    return {"eco_points": eco_points}

# Run with: uvicorn main:app --reload
