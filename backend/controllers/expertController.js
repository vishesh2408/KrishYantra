import SoilRecord from '../models/SoilRecord.js';
import YieldRecord from '../models/YieldRecord.js';
import FertilizerRecord from '../models/FertilizerRecord.js';
import DiseaseRecord from '../models/DiseaseRecord.js';
import VerifiedQuery from '../models/VerifiedQuery.js';

// Get overall stats for current agronomist
export const getExpertStats = async (req, res) => {
    try {
        const expertId = req.user._id;

        // Count all reviews done by this expert
        const soilCount = await SoilRecord.countDocuments({ reviewedBy: expertId });
        const yieldCount = await YieldRecord.countDocuments({ reviewedBy: expertId });
        const fertCount = await FertilizerRecord.countDocuments({ reviewedBy: expertId });
        const diseaseCount = await DiseaseRecord.countDocuments({ reviewedBy: expertId });
        
        // Count verified queries (Trending Q&A) contributed by this expert
        const verifiedCount = await VerifiedQuery.countDocuments({ createdBy: expertId });

        // Get 3 most recent activities
        const recentSoil = await SoilRecord.find({ reviewedBy: expertId }).sort({ reviewedAt: -1 }).limit(1).lean();
        const recentYield = await YieldRecord.find({ reviewedBy: expertId }).sort({ reviewedAt: -1 }).limit(1).lean();
        const recentDisease = await DiseaseRecord.find({ reviewedBy: expertId }).sort({ reviewedAt: -1 }).limit(1).lean();
        const recentFertilizer = await FertilizerRecord.find({ reviewedBy: expertId }).sort({ reviewedAt: -1 }).limit(1).lean();

        const activities = [
            ...recentSoil.map(s => ({ type: 'Crop Analysis', title: `Crop Verified`, desc: s.agronomistFeedback, date: s.reviewedAt, details: `N-P-K: ${s.nitrogen}-${s.phosphorus}-${s.potassium} • pH: ${s.ph} • Rainfall: ${s.rainfall}mm • AI Suggests: ${s.cropRecommended}` })),
            ...recentYield.map(y => ({ type: 'Yield', title: `Yield Verified`, desc: y.agronomistFeedback, date: y.reviewedAt, details: `Crop: ${y.crop} • Season: ${y.season} • AI Suggests: ${y.predictedYield} t/ha` })),
            ...recentDisease.map(d => ({ type: 'Crop Health', title: `Disease Verified`, desc: d.agronomistFeedback, date: d.reviewedAt, details: `Disease: ${d.diseaseName} • Confidence: ${((d.confidence || 1) * 100).toFixed(1)}%` })),
            ...recentFertilizer.map(f => ({ type: 'Fertilizer', title: `Fertilizer Verified`, desc: f.agronomistFeedback, date: f.reviewedAt, details: `N-P-K: ${f.nitrogen}-${f.phosphorus}-${f.potassium} • Crop: ${f.cropType} • AI Suggests: ${f.fertilizerRecommended}` }))
        ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);

        res.status(200).json({
            success: true,
            data: {
                totalValidations: soilCount + yieldCount + fertCount + diseaseCount,
                verifiedContributions: verifiedCount,
                accuracyRate: 98.5,
                lastAudit: 'April 2026',
                recentActivities: activities,
                breakdown: { soil: soilCount, yield: yieldCount, fertilizer: fertCount, disease: diseaseCount }
            }
        });
    } catch (error) {
        console.error("Error fetching expert stats:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Get all items for Agronomist review (including recently validated)
export const getPendingReviews = async (req, res) => {
    try {
        const query = { validationStatus: { $in: ['pending', 'approved', 'corrected'] } };

        const soil = await SoilRecord.find(query)
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 })
            .limit(50);

        const yieldData = await YieldRecord.find(query)
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 })
            .limit(50);

        const fertilizer = await FertilizerRecord.find(query)
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 })
            .limit(50);

        const disease = await DiseaseRecord.find(query)
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 })
            .limit(50);

        res.status(200).json({
            success: true,
            data: {
                soil,
                yield: yieldData,
                fertilizer,
                disease
            }
        });
    } catch (error) {
        console.error("Error fetching pending reviews:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Submit a review (Validate, Correct, Reject)
export const submitReview = async (req, res) => {
    const { type, id, status, feedback, correction } = req.body;
    const reviewerId = req.user._id;

    try {
        let Model;
        let updateData = {
            validationStatus: status,
            agronomistFeedback: feedback,
            reviewedBy: reviewerId,
            reviewedAt: Date.now()
        };

        // Select Model based on type
        switch (type) {
            case 'soil':
                Model = SoilRecord;
                if (status === 'corrected') updateData.correctedCrop = correction;
                break;
            case 'yield':
                Model = YieldRecord;
                if (status === 'corrected') updateData.correctedYield = correction;
                break;
            case 'fertilizer':
                Model = FertilizerRecord;
                if (status === 'corrected') updateData.correctedFertilizer = correction;
                break;
            case 'disease':
                Model = DiseaseRecord;
                if (status === 'corrected') updateData.correctedDisease = correction;
                break;
            default:
                return res.status(400).json({ success: false, message: "Invalid type" });
        }

        const record = await Model.findByIdAndUpdate(id, updateData, { new: true });

        if (!record) {
            return res.status(404).json({ success: false, message: "Record not found" });
        }

        res.status(200).json({ success: true, message: "Review submitted successfully", data: record });

    } catch (error) {
        console.error("Error submitting review:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
