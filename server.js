const express = require('express');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

// Endpoint de conversión
app.post('/convert', upload.single('audio'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const outputPath = `uploads/voice_${Date.now()}.ogg`;

    console.log('Converting:', req.file.originalname);

    ffmpeg(inputPath)
        .audioCodec('libopus')
        .audioChannels(1)
        .audioFrequency(16000)
        .audioBitrate('24k')
        .format('ogg')
        .on('end', () => {
            console.log('Conversion complete');
            res.download(outputPath, 'voice.ogg', (err) => {
                // Limpiar archivos temporales
                fs.unlinkSync(inputPath);
                fs.unlinkSync(outputPath);
            });
        })
        .on('error', (err) => {
            console.error('FFmpeg error:', err);
            res.status(500).json({ error: err.message });
        })
        .save(outputPath);
});

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'ok', service: 'audio-converter' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});