import SoilRecord from '../models/SoilRecord.js';
import YieldRecord from '../models/YieldRecord.js';
import FertilizerRecord from '../models/FertilizerRecord.js';
import DiseaseRecord from '../models/DiseaseRecord.js';

// Get all pending items for Agronomist review
export const getPendingReviews = async (req, res) => {
    try {
        const soil = await SoilRecord.find({ validationStatus: 'pending' })
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 });

        const yieldData = await YieldRecord.find({ validationStatus: 'pending' })
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 });

        const fertilizer = await FertilizerRecord.find({ validationStatus: 'pending' })
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 });

        const disease = await DiseaseRecord.find({ validationStatus: 'pending' })
            .populate('userId', 'name email mobile')
            .sort({ createdAt: -1 });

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
