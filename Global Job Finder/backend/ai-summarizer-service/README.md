# AI Summarizer Service

Lightweight NLP service for job description summarization using LSA (Latent Semantic Analysis).

## Features
- Text summarization using Sumy library
- LSA algorithm for extractive summarization
- FastAPI-based REST API
- No database required

## API Endpoints

### POST /summarize
Summarize text content

**Request:**
```json
{
  "text": "Long job description text...",
  "sentence_count": 3
}
```

**Response:**
```json
{
  "summary": "Summarized text in 3 sentences..."
}
```

## Local Development

### Install dependencies
```bash
pip install -r requirements.txt
```

### Download NLTK data
```bash
python -c "import nltk; nltk.download('punkt')"
```

### Run the service
```bash
uvicorn main:app --reload --port 8000
```

### Access API documentation
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Docker

### Build
```bash
docker build -t ai-summarizer-service .
```

### Run
```bash
docker run -p 8000:8000 ai-summarizer-service
```
