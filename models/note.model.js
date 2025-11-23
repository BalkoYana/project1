const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },
    content: {
        type: String, 
        required: true,
        trim: true
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'low'
    },
    
    imagePath: {
        type: String,
        default: null
    }

    ,
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false,
        index: true
    }

}, {
    timestamps: true 
});

const NoteModel = mongoose.model('Note', NoteSchema);

module.exports = NoteModel;