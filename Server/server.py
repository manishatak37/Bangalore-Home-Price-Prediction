from flask import Flask , request ,jsonify
from flask_cors import CORS
app = Flask(__name__)
import util

CORS(app,origins='*')

@app.route('/api/get_location_names',methods=['GET'])

def get_location_names():

    response = jsonify({
            'locations' :  util.get_location_names()
    })
    response.headers.add('Access-Control-Allow-Origin','*')

    return response

@app.route('/api/predict_home_price',methods=['POST'])
def predict_home_price():
    total_sqft  = int(request.form['total_sqft'])
    location = request.form['location'].lower()
    bhk = int(request.form['bhk'])
    bath = int(request.form['bath'])

    response = jsonify({
        'estimated_price':util.get_estimated_price(location,total_sqft,bath,bhk)
    })
    response.headers.add('Access-Control-Allow-Origin', '*')
    return response

if __name__ == "__main__":
    print("Starting Python Flask Server For Home Price Prediction..")
    app.run(debug=True)