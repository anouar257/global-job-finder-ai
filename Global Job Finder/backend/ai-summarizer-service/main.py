from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sumy.parsers.plaintext import PlaintextParser
from sumy.nlp.tokenizers import Tokenizer
from sumy.summarizers.lsa import LsaSummarizer
import logging
import re
import io
import fitz  # PyMuPDF
from docx import Document
import re as regex

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Summarizer Service",
    description="NLP-based job description summarization service",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SummarizeRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Text to summarize")
    sentence_count: int = Field(default=3, ge=1, le=10, description="Number of sentences in summary")


class SummarizeResponse(BaseModel):
    summary: str


class CVAnalysisResponse(BaseModel):
    skills: list = Field(default_factory=list, description="Extracted skills from CV")
    companies: list = Field(default_factory=list, description="Companies mentioned in CV")
    experience_summary: str = Field(default="", description="Summary of experience")
    raw_text: str = Field(default="", description="Raw extracted text from CV")


def clean_html(text: str) -> str:
    """
    Remove HTML tags and decode entities from text
    """
    if not text:
        return ""
    
    # Replace closing tags with newlines for better formatting
    text = re.sub(r'</p>', '\n\n', text)
    text = re.sub(r'</div>', '\n', text)
    text = re.sub(r'</li>', '\n', text)
    text = re.sub(r'<br\s*/?>', '\n', text)
    
    # Remove all remaining HTML tags
    text = re.sub(r'<[^>]+>', '', text)
    
    # Decode common HTML entities
    text = text.replace('&nbsp;', ' ')
    text = text.replace('&amp;', '&')
    text = text.replace('&lt;', '<')
    text = text.replace('&gt;', '>')
    text = text.replace('&quot;', '"')
    text = text.replace('&#39;', "'")
    
    # Clean up excessive whitespace
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r'\n\s+\n', '\n\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    return text.strip()


@app.get("/")
def read_root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "AI Summarizer Service",
        "version": "1.0.0"
    }


@app.post("/summarize", response_model=SummarizeResponse)
def summarize_text(request: SummarizeRequest):
    """
    Summarize text using LSA (Latent Semantic Analysis) algorithm
    
    Args:
        request: SummarizeRequest containing text and sentence_count
        
    Returns:
        SummarizeResponse with the generated summary
    """
    try:
        logger.info(f"Received summarization request for text of length {len(request.text)}")
        
        if len(request.text.strip()) == 0:
            raise HTTPException(status_code=400, detail="Text cannot be empty")
        
        # Clean HTML from the text
        cleaned_text = clean_html(request.text)
        
        if len(cleaned_text.strip()) == 0:
            raise HTTPException(status_code=400, detail="Text is empty after cleaning")
        
        # Parse the cleaned text
        parser = PlaintextParser.from_string(cleaned_text, Tokenizer("english"))
        
        # Use LSA summarizer
        summarizer = LsaSummarizer()
        
        # Generate summary
        summary_sentences = summarizer(parser.document, request.sentence_count)
        
        # Join sentences into a single string
        summary = " ".join(str(sentence) for sentence in summary_sentences)
        
        if not summary:
            # Fallback: return first N sentences if summarization fails
            sentences = cleaned_text.split('.')[:request.sentence_count]
            summary = '. '.join(sentences) + '.'
        
        logger.info(f"Successfully generated summary of length {len(summary)}")
        
        return SummarizeResponse(summary=summary)
    
    except Exception as e:
        logger.error(f"Error during summarization: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Summarization failed: {str(e)}")


