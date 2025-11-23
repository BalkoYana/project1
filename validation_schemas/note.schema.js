const Joi = require('joi');

const noteBaseSchema = Joi.object({
    title: Joi.string()
        .min(3)
        .max(150)
        .required()
        .label('Заголовок'),
    
    content: Joi.string()
        .min(1)
        .required()
        .label('Вміст'),
    
    priority: Joi.string()
        .valid('low', 'medium', 'high')
        .label('Пріоритет')
});

const noteCreateSchema = noteBaseSchema.keys({
});

const noteUpdateSchema = Joi.object({
    title: Joi.string().min(3).max(150),
    content: Joi.string().min(1),
    priority: Joi.string().valid('low', 'medium', 'high'),

    imagePath: Joi.string().valid('null').optional(),
    
}).min(1).label('Дані для оновлення').unknown(true); 

module.exports = {
    noteCreateSchema: noteBaseSchema.unknown(true), 
    noteUpdateSchema,
};