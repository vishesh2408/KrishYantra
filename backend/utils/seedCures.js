import DiseaseCure from '../models/DiseaseCure.js';

const INITIAL_CURES = [
    { diseaseName: "Corn___Common_Rust", displayName: "Corn Common Rust", cropType: "Corn", treatment: "Apply fungicides containing azoxystrobin or propiconazole. Plant resistant varieties." },
    { diseaseName: "Corn___Gray_Leaf_Spot", displayName: "Corn Gray Leaf Spot", cropType: "Corn", treatment: "Use foliar fungicides. Provide good airflow and rotate crops." },
    { diseaseName: "Corn___Healthy", displayName: "Corn Healthy", cropType: "Corn", treatment: "Your corn crop is healthy. Maintain good irrigation and fertilization." },
    { diseaseName: "Corn___Northern_Leaf_Blight", displayName: "Corn Northern Leaf Blight", cropType: "Corn", treatment: "Apply fungicides like mancozeb or chlorothalonil. Use resistant hybrids." },
    { diseaseName: "Potato___Early_Blight", displayName: "Potato Early Blight", cropType: "Potato", treatment: "Apply fungicides (chlorothalonil, mancozeb). Remove infected leaves." },
    { diseaseName: "Potato___Late_Blight", displayName: "Potato Late Blight", cropType: "Potato", treatment: "This is serious. Apply specialized fungicides (e.g., metalaxyl). Destroy infected tubers." },
    { diseaseName: "Potato___Healthy", displayName: "Potato Healthy", cropType: "Potato", treatment: "Your potato crop is healthy. Monitor for pests." },
    { diseaseName: "Rice___Brown_Spot", displayName: "Rice Brown Spot", cropType: "Rice", treatment: "Improve soil fertility (add Potassium/Silicon). Treat seeds with fungicides." },
    { diseaseName: "Rice___Healthy", displayName: "Rice Healthy", cropType: "Rice", treatment: "Your rice crop is healthy." },
    { diseaseName: "Rice___Leaf_Blast", displayName: "Rice Leaf Blast", cropType: "Rice", treatment: "Apply tricyclazole or similar blast-specific fungicides. Avoid excessive nitrogen." },
    { diseaseName: "Rice___Neck_Blast", displayName: "Rice Neck Blast", cropType: "Rice", treatment: "Apply fungicides at heading stage. Use resistant varieties." },
    { diseaseName: "Sugarcane_Bacterial Blight", displayName: "Sugarcane Bacterial Blight", cropType: "Sugarcane", treatment: "Use disease-free setts. Remove infected plants. Improve drainage." },
    { diseaseName: "Sugarcane_Healthy", displayName: "Sugarcane Healthy", cropType: "Sugarcane", treatment: "Your sugarcane is healthy." },
    { diseaseName: "Sugarcane_Red Rot", displayName: "Sugarcane Red Rot", cropType: "Sugarcane", treatment: "Use resistant varieties. Treat setts with hot water/fungicides. Avoid waterlogging." },
    { diseaseName: "Wheat___Brown_Rust", displayName: "Wheat Brown Rust", cropType: "Wheat", treatment: "Apply foliar fungicides (e.g., tebuconazole). Plant resistant varieties." },
    { diseaseName: "Wheat___Healthy", displayName: "Wheat Healthy", cropType: "Wheat", treatment: "Your wheat crop is healthy." },
    { diseaseName: "Wheat___Yellow_Rust", displayName: "Wheat Yellow Rust", cropType: "Wheat", treatment: "Apply fungicides immediately upon detection. Use resistant cultivars." }
];

export const seedDiseaseCures = async () => {
    try {
        const count = await DiseaseCure.countDocuments();
        if (count === 0) {
            console.log("🌱 Seeding initial disease cures knowledge base...");
            await DiseaseCure.insertMany(INITIAL_CURES);
            console.log("✅ Seeding complete.");
        }
    } catch (error) {
        console.error("❌ Error seeding disease cures:", error.message);
    }
};
