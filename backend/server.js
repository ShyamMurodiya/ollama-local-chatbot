const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5001;
const OLLAMA_URL = 'http://localhost:11434';

// Use a lightweight model by default
const DEFAULT_MODEL = 'llama3.2:3b';

app.use(cors());
app.use(express.json());

// Endpoint to check Ollama status
app.get('/api/status', async (req, res) => {
    try {
        await axios.get(OLLAMA_URL);
        res.json({ status: 'running', message: 'Ollama is running.' });
    } catch (error) {
        res.status(503).json({ 
            status: 'offline', 
            message: 'Ollama is not running. Please run: ollama serve' 
        });
    }
});

// Endpoint to list all locally installed Ollama models
app.get('/api/models', async (req, res) => {
    try {
        const response = await axios.get(`${OLLAMA_URL}/api/tags`);
        const models = (response.data.models || []).map((m) => ({
            name: m.name,
            size: m.size,
            modifiedAt: m.modified_at,
        }));
        res.json({ models, defaultModel: DEFAULT_MODEL });
    } catch (error) {
        res.status(503).json({ 
            error: 'Could not fetch models. Is Ollama running?',
            models: [],
            defaultModel: DEFAULT_MODEL,
        });
    }
});

// Endpoint to handle chat
app.post('/api/chat', async (req, res) => {
    const { messages, model = DEFAULT_MODEL } = req.body;

    if (!messages || messages.length === 0) {
        return res.status(400).json({ error: 'Messages array is required.' });
    }

    try {
        // First, test if Ollama server is reachable
        try {
            await axios.get(OLLAMA_URL);
        } catch (serverError) {
             return res.status(503).json({ 
                 error: 'Ollama is not running. Please run: ollama serve',
                 code: 'SERVER_OFFLINE'
             });
        }

        // Format body for Ollama chat API
        const requestBody = {
            model: model,
            messages: messages,
            stream: false // Using non-streaming for simplicity
        };

        const response = await axios.post(`${OLLAMA_URL}/api/chat`, requestBody);
        res.json(response.data);

    } catch (error) {
        console.error('Error communicating with Ollama:', error.message);
        
        let errorMessage = 'An error occurred while communicating with the AI.';
        let errorCode = 'INTERNAL_ERROR';

        if (error.response) {
             // Example: if model is not found, Ollama usually returns 404 or a specific error message
             if (error.response.status === 404 || error.response.data.error?.includes('not found')) {
                 errorMessage = `Model '${model}' not found. Please run: ollama pull ${model}`;
                 errorCode = 'MODEL_NOT_FOUND';
             } else {
                 errorMessage = error.response.data.error || errorMessage;
                 errorCode = `OLLAMA_ERROR_${error.response.status}`;
             }
         }

        res.status(500).json({ error: errorMessage, code: errorCode });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
