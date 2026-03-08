# EcoScan - Environmental Impact Scanner

A full-stack web application that allows users to scan product barcodes and discover their environmental impact, including carbon footprint, plastic packaging impact, and an overall EcoScore rating.

## Features

- **Barcode Scanning**: Use device camera or manual input to scan product barcodes
- **Environmental Impact Analysis**: View carbon footprint, plastic usage, and sustainability metrics
- **EcoScore Rating**: A-F grading system based on environmental impact
- **Impact Visualizations**: Pie charts, carbon meters, and planet impact equivalents
- **Greener Alternatives**: Suggestions for eco-friendly product alternatives
- **User Dashboard**: Track your scanning history and eco points
- **Gamification**: Earn eco points for scanning and making sustainable choices

## Tech Stack

### Frontend
- React 18
- TailwindCSS
- Chart.js + react-chartjs-2
- React Router
- Lucide React (icons)

### Backend
- Python FastAPI
- Pydantic (data validation)
- httpx (HTTP client)
- Open Food Facts API

## Project Structure

```
EcoScan/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── data/
│       ├── dataset.json     # Environmental impact data
│       └── alternatives.json # Alternative products
│
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── App.jsx        # Main app component
│   │   ├── main.jsx       # Entry point
│   │   └── index.css      # Global styles
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── SPEC.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- Python 3.10+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - On Windows:
     ```bash
     venv\Scripts\activate
     ```
   - On macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Start the backend server:
   ```bash
   uvicorn main:app --reload
   ```

   The backend will run at http://localhost:8000

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will run at http://localhost:5173

## Usage

1. Start both the backend and frontend servers
2. Open your browser to http://localhost:5173
3. Click "Start Scanning" on the home page
4. Scan a barcode or enter it manually
5. View the environmental impact results
6. Check your dashboard for tracking

## Sample Barcodes for Testing

- 5000159484695 (Coca-Cola)
- 5449000000996 (Coca-Cola)
- 7622210449283 (Oreo)
- 4006381333931 (Haribo)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/scan-product` | Look up product by barcode |
| GET | `/product-impact/{product_id}` | Get environmental metrics |
| GET | `/eco-score/{product_id}` | Calculate EcoScore |
| GET | `/alternatives/{product_id}` | Get eco-friendly alternatives |
| POST | `/user/scan-history` | Save scan to history |
| GET | `/user/dashboard` | Get user impact dashboard |
| GET | `/user/points` | Get eco points |

## EcoScore Calculation

EcoScore = (CarbonScore + PackagingScore + SustainabilityScore) / 3

| Score Range | Grade | Label |
|-------------|-------|-------|
| 80-100 | A | Very Eco Friendly |
| 60-79 | B | Eco Friendly |
| 40-59 | C | Moderate Impact |
| 20-39 | D | Harmful |

## License

MIT License
