const express = require('express');
const mongoose = require('mongoose');
const createError = require('http-errors');
const { port, mongodb_url } = require('./config');

const notesRouter = require('./routes/notes.route'); 
const authRouter = require('./routes/auth.route');
const multer = require('multer'); 

const app = express();
mongoose.connect(mongodb_url)
    .then(() => {
        console.log(' Mongo DB connected successfully');
    })
    .catch(err => {
        console.error(' MongoDB connection error:', err.message);
        process.exit(1);
    });

app.use(express.static('public')); 
app.use(express.json()); 

app.use((req, res, next) => {
    console.log(`[${new Date().toUTCString()}] ${req.method}: ${req.path}`);
    next();
});


app.get('/', (req, res) => {
    res.redirect('/index.html');
});


app.use('/auth', authRouter);

app.use('/notes', notesRouter); 

app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return next(createError.BadRequest('File size limit exceeded (max 5MB).'));
        }
    }
    next(err);
});

app.use((req, res, next) => {
    next(createError.NotFound());
});

app.use((err, req, res, next) => {
    const erorrStatus = err.status || 500;
    console.error(`${'\x1b[31m'}[${new Date().toUTCString()}] ${req.method}: ${req.path}. Error(${erorrStatus}): ${err.message}`, '\x1b[0m');
    res.status(erorrStatus).send({
        status: erorrStatus,
        error: {
             message: err.message,
             status: erorrStatus
        }
    });
});

app.listen(port, () => {
    console.log(` Server is running on http://localhost:${port}`);
});