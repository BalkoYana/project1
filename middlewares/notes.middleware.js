const createError = require('http-errors');
// схеми Joi для валідації
const { noteCreateSchema, noteUpdateSchema } = require('../validation_schemas/note.schema'); 


function noteByIdValidation(req, res, next) {
    const { noteId } = req.params;

    // ID мають бути 24-символьним Hex-рядком
    if (!noteId.match(/^[0-9a-fA-F]{24}$/)) {
        return next(createError(400, 'Invalid Note ID format.'));
    }
    
    next();
}


function noteCreateValidation(req, res, next) {
    const { error } = noteCreateSchema.validate(req.body);

    if (error) {
      
        const errorMessage = error.details.map(detail => detail.message).join(', ');
        return next(createError(400, `Validation failed: ${errorMessage}`));
    }
    
    next();
}


function noteUpdateValidation(req, res, next) {
    const { error } = noteUpdateSchema.validate(req.body);

    if (error) {
        const errorMessage = error.details.map(detail => detail.message).join(', ');
        return next(createError(400, `Validation failed: ${errorMessage}`));
    }

    next();
}

module.exports = {
    noteByIdValidation,
    noteCreateValidation,
    noteUpdateValidation,
};