const NoteModel = require('../models/note.model');

module.exports = {
    findNotes: ({ searchString, ownerId } = {}) => {
        const query = {};
        if (searchString) {
            query.$or = [
                { title: new RegExp(searchString, 'i') },
                { content: new RegExp(searchString, 'i') }
            ];
        }
        if (ownerId) {
            query.owner = ownerId;
        }
        return NoteModel.find(query).sort({ createdAt: -1 });
    },

    findById: (id) => NoteModel.findById(id),
    create: (noteData) => NoteModel.create(noteData),
    findByIdAndUpdate: (id, updateData, options) => NoteModel.findByIdAndUpdate(id, updateData, options),
    findByIdAndDelete: (id) => NoteModel.findByIdAndDelete(id),
};