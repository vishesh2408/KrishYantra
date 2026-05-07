import mongoose from 'mongoose';

const legalContentSchema = new mongoose.Schema({
    type: String,
    language: String,
    title: String,
    content: mongoose.Schema.Types.Mixed,
    version: String,
    updatedAt: Date
});

const LegalContent = mongoose.model('LegalContent', legalContentSchema);

const check = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/crop_recommendation_db');
        console.log('Connected');
        const docs = await LegalContent.find();
        console.log('Docs Count:', docs.length);
        docs.forEach(doc => {
            console.log(`- Type: ${doc.type}, Lang: ${doc.language}, Title: ${doc.title}`);
        });
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

check();
