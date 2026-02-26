
import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
import random

def generate_medical_data(n=100):
    # Base data from the prompt's image
    base_data = [
        {"id": 1, "name": "Aarav Kumar", "treatment": "A", "age": 25, "gender": "Male", "bp_reduction": 5},
        {"id": 2, "name": "Ananya Rao", "treatment": "A", "age": 28, "gender": "Female", "bp_reduction": 6},
        {"id": 3, "name": "Rohan Sharma", "treatment": "A", "age": 42, "gender": "Male", "bp_reduction": 4},
        {"id": 4, "name": "Sneha Patel", "treatment": "A", "age": 45, "gender": "Female", "bp_reduction": 7},
        {"id": 5, "name": "Kiran Mehta", "treatment": "A", "age": 60, "gender": "Male", "bp_reduction": 5},
        {"id": 6, "name": "Pooja Nair", "treatment": "A", "age": 62, "gender": "Female", "bp_reduction": 6},
        {"id": 7, "name": "Vikram Singh", "treatment": "B", "age": 26, "gender": "Male", "bp_reduction": 4},
        {"id": 8, "name": "Neha Gupta", "treatment": "B", "age": 29, "gender": "Female", "bp_reduction": 5},
        {"id": 9, "name": "Arjun Verma", "treatment": "B", "age": 41, "gender": "Male", "bp_reduction": 3},
        {"id": 10, "name": "Kavya Iyer", "treatment": "B", "age": 44, "gender": "Female", "bp_reduction": 4},
        {"id": 11, "name": "Mohit Jain", "treatment": "B", "age": 61, "gender": "Male", "bp_reduction": 3},
        {"id": 12, "name": "Ritu Malhotra", "treatment": "B", "age": 63, "gender": "Female", "bp_reduction": 4},
        {"id": 13, "name": "Shreya Kulkarni", "treatment": "B", "age": 46, "gender": "Female", "bp_reduction": 5},
        {"id": 14, "name": "Suresh Reddy", "treatment": "A", "age": 27, "gender": "Male", "bp_reduction": 6},
        {"id": 15, "name": "Aman Chawla", "treatment": "B", "age": 24, "gender": "Male", "bp_reduction": 4}
    ]
    
    # Generate additional synthetic data
    surnames = ["Kumar", "Rao", "Sharma", "Patel", "Mehta", "Nair", "Singh", "Gupta", "Verma", "Iyer", "Jain", "Malhotra", "Kulkarni", "Reddy", "Chawla"]
    first_names_m = ["Raj", "Amit", "Sanjay", "Vijay", "Karan", "Deepak", "Aditya", "Vikram", "Rahul", "Varun"]
    first_names_f = ["Sita", "Gita", "Anjali", "Priya", "Kavita", "Sunita", "Meera", "Riya", "Swati", "Neha"]

    data = base_data.copy()
    for i in range(16, n + 1):
        gender = "Male" if random.random() > 0.5 else "Female"
        first_name = random.choice(first_names_m if gender == "Male" else first_names_f)
        last_name = random.choice(surnames)
        age = random.randint(20, 80)
        
        # Selection Bias: Younger -> A, Older -> B
        prob_a = max(0.1, 1 - (age - 20) / 60)
        treatment = "A" if random.random() < prob_a else "B"
        
        # BP Reduction effect
        bp_reduction = 3 + (2 if treatment == "A" else 1) - (1 if age > 50 else 0) + random.randint(0, 1)
        
        data.append({
            "id": i, 
            "name": f"{first_name} {last_name}", 
            "treatment": treatment, 
            "age": age, 
            "gender": gender, 
            "bp_reduction": bp_reduction
        })
    
    return pd.DataFrame(data)

class MedicalModel:
    def __init__(self):
        self.model = LogisticRegression()
        self.scaler = StandardScaler()
        self.is_trained = False
        self.df = None

    def train_on_data(self, df):
        self.df = df.copy()
        # Preprocessing
        df['treatment_encoded'] = df['treatment'].map({'A': 1, 'B': 0})
        df['gender_encoded'] = df['gender'].map({'Male': 1, 'Female': 0})
        df['outcome'] = (df['bp_reduction'] >= 5).astype(int)
        
        X = df[['treatment_encoded', 'age', 'gender_encoded']]
        y = df['outcome']
        
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled, y)
        self.is_trained = True
        
        accuracy = self.model.score(X_scaled, y)
        return accuracy

    def predict(self, treatment, age, gender):
        if not self.is_trained:
            return None
        
        treatment_encoded = 1 if treatment == 'A' else 0
        gender_encoded = 1 if gender == 'Male' else 0
        
        X = np.array([[treatment_encoded, age, gender_encoded]])
        X_scaled = self.scaler.transform(X)
        
        prob = self.model.predict_proba(X_scaled)[0][1] # Probability of class 1 (Effective)
        return float(prob)

    def get_stats(self):
        if self.df is None: return {}
        
        group_a = self.df[self.df['treatment'] == 'A']
        group_b = self.df[self.df['treatment'] == 'B']
        
        return {
            "mean_a": float(group_a['bp_reduction'].mean()),
            "mean_b": float(group_b['bp_reduction'].mean()),
            "avg_age_a": float(group_a['age'].mean()),
            "avg_age_b": float(group_b['age'].mean()),
            "count_a": int(len(group_a)),
            "count_b": int(len(group_b))
        }
