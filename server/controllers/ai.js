const Generation = require('../models/Generation');
const User = require('../models/User');

// Helper wrapper for native fetch since we're in Node
const fetchParams = async (url, options) => {
    const fetch = (await import('node-fetch')).default;
    return fetch(url, options);
}

// @desc    Generate AI output
// @route   POST /api/ai/generate
// @access  Private
exports.generateContent = async (req, res) => {
    try {
        const { tool, prompt, systemPrompt } = req.body;

        // 1. Check user credits
        const user = await User.findById(req.user.id);
        if (user.credits <= 0) {
            return res.status(403).json({ success: false, error: 'Insufficient credits. Please upgrade.' });
        }

        // 2. Call OpenAI API securely from the backend
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "gpt-4",
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: prompt }
                ]
            })
        });

        if (!response.ok) {
            throw new Error('OpenAI API request failed');
        }

        const data = await response.json();

        // 3. Parse output securely
        let outputData;
        try {
            outputData = JSON.parse(data.choices[0].message.content);
        } catch (e) {
            const match = data.choices[0].message.content.match(/```json\n([\s\S]*?)\n```/) || data.choices[0].message.content.match(/```\n([\s\S]*?)\n```/);
            outputData = JSON.parse(match[1]);
        }

        // 4. Save Generation to DB
        const generation = await Generation.create({
            user: req.user.id,
            tool,
            prompt,
            outputData
        });

        // 5. Decrement credits
        user.credits -= 1;
        await user.save();

        res.status(200).json({
            success: true,
            data: outputData,
            creditsRemaining: user.credits,
            generationId: generation._id
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error processing AI request' });
    }
};

// @desc    Get logged in user's generations
// @route   GET /api/generations
// @access  Private
exports.getGenerations = async (req, res) => {
    try {
        const generations = await Generation.find({ user: req.user.id }).sort('-createdAt');

        res.status(200).json({
            success: true,
            count: generations.length,
            data: generations
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Server Error retrieving generations' });
    }
};
