const express = require('express');
const router = express.Router();

const controller = require('../controllers/notes.controller'); 
const middleware = require('../middlewares/notes.middleware'); 
const { noteImageUpload } = require('../middlewares/note-upload.middleware'); 
const { requireAuth } = require('../middlewares/auth.middleware');

router.route('/')
    
    .post(
        requireAuth,
        noteImageUpload,             
        middleware.noteCreateValidation, 
        controller.createNote
    )
    
    .get(requireAuth, controller.getNotes);

router.route('/:noteId')
    
    .get(requireAuth, middleware.noteByIdValidation, controller.getNote)

    .put(
        requireAuth,
        noteImageUpload,             
        middleware.noteByIdValidation,    
        middleware.noteUpdateValidation,  
        controller.updateNote
    )
  
    .delete(
        requireAuth,
        middleware.noteByIdValidation, 
        controller.deleteNote
    );

module.exports = router;