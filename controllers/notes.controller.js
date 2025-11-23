const createError = require('http-errors');
const noteService = require('../services/notes.service'); 
const fs = require('fs');
const path = require('path');


function deleteFileFromDisk(webPath) {
    
    if (webPath && webPath.startsWith('/images/notes/')) {
        const fullPath = path.join(__dirname, '..', 'public', webPath.substring(1)); 
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            console.log(` File deleted successfully: ${fullPath}`);
        } else {
             console.log(` File not found on disk at expected path: ${fullPath}`);
        }
    }
}

async function createNote(req, res, next) {
    try {
        let noteData = req.body;
        if (req.file) {
            noteData.imagePath = '/images/notes/' + req.file.filename; 
        } else {
            noteData.imagePath = null;
        }

        if (req.user && req.user.id) {
            noteData.owner = req.user.id;
        }

        const newNote = await noteService.create(noteData);

        res.status(201).json({ 
            status: 201,
            message: 'Note created successfully.',
            data: newNote
        });
    } catch (err) {
    
        if (req.file) {
            deleteFileFromDisk('/images/notes/' + req.file.filename);
        }
        next(createError.InternalServerError(err.message));
    }
};

async function getNotes(req, res, next) {
    try {
        const searchString = req.query.searchString || '';
    
        const ownerId = req.user && req.user.id ? req.user.id : null;
        if (!ownerId) return next(createError(401, 'Unauthorized'));

        const notes = await noteService.findNotes({ searchString, ownerId });

        res.status(200).json({
            status: 200,
            data: {
                items: notes
            }
        });
    } catch (err) {
        next(createError.InternalServerError(err.message));
    }
};

async function getNote(req, res, next) {
    try {
        const { noteId } = req.params;
        const note = await noteService.findById(noteId);

        if (!note) {
            return next(createError(404, 'Note not found.'));
        }

        if (!req.user || !req.user.id || (note.owner && note.owner.toString() !== req.user.id)) {
            return next(createError(403, 'Forbidden'));
        }

        res.status(200).json({
            status: 200,
            data: note
        });
    } catch (err) {
        next(createError.InternalServerError(err.message));
    }
};

async function updateNote(req, res, next) {
    try {
        const { noteId } = req.params;
        let updateData = req.body;
        
        const oldNote = await noteService.findById(noteId);
        if (!oldNote) {
            return next(createError(404, 'Note not found.'));
        }
     
        if (!req.user || !req.user.id || (oldNote.owner && oldNote.owner.toString() !== req.user.id)) {
            return next(createError(403, 'Forbidden'));
        }
        if (req.file) {
       
            deleteFileFromDisk(oldNote.imagePath);
            updateData.imagePath = '/images/notes/' + req.file.filename;
            
        } else if (updateData.imagePath === 'null') {

            deleteFileFromDisk(oldNote.imagePath);
            updateData.imagePath = null;
        }

    const updatedNote = await noteService.findByIdAndUpdate(noteId, updateData, { new: true });

        res.status(200).json({
            status: 200,
            message: 'Note updated successfully.',
            data: updatedNote
        });
    } catch (err) {
        next(createError.InternalServerError(err.message));
    }
};

async function deleteNote(req, res, next) { 
    try {
        const { noteId } = req.params; 
        
        const noteToDelete = await noteService.findById(noteId);
        if (!noteToDelete) {
             return next(createError(404, 'Note not found.'));
        }
        
        if (!req.user || !req.user.id || (noteToDelete.owner && noteToDelete.owner.toString() !== req.user.id)) {
            return next(createError(403, 'Forbidden'));
        }
        deleteFileFromDisk(noteToDelete.imagePath); 

        await noteService.findByIdAndDelete(noteId);
        res.status(200).json({
            status: 200,
            message: 'Note deleted successfully.',
        });
    } catch (err) {
        next(createError.InternalServerError(err.message));
    }
};


module.exports = {
    createNote,
    getNotes,
    getNote,
    updateNote,
    deleteNote,
};