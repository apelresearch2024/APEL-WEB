import express from 'express';
import multer from 'multer';
import path from 'path';
import { protect } from '../middleware/authMiddleware.js';
import Photo from '../models/Photos.js';
import { uploadPdfToDrive,deleteFileFromDrive} from '../config/driveService.js';
const photoRouter = express.Router();
const allowedExtensions = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
};
const uploadImage = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 2 },
    fileFilter(req, file, callback) {
        const extension = path.extname(file.originalname).toLowerCase();
        if (allowedExtensions[file.mimetype]?.includes(extension)) return callback(null, true);
        return callback(new Error('Choose a JPEG, PNG, or WebP image.'));
    },
}).single('image');

function receivePhoto(req, res, next) {
    uploadImage(req, res, (error) => {
        if (!error) return next();
        const message = error.code === 'LIMIT_FILE_SIZE' ? 'Photo exceeds the 5 MB upload limit.' : 'Could not read the image upload.';
        return res.status(400).json({ success: false, message });
    });
}

// GET
photoRouter.get('/', async (req, res) => {
    try {
        const photos = await Photo.find().sort({ date: -1 });
        res.json({ success: true, data: photos });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error pulling catalog assets.' });
    }
});

// POST 
photoRouter.post('/upload', protect, receivePhoto, async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file provided.' });
        }

        const caption = typeof req.body.caption === 'string' ? req.body.caption.trim() : '';
        const category = req.body.category || 'facility';
        if (caption.length > 120 || !['facility', 'lab-life'].includes(category)) {
            return res.status(400).json({ success: false, message: 'Check the photo caption and category.' });
        }

        const driveData = await uploadPdfToDrive(
            req.file.buffer, 
            req.file.originalname, 
            req.file.mimetype
        );

        const newPhoto = new Photo({ 
            url: driveData.webViewLink, 
            driveId: driveData.id,
            caption,
            category,
        });
        try {
            await newPhoto.save();
        } catch (error) {
            await deleteFileFromDrive(driveData.id).catch((cleanupError) => {
                console.error('Could not remove the unsaved gallery file:', cleanupError.message);
            });
            throw error;
        }

        res.status(201).json({ success: true, data: newPhoto });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// DELETE 
photoRouter.delete('/:id', protect, async (req, res) => {
    try {
        const photo = await Photo.findById(req.params.id);
        if (!photo) return res.status(404).json({ success: false, message: 'Record not found.' });

        if (photo.driveId && photo.driveId.trim() !== "") {
            try {
                await deleteFileFromDrive(photo.driveId);
            } catch (driveErr) {
                console.error("Google Drive API Error:", driveErr);
                return res.status(500).json({ success: false, message: 'Failed to delete file from Cloud storage.' });
            }
        }

        await photo.deleteOne();
        res.json({ success: true, message: 'Asset deleted successfully.' });
    } catch (err) {
        console.error("Router Error:", err);
        res.status(500).json({ success: false, message: 'Server error during deletion.' });
    }
});
export default photoRouter;