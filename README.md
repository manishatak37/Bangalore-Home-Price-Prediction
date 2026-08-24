# 🏡 Bangalore House Price Prediction

A complete end-to-end machine learning web application that predicts real estate prices in Bangalore. The system processes user inputs via a clean HTML frontend, handles data verification through a Flask backend utility, and evaluates prices using a trained Linear Regression model. The production app is fully deployed on AWS behind an Nginx reverse proxy.

## 🚀 Live Demo
🔗 🔗 **[Live Website Link](http://ec2-44-192-100-212.compute-1.amazonaws.com/)**

---

## 📁 Project Structure

```text
├── Client/
│   ├── index.html        # Main web interface
│   ├── script.js         # Handles API requests to the Flask server
│   └── style.css         # Styling for the UI
├── Model/
│   ├── DATA/
│   │   └── Bengaluru_House_Data.csv  # Raw dataset
│   ├── BHP.ipynb         # Jupyter notebook for data cleaning & model training
│   └── colums.json       # Exported data column mapping for the server
├── Server/
│   ├── Artifacts/        # Contains the saved pickle (.pkl) model file
│   ├── requirements.txt  # Python package dependencies
│   ├── server.py         # Flask application entry point and routing
│   └── util.py           # Helper functions for loading artifacts and making predictions
└── venv/                 # Local Python virtual environment
```

---

## 🧠 Machine Learning Model

The predictive intelligence of this project relies on a **Linear Regression** algorithm trained during the data science phase:
- **Data Cleaning**: Handled missing values, removed outliers using business logic (e.g., price per square foot anomalies), and cleared extreme BHK layouts.
- **Feature Engineering**: Applied **One-Hot Encoding** to handle categorical location data.
- **Model Performance**: The final Linear Regression model achieved a strong **R² score of 84.5%** during testing.
- **Artifacts**: The trained model is serialized into a pickle file inside `Server/Artifacts/` alongside `colums.json` for rapid memory loading and scoring.

---

## 📦 Local Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com
cd bangalore-house-price-prediction
```

### 2. Set Up the Flask Backend
```bash
cd Server

# Create and activate virtual environment
python -m venv venv
# On Windows: venv\Scripts\activate
# On Mac/Linux: source venv/bin/activate

# Install required packages
pip install -r requirements.txt

# Start the local server
python server.py
```

### 3. Launch the Client Frontend
Once the Flask server is running locally on `http://127.0.0`, open the `Client/index.html` file in any modern web browser to interact with the prediction UI.

---

## ☁️ AWS Production Deployment

The project is deployed on an **AWS EC2 Instance** using a production-ready stack:
- **Flask Server**: Runs in the background serving model logic.
- **Nginx Web Server**: Acts as a high-performance reverse proxy sitting in front of Flask. It intercepts incoming traffic on HTTP Port `80` and safely routes it to the local port `5000`.

### 🛠️ Server Troubleshooting & Management
If you need to manage your Nginx or Flask application routing on the EC2 instance, use the following server commands:

* Check Nginx status:
  ```bash
  sudo systemctl status nginx
  ```
* Restart Nginx after file modifications:
  ```bash
  sudo systemctl restart nginx
  ```
* View error logs if connections are failing:
  ```bash
  sudo tail -f /var/log/nginx/error.log
  ```
