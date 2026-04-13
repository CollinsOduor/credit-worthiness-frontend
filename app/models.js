// 1. Standardization Constants (Replace with your actual values from preproc)
const PREPROC_STATS = {
  credit_score: { mean: 650.2, sd: 50.5 },
  log_income: { mean: 10.45, sd: 0.82 },
  debt_ratio: { mean: 0.25, sd: 0.12 },
  // ... add all numeric columns here
};

const standardize = (val, feature) => (val - PREPROC_STATS[feature].mean) / PREPROC_STATS[feature].sd;

// 2. Logistic/LASSO Logic (Using Sigmoid function)
export const predictLogistic = (inputs, coefficients) => {
  // b0 + b1*x1 + b2*x2...
  let z = coefficients.intercept;
  Object.keys(inputs).forEach(key => {
    z += coefficients[key] * standardize(inputs[key], key);
  });
  
  // Sigmoid function: 1 / (1 + e^-z)
  const probability = 1 / (1 + Math.exp(-z));
  return probability > 0.5 ? "Repaid" : "Default";
};

// 3. KNN Logic (Simple Euclidean distance)
export const predictKNN = (userInput, trainingData, k = 5) => {
  // 1. Standardize user input
  const scaledUser = Object.keys(userInput).map(k => standardize(userInput[k], k));
  
  // 2. Calculate distances to all points in training set
  const distances = trainingData.map(point => {
    const dist = Math.sqrt(point.features.reduce((acc, val, i) => acc + Math.pow(val - scaledUser[i], 2), 0));
    return { dist, label: point.label };
  });
  
  // 3. Sort and find mode of top K
  const nearest = distances.sort((a, b) => a.dist - b.dist).slice(0, k);
  const votes = nearest.reduce((acc, p) => { acc[p.label] = (acc[p.label] || 0) + 1; return acc; }, {});
  
  return Object.keys(votes).reduce((a, b) => votes[a] > votes[b] ? a : b);
};