def extract_text_from_pdf(content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        with fitz.open(stream=content, filetype="pdf") as doc:
            text = ""
            for page in doc:
                text += page.get_text() + "\n"
        return text
    except Exception as e:
        logger.error(f"Error extracting PDF: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")


def extract_text_from_docx(content: bytes) -> str:
    """Extract text from DOCX file"""
    try:
        doc = Document(io.BytesIO(content))
        text = "\n".join([p.text for p in doc.paragraphs])
        return text
    except Exception as e:
        logger.error(f"Error extracting DOCX: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Error reading DOCX: {str(e)}")


def extract_skills(text: str) -> list:
    """Extract technical skills from CV text"""
    # Liste de compétences techniques courantes
    common_skills = [
        "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "PHP", "Ruby", "Go", "Rust",
        "React", "Angular", "Vue.js", "Node.js", "Express", "Django", "Flask", "Spring Boot",
        "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch",
        "Docker", "Kubernetes", "AWS", "Azure", "GCP", "Terraform",
        "Git", "GitHub", "GitLab", "Bitbucket",
        "HTML", "CSS", "SCSS", "Tailwind", "Bootstrap",
        "REST API", "GraphQL", "WebSocket",
        "Linux", "Windows", "MacOS",
        "Agile", "Scrum", "Kanban",
        "Machine Learning", "AI", "NLP", "TensorFlow", "PyTorch",
        "Data Science", "Analytics", "Tableau", "Power BI",
        "Microservices", "CI/CD", "Jenkins", "GitLab CI",
        "Testing", "Jest", "Pytest", "JUnit",
        "DevOps", "SRE", "Infrastructure"
    ]
    
    found_skills = []
    text_lower = text.lower()
    
    for skill in common_skills:
        if skill.lower() in text_lower:
            found_skills.append(skill)
    
    return list(set(found_skills))  # Remove duplicates


def extract_companies(text: str) -> list:
    """Extract company names from CV text"""
    # Mots clés pour identifier les sections d'expérience
    experience_keywords = ["experience", "employment", "work", "worked at", "employed at", "company"]
    
    companies = []
    lines = text.split('\n')
    
    # Rechercher les lignes contenant des mots-clés d'expérience
    for i, line in enumerate(lines):
        if any(keyword in line.lower() for keyword in experience_keywords):
            # Chercher les noms d'entreprise dans les lignes suivantes
            for j in range(i, min(i + 5, len(lines))):
                if lines[j].strip() and len(lines[j].strip()) > 2:
                    companies.append(lines[j].strip())
    
    return list(set(companies))[:10]  # Limiter à 10 entreprises


@app.post("/parse-cv", response_model=CVAnalysisResponse)
async def parse_cv(file: UploadFile = File(...)):
    """
    Parse CV file (PDF or DOCX) and extract skills, companies, and experience
    
    Args:
        file: CV file (PDF or DOCX)
        
    Returns:
        CVAnalysisResponse with extracted information
    """
    try:
        logger.info(f"Received CV file: {file.filename}")
        
        # Validate file type
        if not file.filename.endswith(('.pdf', '.docx', '.doc')):
            raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")
        
        # Read file content
        content = await file.read()
        
        if not content:
            raise HTTPException(status_code=400, detail="File is empty")
        
        # Extract text based on file type
        text = ""
        if file.filename.endswith('.pdf'):
            text = extract_text_from_pdf(content)
        elif file.filename.endswith(('.docx', '.doc')):
            text = extract_text_from_docx(content)
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from file")
        
        # Extract skills and companies
        skills = extract_skills(text)
        companies = extract_companies(text)
        
        # Generate experience summary using NLP summarization
        try:
            # Parse the CV text for summarization
            parser = PlaintextParser.from_string(text, Tokenizer("english"))
            summarizer = LsaSummarizer()
            
            # Generate a 3-sentence summary
            summary_sentences = summarizer(parser.document, 3)
            experience_summary = " ".join(str(sentence) for sentence in summary_sentences)
            
            # If summary is too short or empty, use first 500 chars as fallback
            if not experience_summary or len(experience_summary) < 50:
                experience_summary = text[:500] if len(text) > 500 else text
        except:
            # Fallback to first 500 chars if summarization fails
            experience_summary = text[:500] if len(text) > 500 else text
        
        logger.info(f"Successfully parsed CV: {len(skills)} skills found, {len(companies)} companies found")
        
        return CVAnalysisResponse(
            skills=skills,
            companies=companies,
            experience_summary=experience_summary,
            raw_text=text[:1000]  # Limiter le texte brut à 1000 caractères
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error parsing CV: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error parsing CV: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
