
export const medicalData = [
  { id: 1, name: "Aarav Kumar", treatment: "A", age: 25, gender: "Male", bp_reduction: 5 },
  { id: 2, name: "Ananya Rao", treatment: "A", age: 28, gender: "Female", bp_reduction: 6 },
  { id: 3, name: "Rohan Sharma", treatment: "A", age: 42, gender: "Male", bp_reduction: 4 },
  { id: 4, name: "Sneha Patel", treatment: "A", age: 45, gender: "Female", bp_reduction: 7 },
  { id: 5, name: "Kiran Mehta", treatment: "A", age: 60, gender: "Male", bp_reduction: 5 },
  { id: 6, name: "Pooja Nair", treatment: "A", age: 62, gender: "Female", bp_reduction: 6 },
  { id: 7, name: "Vikram Singh", treatment: "B", age: 26, gender: "Male", bp_reduction: 4 },
  { id: 8, name: "Neha Gupta", treatment: "B", age: 29, gender: "Female", bp_reduction: 5 },
  { id: 9, name: "Arjun Verma", treatment: "B", age: 41, gender: "Male", bp_reduction: 3 },
  { id: 10, name: "Kavya Iyer", treatment: "B", age: 44, gender: "Female", bp_reduction: 4 },
  { id: 11, name: "Mohit Jain", treatment: "B", age: 61, gender: "Male", bp_reduction: 3 },
  { id: 12, name: "Ritu Malhotra", treatment: "B", age: 63, gender: "Female", bp_reduction: 4 },
  { id: 13, name: "Shreya Kulkarni", treatment: "B", age: 46, gender: "Female", bp_reduction: 5 },
  { id: 14, name: "Suresh Reddy", treatment: "A", age: 27, gender: "Male", bp_reduction: 6 },
  { id: 15, name: "Aman Chawla", treatment: "B", age: 24, gender: "Male", bp_reduction: 4 }
];

// Generate more synthetic data to reach ~100 rows
const surnames = ["Kumar", "Rao", "Sharma", "Patel", "Mehta", "Nair", "Singh", "Gupta", "Verma", "Iyer", "Jain", "Malhotra", "Kulkarni", "Reddy", "Chawla"];
const firstNamesM = ["Raj", "Amit", "Sanjay", "Vijay", "Karan", "Deepak", "Aditya", "Vikram", "Rahul", "Varun"];
const firstNamesF = ["Sita", "Gita", "Anjali", "Priya", "Kavita", "Sunita", "Meera", "Riya", "Swati", "Neha"];

for (let i = 16; i <= 100; i++) {
  const gender = Math.random() > 0.5 ? "Male" : "Female";
  const name = (gender === "Male" ? firstNamesM[Math.floor(Math.random() * 10)] : firstNamesF[Math.floor(Math.random() * 10)]) + " " + surnames[Math.floor(Math.random() * surnames.length)];
  const age = Math.floor(Math.random() * 60) + 20; // 20 to 80
  
  // Create selection bias: Treatment A given more to younger, Treatment B to older
  // Probability of Treatment A decreases with age
  const probA = Math.max(0.1, 1 - (age - 20) / 60);
  const treatment = Math.random() < probA ? "A" : "B";
  
  // BP Reduction logic:
  // Base: 4
  // Age effect: Older people have less reduction (e.g. -1 for age > 50)
  // Treatment effect: A adds 1.5, B adds 0.5
  let bp_reduction = 3 + (treatment === "A" ? 2 : 1) - (age > 50 ? 1 : 0) + Math.floor(Math.random() * 2);
  
  medicalData.push({ id: i, name, treatment, age, gender, bp_reduction });
}

// Outcome target: 1 if bp_reduction >= 5, else 0
export const processedData = medicalData.map(d => ({
  ...d,
  outcome: d.bp_reduction >= 5 ? 1 : 0
}));
