
from flask import Flask, request, jsonify
from flask_cors import CORS
from model import generate_medical_data, MedicalModel

app = Flask(__name__)
CORS(app)

# Global model instance
medical_model = MedicalModel()
data_df = generate_medical_data(100)
accuracy = medical_model.train_on_data(data_df)

@app.route('/api/stats', methods=['GET'])
def get_stats():
    stats = medical_model.get_stats()
    stats['accuracy'] = accuracy
    return jsonify(stats)

@app.route('/api/predict', methods=['POST'])
def predict():
    data = request.json
    try:
        age = int(data.get('age', 35))
        treatment = data.get('treatment', 'A')
        gender = data.get('gender', 'Male')
        
        probability = medical_model.predict(treatment, age, gender)
        return jsonify({
            "probability": probability,
            "success": True
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route('/api/data', methods=['GET'])
def get_data():
    return jsonify(data_df.to_dict(orient='records'))

if __name__ == '__main__':
    app.run(port=5001, debug=True)
