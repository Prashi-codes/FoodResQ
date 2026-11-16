# FOODRESQ
### AI-Powered Food Surplus Management System

**Reducing food waste. Connecting surplus food with people who need it.**

FOODRESQ is a full-stack web-based platform designed to help food providers manage surplus food and connect with customers, NGOs, and volunteers. It also includes an AI-powered prediction service to estimate food consumption and potential surplus quantities.

## About the Project

Food waste is a significant challenge. FOODRESQ aims to make surplus food management more accessible and efficient through technology.

The platform combines web development, database management, and machine learning to support better food resource management.

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Role-Based Access:** Different access levels for platform users.
- **Surplus Food Listings:** Providers can create and manage food listings.
- **Food Collection:** Users can request and manage food collections.
- **Collection Management:** Providers can manage collection requests and their status.
- **Impact Dashboard:** View food management and collection information.
- **AI Food Prediction:** Estimate food consumption and potential surplus quantities using machine learning.

## AI Prediction System

FOODRESQ includes a Python-based AI service that uses a Random Forest regression model.

The prediction workflow:

1. Collect available provider food records.
2. Prepare historical data for the model.
3. Estimate expected food consumption.
4. Calculate the potential surplus quantity.
5. Return prediction results to the application.

The system can use demonstration data when sufficient historical records are unavailable. Predictions are experimental and depend on the quality and quantity of available data.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| AI / Machine Learning | Python, Scikit-learn |
| AI API | FastAPI |
| Data Processing | Pandas, NumPy |
| Version Control | Git, GitHub |

## System Architecture

```text
             FOODRESQ
                 |
          React Frontend
                 |
          Express Backend
                 |
            MongoDB
                 |
          AI Prediction API
                 |
       Random Forest Model
                 |
       Consumption Prediction
                 |
        Surplus Estimation
```

## Project Structure

```text
FOODRESQ/
│
├── frontend/
│   ├── public/
│   └── src/
│
├── backend/
│   └── src/
│
├── ai-service/
│   ├── main.py
│   └── prediction_model.py
│
├── postman/
│
└── README.md
```

## Installation and Setup

### Requirements

- Node.js and npm
- Python 3.12
- MongoDB Atlas account
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/Prashi-codes/FoodResQ.git
cd FoodResQ
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

### 3. Backend Setup

Open another terminal:

```bash
cd backend
npm install
```

Configure your MongoDB connection and other required environment variables in `backend/.env`.

Start the backend:

```bash
npm run dev
```

Backend: `http://localhost:5000`

### 4. AI Service Setup

Open another terminal:

```bash
cd ai-service
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install fastapi uvicorn pandas numpy scikit-learn
```

Start the AI service:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

AI service: `http://127.0.0.1:8000`

## Future Enhancements

- Improve prediction quality with larger real-world datasets.
- Add advanced analytics and reports.
- Introduce real-time notifications.
- Improve food demand forecasting.
- Expand NGO and volunteer coordination.
- Deploy the complete platform.

## Project Details

**Project:** FOODRESQ  
**Category:** Full-Stack Development | Artificial Intelligence  
**Developer:** Prashanth KR  
**GitHub:** [Prashi-codes/FoodResQ](https://github.com/Prashi-codes/FoodResQ)

---

*FOODRESQ – Turning Food Surplus into Social Impact.*