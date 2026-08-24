from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine, text
import pandas as pd
from prophet import Prophet
from sklearn.linear_model import LinearRegression
from sklearn.cluster import KMeans
import numpy as np
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

DB_USER = 'root'
DB_PASSWORD = 'enkrist2005'
DB_HOST = 'localhost'
DB_PORT = '3306'
DB_NAME = 'car_rental_db'

AI_SECRET = 'victoria-rental-ai-secret-2026'

engine = create_engine(
    f'mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}'
)

def get_connection():
    return engine.connect()

def verify_secret():
    secret = request.headers.get('X-AI-Secret')
    if secret != AI_SECRET:
        return False
    return True

@app.route('/health')
def health():
    return jsonify({'status': 'AI service running'})


@app.route('/predict/demand', methods=['POST'])
def predict_demand():
    if not verify_secret():
        return jsonify({'error': 'Unauthorized'}), 401
    try:
        with get_connection() as conn:
            df = pd.read_sql(text("""
                SELECT DATE(start_date) as ds, COUNT(*) as y
                FROM rentals
                GROUP BY DATE(start_date)
                ORDER BY ds
            """), conn)

        if len(df) < 2:
            return jsonify({'forecast': [], 'message': 'Not enough data'})

        model = Prophet(daily_seasonality=True)
        model.fit(df)
        future = model.make_future_dataframe(periods=90)
        forecast = model.predict(future)

        today = datetime.today().strftime('%Y-%m-%d')
        result = forecast[forecast['ds'] >= today][['ds', 'yhat', 'yhat_lower', 'yhat_upper']].head(30)
        result['ds'] = result['ds'].dt.strftime('%Y-%m-%d')
        return jsonify({'forecast': result.to_dict(orient='records')})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/predict/profit', methods=['POST'])
def predict_profit():
    if not verify_secret():
        return jsonify({'error': 'Unauthorized'}), 401
    try:
        with get_connection() as conn:
            df = pd.read_sql(text("""
                SELECT
                    YEAR(start_date) as year,
                    MONTH(start_date) as month,
                    SUM(total_price) as revenue,
                    COUNT(*) as rental_count
                FROM rentals
                WHERE status = 'COMPLETED'
                GROUP BY YEAR(start_date), MONTH(start_date)
                ORDER BY year, month
            """), conn)

        if len(df) < 2:
            return jsonify({'predictions': [], 'message': 'Not enough data'})

        df['period'] = range(len(df))
        X = df[['period', 'rental_count']].values
        y = df['revenue'].values

        model = LinearRegression()
        model.fit(X, y)

        next_periods = []
        for i in range(1, 4):
            idx = len(df) + i - 1
            avg_rentals = df['rental_count'].mean()
            pred = model.predict([[idx, avg_rentals]])[0]
            next_periods.append({
                'period': f'Month +{i}',
                'predicted_revenue': round(float(pred), 2)
            })

        return jsonify({
            'historical': df[['year', 'month', 'revenue', 'rental_count']].to_dict(orient='records'),
            'predictions': next_periods,
            'r2_score': round(model.score(X, y), 3)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/predict/fleet', methods=['POST'])
def predict_fleet():
    if not verify_secret():
        return jsonify({'error': 'Unauthorized'}), 401
    try:
        with get_connection() as conn:
            df = pd.read_sql(text("""
                SELECT
                    c.id as car_id,
                    c.brand,
                    c.model,
                    c.category,
                    COUNT(r.id) as rental_count,
                    COALESCE(SUM(r.total_price), 0) as total_revenue,
                    COALESCE(AVG(DATEDIFF(r.end_date, r.start_date)), 0) as avg_rental_days
                FROM cars c
                LEFT JOIN rentals r ON r.car_id = c.id AND r.status = 'COMPLETED'
                GROUP BY c.id, c.brand, c.model, c.category
            """), conn)

        if len(df) < 3:
            return jsonify({'clusters': [], 'message': 'Not enough data'})

        features = df[['rental_count', 'total_revenue', 'avg_rental_days']].values
        n_clusters = min(3, len(df))
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        df['cluster'] = kmeans.fit_predict(features)

        labels = {0: 'Low Demand', 1: 'Medium Demand', 2: 'High Demand'}
        centers = kmeans.cluster_centers_
        cluster_order = centers[:, 0].argsort()
        label_map = {int(cluster_order[i]): list(labels.values())[i] for i in range(n_clusters)}
        df['cluster_label'] = df['cluster'].map(label_map)

        result = df[['car_id', 'brand', 'model', 'category', 'rental_count', 'total_revenue', 'cluster_label']].to_dict(orient='records')
        return jsonify({'fleet_analysis': result})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)