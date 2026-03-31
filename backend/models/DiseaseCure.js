import mongoose from 'mongoose';

const diseaseCureSchema = new mongoose.Schema({
    diseaseName: { 
        type: String, 
        required: true, 
        unique: true 
    },
    displayName: { 
        type: String, 
        required: true 
    },
    treatment: { 
        type: String, 
        required: true 
    },
    cropType: { 
        type: String, 
        enum: ['Rice', 'Potato', 'Corn', 'Sugarcane', 'Wheat', 'Other'],
        required: true 
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('DiseaseCure', diseaseCureSchema);
