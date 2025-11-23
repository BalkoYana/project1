const multer = require('multer');
const path = require('path');
const createError = require('http-errors');
const fs = require('fs');


const uploadDir = path.join(__dirname, '..', 'public', 'images', 'notes');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fileExtension = path.extname(file.originalname);
        cb(null, 'noteImage-' + uniqueSuffix + fileExtension);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(createError(400, 'Only images are allowed.'), false);
    }
};

const upload = multer({ 
    storage: storage,
    limits: { 
        fileSize: 1024 * 1024 * 5 // 5MB
    },
    fileFilter: fileFilter
});


const noteImageUpload = upload.single('noteImage'); 

module.exports = {
    noteImageUpload
};