const mongoose = require('mongoose');

const GenerationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    tool: {
        type: String,
        required: [true, 'Please specify which tool was used'],
        enum: ['startup-generator', 'website-builder', 'content-factory', 'social-creator', 'one-prompt']
    },
    prompt: {
        type: String,
        required: [true, 'Please provide the user prompt']
    },
    outputData: {
        type: mongoose.Schema.Types.Mixed,
        required: [true, 'Output data is required']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Generation', GenerationSchema);
