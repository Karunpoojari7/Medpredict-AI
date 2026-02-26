
import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { Activity, Brain, ShieldAlert, HeartPulse, User, FlaskConical, AlertCircle, CheckCircle2 } from 'lucide-react';
import './App.css';

const API_BASE = "http://localhost:5001/api";

const App = () => {
  const [stats, setStats] = useState(null);
  const [allData, setAllData] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inputData, setInputData] = useState({
    age: 35,
    treatment: 'A',
    gender: 'Male'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, dataRes] = await Promise.all([
          fetch(`${API_BASE}/stats`),
          fetch(`${API_BASE}/data`)
        ]);
        const statsData = await statsRes.json();
        const fullData = await dataRes.json();

        setStats(statsData);
        setAllData(fullData);
        setLoading(false);
      } catch (err) {
        console.error("Failed to connect to Python Backend:", err);
      }
    };
    fetchData();
  }, []);

  const handlePredict = async () => {
    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputData)
      });
      const result = await res.json();
      if (result.success) {
        setPrediction(result.probability);
      }
    } catch (err) {
      console.error("Prediction failed:", err);
    }
  };

  const chartData = useMemo(() => {
    if (!allData.length) return [];
    const bins = [20, 30, 40, 50, 60, 70, 80];
    return bins.slice(0, -1).map((b, i) => {
      const groupA = allData.filter(d => d.treatment === 'A' && d.age >= b && d.age < bins[i + 1]);
      const groupB = allData.filter(d => d.treatment === 'B' && d.age >= b && d.age < bins[i + 1]);

      return {
        ageRange: `${b}-${bins[i + 1]}`,
        'Treatment A': groupA.reduce((sum, d) => sum + d.bp_reduction, 0) / (groupA.length || 1),
        'Treatment B': groupB.reduce((sum, d) => sum + d.bp_reduction, 0) / (groupB.length || 1),
      };
    });
  }, [allData]);

  if (loading) return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#0a0e14', color: '#00d4ff' }}>
      <div style={{ textAlign: 'center' }}>
        <Brain size={48} className="animate-pulse" />
        <p style={{ marginTop: '1rem' }}>Initializing Python AI Core...</p>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <header className="header">
        <div>
          <h1>MedPredict AI Core (Python Powered)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Scikit-Learn Logistic Regression & Bias Analysis</p>
        </div>
        <div className="badge">
          Python Backend: Connected
        </div>
      </header>

      <div className="dashboard-grid">
        {/* Key Stats */}
        <div className="card stats-card">
          <FlaskConical size={24} color="#00d4ff" />
          <div className="stats-value">{stats?.mean_a.toFixed(1)}</div>
          <div className="stats-label">Avg BP Reduction (A)</div>
        </div>
        <div className="card stats-card">
          <Activity size={24} color="#00ff88" />
          <div className="stats-value">{stats?.mean_b.toFixed(1)}</div>
          <div className="stats-label">Avg BP Reduction (B)</div>
        </div>
        <div className="card stats-card">
          <Brain size={24} color="#a855f7" />
          <div className="stats-value">{(stats?.accuracy * 100).toFixed(1)}%</div>
          <div className="stats-label">Python Model Accuracy</div>
        </div>
        <div className="card stats-card">
          <User size={24} color="#f59e0b" />
          <div className="stats-value">{allData.length}</div>
          <div className="stats-label">Patient Dataset Size</div>
        </div>

        {/* Feature Influence Chart */}
        <div className="card chart-card wide-card">
          <h3>Treatment Efficacy by Age Group</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            Real-time analysis from Python backend identifying performance across age demographics.
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="ageRange" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip
                contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Legend />
              <Bar dataKey="Treatment A" fill="#00d4ff" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Treatment B" fill="#00ff88" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Prediction Interface */}
        <div className="card narrow-card">
          <h3>Outcome Predictor</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            Inference processed via Scikit-Learn Logistic Regression.
          </p>
          <div className="prediction-form">
            <div className="form-group">
              <label>Patient Age</label>
              <input
                type="number"
                value={inputData.age}
                onChange={(e) => setInputData({ ...inputData, age: parseInt(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label>Treatment Assigned</label>
              <select
                value={inputData.treatment}
                onChange={(e) => setInputData({ ...inputData, treatment: e.target.value })}
              >
                <option value="A">Treatment A (New)</option>
                <option value="B">Treatment B (Control)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select
                value={inputData.gender}
                onChange={(e) => setInputData({ ...inputData, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <button className="btn" onClick={handlePredict}>Execute Python Model</button>

            {prediction !== null && (
              <div className={`prediction-result ${prediction >= 0.5 ? 'result-effective' : 'result-not-effective'}`}>
                {prediction >= 0.5 ? <CheckCircle2 size={18} inline /> : <AlertCircle size={18} inline />}
                <span style={{ marginLeft: '8px' }}>
                  {prediction >= 0.5 ? 'Outcome: Effective' : 'Outcome: Not Effective'}
                  <br />
                  <small>Confidence: {(prediction >= 0.5 ? prediction * 100 : (1 - prediction) * 100).toFixed(1)}%</small>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bias Analysis */}
        <div className="card full-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <ShieldAlert color="#da3633" size={28} />
            <h2 style={{ margin: 0 }}>Statistical Bias Mitigation & Error Analysis</h2>
          </div>

          <div className="dashboard-grid" style={{ marginTop: '1rem' }}>
            <div className="narrow-card bias-analysis-content">
              <h3>1. Identification of Bias</h3>
              <p>
                Python analysis confirms a <span className="highlight">Selection Bias</span>.
                Average age for Treatment A is <span className="highlight">{stats?.avg_age_a.toFixed(1)}</span>,
                while Treatment B is <span className="highlight">{stats?.avg_age_b.toFixed(1)}</span>.
              </p>
              <p style={{ marginTop: '1rem' }}>
                The model correctly identifies that age is a "hidden" factor influencing outcome, preventing incorrect attribution to treatment efficacy.
              </p>
            </div>

            <div className="narrow-card bias-analysis-content">
              <h3>2. Linear Model Transparency</h3>
              <p>
                Using <span className="highlight">Scikit-Learn</span>, we can examine the model coefficients to see if certain features are being over-weighted due to bias.
              </p>
              <ul style={{ marginLeft: '1.2rem', marginTop: '0.5rem' }}>
                <li>Outcome: Effective if BP Reduction ≥ 5</li>
                <li>Model Architecture: Logistic Regression with Feature Scaling</li>
              </ul>
            </div>

            <div className="narrow-card bias-analysis-content">
              <h3>3. Validity Improvements</h3>
              <p>
                Data-driven proposals for clinical trials:
              </p>
              <ul style={{ marginLeft: '1.2rem', marginTop: '0.5rem' }}>
                <li><span className="highlight">Covariate Adjustment</span>: Include Age and Gender in the model to reveal true treatment effect.</li>
                <li><span className="highlight">Transparency</span>: Report all results, not just significant subgroups.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <footer style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
        &copy; 2026 Medical Data Science AI Assignment - Python Scikit-Learn Module
      </footer>
    </div>
  );
};

export default App;
