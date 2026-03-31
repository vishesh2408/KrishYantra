import mongoose from 'mongoose';
import dotenv from 'dotenv';
import DiseaseCure from '../models/DiseaseCure.js';

dotenv.config();

const DISEASES = [
    { 
        diseaseName: "Corn_Leaf_Blight", 
        displayName: "Corn Northern Leaf Blight", 
        cropType: "Corn", 
        treatment: "Apply fungicides like mancozeb or chlorothalonil. Rotate crops and use resistant hybrids." 
    },
    { 
        diseaseName: "Corn___Common_Rust", 
        displayName: "Corn Common Rust", 
        cropType: "Corn", 
        treatment: "Apply fungicides containing azoxystrobin or propiconazole. Plant resistant varieties." 
    },
    { 
        diseaseName: "Corn___Gray_Leaf_Spot", 
        displayName: "Corn Gray Leaf Spot", 
        cropType: "Corn", 
        treatment: "Use foliar fungicides. Provide good airflow and rotate crops." 
    },
    { 
        diseaseName: "Corn___Healthy", 
        displayName: "Corn Healthy", 
        cropType: "Corn", 
        treatment: "Your corn crop is healthy. Maintain good irrigation and fertilization." 
    },
    { 
        diseaseName: "Potato___Early_Blight", 
        displayName: "Potato Early Blight", 
        cropType: "Potato", 
        treatment: "Apply fungicides (chlorothalonil, mancozeb). Remove infected leaves and rotate crops." 
    },
    { 
        diseaseName: "Potato___Late_Blight", 
        displayName: "Potato Late Blight", 
        cropType: "Potato", 
        treatment: "CRITICAL: Apply specialized fungicides (e.g., metalaxyl). Destroy infected tubers immediately." 
    },
    { 
        diseaseName: "Potato___Healthy", 
        displayName: "Potato Healthy", 
        cropType: "Potato", 
        treatment: "Your potato crop is healthy. Monitor for pests regularly." 
    },
    { 
        diseaseName: "Rice_Bacterial_blight", 
        displayName: "Rice Bacterial Blight", 
        cropType: "Rice", 
        treatment: "Avoid excessive nitrogen. Use balanced fertilization and transplant disease-free seedlings." 
    },
    { 
        diseaseName: "Rice___Brown_Spot", 
        displayName: "Rice Brown Spot", 
        cropType: "Rice", 
        treatment: "Improve soil fertility (Potassium/Silicon). Treat seeds with fungicides before planting." 
    },
    { 
        diseaseName: "Rice___Healthy", 
        displayName: "Rice Healthy", 
        cropType: "Rice", 
        treatment: "Your rice crop is healthy." 
    },
    { 
        diseaseName: "Rice___Neck_Blast", 
        displayName: "Rice Neck Blast", 
        cropType: "Rice", 
        treatment: "Apply tricyclazole fungicides at heading stage. Avoid late nitrogen application." 
    },
    { 
        diseaseName: "Sugarcane_Bacterial Blight", 
        displayName: "Sugarcane Bacterial Blight", 
        cropType: "Sugarcane", 
        treatment: "Use disease-free setts. Remove infected plants from the plot and improve drainage." 
    },
    { 
        diseaseName: "Sugarcane_Healthy", 
        displayName: "Sugarcane Healthy", 
        cropType: "Sugarcane", 
        treatment: "Your sugarcane is healthy." 
    },
    { 
        diseaseName: "Sugarcane_Red Rot", 
        displayName: "Sugarcane Red Rot", 
        cropType: "Sugarcane", 
        treatment: "Use resistant varieties. Treat setts with hot water/fungicides. Avoid waterlogging." 
    },
    { 
        diseaseName: "Sugarcane_Rust", 
        displayName: "Sugarcane Rust", 
        cropType: "Sugarcane", 
        treatment: "Foliar application of Mancozeb or similar fungicides if infestation is high." 
    },
    { 
        diseaseName: "Wheat___Brown_Rust", 
        displayName: "Wheat Brown Rust", 
        cropType: "Wheat", 
        treatment: "Apply foliar fungicides (e.g., tebuconazole). Plant resistant varieties in the next cycle." 
    },
    { 
        diseaseName: "Wheat___Healthy", 
        displayName: "Wheat Healthy", 
        cropType: "Wheat", 
        treatment: "Your wheat crop is healthy." 
    },
    { 
        diseaseName: "Wheat___Yellow_Rust", 
        displayName: "Wheat Yellow Rust", 
        cropType: "Wheat", 
        treatment: "Apply fungicides (Propiconazole) immediately upon detection. Use resistant cultivars." 
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/crop_recommendation_db');
        console.log("✅ Connected to MongoDB for Seeding...");

        // Clear existing to avoid duplicates if re-running
        await DiseaseCure.deleteMany({});
        console.log("🧹 Cleared existing Disease Cures...");

        await DiseaseCure.insertMany(DISEASES);
        console.log(`🚀 Successfully seeded ${DISEASES.length} Disease Cures!`);

        process.exit();
    } catch (error) {
        console.error("❌ Seeding failed:", error.message);
        process.exit(1);
    }
};

seedDB();
