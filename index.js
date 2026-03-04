//Bismillah
const express = require('express');
const { ElevenLabsClient } = require('@elevenlabs/elevenlabs-js');
const { Readable } = require('stream'); // <-- ADDED: Node's built-in stream utility

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());

app.post('/api/tts', async (req, res) => {
    try {
        const { apiKey, voiceId, text } = req.body;

        if (!apiKey || !voiceId || !text) {
            return res.status(400).json({ 
                error: 'Missing required fields. Please provide apiKey, voiceId, and text.' 
            });
        }

        const elevenlabs = new ElevenLabsClient({
            apiKey: apiKey, 
        });

        const audio = await elevenlabs.textToSpeech.convert(
            voiceId,
            {
                text: text,
                modelId: 'eleven_v3', // <-- FIXED: changed from model_id
                outputFormat: 'mp3_44100_128',     // <-- FIXED: changed from output_format
            }
        );

        // <-- ADDED: Convert the ElevenLabs AsyncIterable into a standard Node.js stream
        const audioStream = Readable.from(audio);

        res.setHeader('Content-Type', 'audio/mpeg');
        
        // Now pipe() will work perfectly!
        audioStream.pipe(res);

        audioStream.on('error', (err) => {
            console.error('Stream error:', err);
            if (!res.headersSent) {
                res.status(500).json({ error: 'Error streaming audio' });
            }
        });

    } catch (error) {
        console.error("API Error:", error);
        res.status(500).json({ 
            error: 'Failed to generate audio', 
            details: error.message 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running locally on http://localhost:${PORT}`);
});

/* 
curl -X POST http://localhost:8080/api/tts -H "Content-Type: application/json" -d "{\"apiKey\": \"sk_4c4e8d59d3146b51d80766372fbd75afd760faa47091197f\", \"voiceId\": \"JBFqnCBsd6RMkjVDRZzb\", \"text\": \"Bismillah, The first move is what sets everything in motion.\"}" --output test_audio.mp3
*/