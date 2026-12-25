const aiService = require('../services/ai.service');

module.exports.getReview = async (req, res) => {
    try {
        const code = req.body.code;

        if (!code || !code.trim()) {
            return res.status(400).json({
                error: "Code is required"
            });
        }

        const response = await aiService(code);

        return res.status(200).json({
            success: true,
            response: response
        });

    } catch (error) {
        console.error("Controller Error:", error);

        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
};