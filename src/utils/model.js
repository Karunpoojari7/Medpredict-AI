
/**
 * Simple Logistic Regression Implementation
 */

export class LogisticRegression {
    constructor(learningRate = 0.1, iterations = 1000) {
        this.learningRate = learningRate;
        this.iterations = iterations;
        this.weights = null;
        this.bias = 0;
    }

    sigmoid(z) {
        return 1 / (1 + Math.exp(-z));
    }

    train(X, y) {
        const numSamples = X.length;
        const numFeatures = X[0].length;
        this.weights = new Array(numFeatures).fill(0);

        for (let i = 0; i < this.iterations; i++) {
            let linearModel = new Array(numSamples).fill(0);
            for (let s = 0; s < numSamples; s++) {
                let sum = this.bias;
                for (let f = 0; f < numFeatures; f++) {
                    sum += X[s][f] * this.weights[f];
                }
                linearModel[s] = sum;
            }

            const predictions = linearModel.map(z => this.sigmoid(z));

            // Gradient descent
            let dw = new Array(numFeatures).fill(0);
            let db = 0;

            for (let s = 0; s < numSamples; s++) {
                const diff = predictions[s] - y[s];
                for (let f = 0; f < numFeatures; f++) {
                    dw[f] += X[s][f] * diff;
                }
                db += diff;
            }

            for (let f = 0; f < numFeatures; f++) {
                this.weights[f] -= (this.learningRate * dw[f]) / numSamples;
            }
            this.bias -= (this.learningRate * db) / numSamples;
        }
    }

    predict(X) {
        const linearModel = X.map(features => {
            let sum = this.bias;
            features.forEach((f, i) => {
                sum += f * this.weights[i];
            });
            return sum;
        });
        return linearModel.map(z => (this.sigmoid(z) >= 0.5 ? 1 : 0));
    }

    predictProb(X) {
        const linearModel = X.map(features => {
            let sum = this.bias;
            features.forEach((f, i) => {
                sum += f * this.weights[i];
            });
            return sum;
        });
        return linearModel.map(z => this.sigmoid(z));
    }
}

export const preprocessFeatures = (data) => {
    const ages = data.map(d => d.age);
    const minAge = Math.min(...ages);
    const maxAge = Math.max(...ages);

    return data.map(d => [
        d.treatment === 'A' ? 1 : 0,
        (d.age - minAge) / (maxAge - minAge),
        d.gender === 'Male' ? 1 : 0
    ]);
};

export const getLabels = (data) => data.map(d => d.outcome);
