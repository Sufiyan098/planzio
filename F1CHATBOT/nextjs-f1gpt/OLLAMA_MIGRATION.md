# Ollama Migration Guide

## Overview
This F1 chatbot has been migrated from **Google Gemini** to **Ollama** for local, free, and open-source embeddings and LLM capabilities.

## Prerequisites

### 1. Install Ollama
- **Download**: Visit [ollama.ai](https://ollama.ai/download) and install for your OS
- **macOS**: `brew install ollama` then `brew services start ollama`
- **Linux/WSL**: Follow the installation guide
- **Windows**: Download and run the installer

### 2. Pull an Embedding Model
Once Ollama is installed and running, pull a model for embeddings:

```bash
ollama pull llama2
```

Other available models:
- `ollama pull nomic-embed-text` (Recommended for embeddings - lightweight)
- `ollama pull mistral` (Different LLM option)
- `ollama pull neural-chat` (Another good LLM option)

View all available models: https://ollama.ai/library

## Configuration

### 1. Set Up Environment Variables
Copy `.env.example` to `.env` and configure:

```env
# Astra DB Configuration
ASTRA_DB_API_ENDPOINT=https://your-astra-db-endpoint.astra.datastax.com
ASTRA_DB_APPLICATION_TOKEN=your-token-here
ASTRA_DB_KEYSPACE=default_keyspace
ASTRA_DB_COLLECTION=f1_documents

# Ollama Configuration  
OLLAMA_API_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

**Important Notes:**
- `OLLAMA_API_URL`: Default is `http://localhost:11434` (running Ollama locally)
- `OLLAMA_MODEL`: Use `nomic-embed-text` for better embeddings or `llama2` for general use

### 2. Install Dependencies
```bash
npm install
```

## Usage

### Seed the Database with F1 Knowledge
This script scrapes F1 URLs and creates embeddings using Ollama:

```bash
npm run seed
```

**What happens:**
1. Scrapes F1 content from Wikipedia, Sky Sports, and BBC
2. Splits content into chunks
3. For each chunk, calls Ollama to create embeddings
4. Stores embeddings in AstraDB
5. Backs up raw data locally in `data/f1_chunks.json`

### Run the Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to interact with the chatbot.

### Chat API
The chat API is available at `/api/chat` (POST request).

## Troubleshooting

### Issue: "Cannot connect to Ollama at http://localhost:11434"
**Solution:**
- Ensure Ollama is running: `ollama serve` (or check system services on macOS)
- Check if running on a different port: update `OLLAMA_API_URL` in `.env`
- On Linux, you may need: `sudo systemctl start ollama`

### Issue: "Model not found"
**Solution:**
- Ensure the model is pulled: `ollama pull llama2`
- List available models: `ollama list`
- Update `OLLAMA_MODEL` in `.env` to match an installed model

### Issue: Slow embeddings
**Solution:**
- Switch to `nomic-embed-text`: `ollama pull nomic-embed-text` then update `.env`
- Reduce chunk size in `loadDb.ts` (line ~60)
- Use a faster machine or GPU acceleration

### Issue: Out of memory errors
**Solution:**
- Use a smaller model: `ollama pull neural-chat` (smaller than llama2)
- Reduce batch processing in the seed script
- Close other applications

## Recommended Model Combinations

| Use Case | Model |
|----------|-------|
| **Best Embeddings** | `nomic-embed-text` |
| **Balanced** | `llama2` (default) |
| **Lightweight** | `mistral` or `neural-chat` |
| **High Quality** | `llama2-uncensored` or `mixtral` |

## Architecture

```
User Request
    ↓
Vue Frontend
    ↓
Next.js API (/api/chat)
    ↓
Ollama Embeddings (Local)
    ↓
Vector Search (AstraDB)
    ↓
Retrieved Context
    ↓
Ollama LLM (or fallback to API)
    ↓
Response
```

## Key Changes from Gemini

| Aspect | Gemini | Ollama |
|--------|--------|--------|
| **Cost** | Free tier limited | Completely free |
| **Privacy** | Cloud-based | Local (on your machine) |
| **API Key** | Required | None needed |
| **Customization** | Limited | High |
| **Speed** | Depends on internet | Depends on hardware |

## Next Steps

1. ✅ Install Ollama
2. ✅ Configure `.env` file
3. ✅ Run `npm run seed` to populate the database
4. ✅ Start the dev server: `npm run dev`
5. ✅ Test the chatbot at `http://localhost:3000`

## Resources

- [Ollama Documentation](https://github.com/ollama/ollama)
- [Available Models](https://ollama.ai/library)
- [LangChain Ollama Integration](https://python.langchain.com/docs/integrations/text_embedding/ollama)
