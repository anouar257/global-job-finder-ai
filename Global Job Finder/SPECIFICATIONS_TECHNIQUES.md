# 🔧 SPÉCIFICATIONS TECHNIQUES DÉTAILLÉES

## Frontend (Angular 17)

### Structure des Dossiers
```
frontend/src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts
│   ├── interceptors/
│   │   └── jwt.interceptor.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── job.service.ts
│   │   ├── cv.service.ts
│   │   └── theme.service.ts
│   └── models/
│       ├── user.model.ts
│       ├── job.model.ts
│       └── api-response.model.ts
├── features/
│   ├── auth/
│   │   ├── login/
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.css
│   │   └── register/
│   │       ├── register.component.ts
│   │       ├── register.component.html
│   │       └── register.component.css
│   ├── jobs/
│   │   ├── job-list/
│   │   │   ├── job-list.component.ts
│   │   │   ├── job-list.component.html
│   │   │   └── job-list.component.css
│   │   └── job-details/
│   ├── favorites/
│   │   └── favorites.component.ts
│   └── profile/
│       ├── profile.component.ts
│       ├── profile.component.html
│       └── profile.component.css
└── app.routes.ts
```

### Services HTTP

**auth.service.ts**
```typescript
@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/api/auth`;
  
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`, 
      credentials
    ).pipe(tap(response => this.handleAuthResponse(response)));
  }
  
  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`, 
      data
    ).pipe(tap(response => this.handleAuthResponse(response)));
  }
  
  private handleAuthResponse(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response));
  }
}
```

**job.service.ts**
```typescript
@Injectable({ providedIn: 'root' })
export class JobService {
  private apiUrl = `${environment.apiUrl}/api/jobs`;
  
  searchJobs(params: JobSearchParams): Observable<PageResponse<Job>> {
    let httpParams = new HttpParams();
    if (params.keyword) httpParams = httpParams.set('keyword', params.keyword);
    if (params.location) httpParams = httpParams.set('location', params.location);
    if (params.jobType) httpParams = httpParams.set('jobType', params.jobType);
    httpParams = httpParams.set('page', params.page.toString());
    httpParams = httpParams.set('size', params.size.toString());
    
    return this.http.get<PageResponse<Job>>(
      `${this.apiUrl}/search`, 
      { params: httpParams }
    );
  }
  
  summarizeJob(id: number): Observable<{summary: string}> {
    return this.http.get<{summary: string}>(
      `${this.apiUrl}/${id}/summarize`
    );
  }
}
```

**cv.service.ts**
```typescript
@Injectable({ providedIn: 'root' })
export class CVService {
  private apiUrl = `${environment.apiUrl}/api/cv`;
  
  parseCv(file: File): Observable<CVAnalysisResponse> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<CVAnalysisResponse>(
      `${this.apiUrl}/parse`, 
      formData
    );
  }
}
```

### Guards

**auth.guard.ts**
```typescript
export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');
  
  if (token) {
    return true;
  }
  
  router.navigate(['/login']);
  return false;
};
```

### Interceptors

**jwt.interceptor.ts**
```typescript
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  
  return next(req);
};
```

---

## Backend - Job Portal Service (Spring Boot)

### Configuration

**application.properties**
```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/job_portal_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=rootpassword
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# JWT
jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
jwt.expiration=86400000

# AI Service
ai.service.url=http://localhost:8000

# External APIs
job.api.remotive.url=https://remotive.com/api/remote-jobs
job.api.arbeitnow.url=https://www.arbeitnow.com/api/job-board-api

# Scheduler (every 12 hours)
job.fetch.cron=0 0 */12 * * *

# CORS
cors.allowed.origins=http://localhost:4200

# Logging
logging.level.com.globaljobfinder=DEBUG
```

### Entities

**User.java**
```java
@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String fullName;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    @Column(nullable = false)
    private String password;
    
    @Enumerated(EnumType.STRING)
    private Role role = Role.USER;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @ManyToMany
    @JoinTable(
        name = "user_favorite_jobs",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "job_id")
    )
    private Set<Job> favoriteJobs = new HashSet<>();
    
    public enum Role {
        USER, ADMIN
    }
}
```

**Job.java**
```java
@Entity
@Table(name = "jobs", indexes = {
    @Index(name = "idx_created", columnList = "createdAt"),
    @Index(name = "idx_location", columnList = "location"),
    @Index(name = "idx_type", columnList = "jobType")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Job {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(length = 500, nullable = false)
    private String title;
    
    private String company;
    private String location;
    
    @Enumerated(EnumType.STRING)
    private JobType jobType;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private String salary;
    
    @Convert(converter = JsonConverter.class)
    private List<String> tags;
    
    @Column(length = 1000)
    private String url;
    
    private String source;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
}
```

### Security Configuration

**SecurityConfig.java**
```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/auth/**", 
                    "/api/jobs/**", 
                    "/api/cv/**",
                    "/swagger-ui/**", 
                    "/v3/api-docs/**",
                    "/actuator/**"
                ).permitAll()
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:4200"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

### JWT Utilities

**JwtUtil.java**
```java
@Component
public class JwtUtil {
    @Value("${jwt.secret}")
    private String secret;
    
    @Value("${jwt.expiration}")
    private Long expiration;
    
    public String generateToken(String email) {
        return Jwts.builder()
            .setSubject(email)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + expiration))
            .signWith(SignatureAlgorithm.HS256, secret)
            .compact();
    }
    
    public String extractEmail(String token) {
        return extractClaim(token, Claims::getSubject);
    }
    
    public boolean validateToken(String token, String email) {
        return (email.equals(extractEmail(token)) && !isTokenExpired(token));
    }
    
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }
}
```

### Scheduler

**JobFetchService.java**
```java
@Service
@Slf4j
public class JobFetchService {
    
    @Scheduled(cron = "${job.fetch.cron}") // Every 12 hours
    public void fetchAndSaveJobs() {
        log.info("Starting scheduled job fetch...");
        
        try {
            // Fetch from Remotive
            List<Job> remotiveJobs = fetchFromRemotive();
            jobRepository.saveAll(remotiveJobs);
            log.info("Saved {} jobs from Remotive", remotiveJobs.size());
            
            // Fetch from ArbeitNow
            List<Job> arbeitnowJobs = fetchFromArbeitNow();
            jobRepository.saveAll(arbeitnowJobs);
            log.info("Saved {} jobs from ArbeitNow", arbeitnowJobs.size());
            
            // Delete old jobs (> 30 days)
            LocalDateTime cutoffDate = LocalDateTime.now().minusDays(30);
            jobRepository.deleteByCreatedAtBefore(cutoffDate);
            
        } catch (Exception e) {
            log.error("Error fetching jobs", e);
        }
    }
}
```

---

## AI Summarizer Service (Python FastAPI)

### main.py

```python
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sumy.parsers.plaintext import PlaintextParser
from sumy.nlp.tokenizers import Tokenizer
from sumy.summarizers.lsa import LsaSummarizer
import PyMuPDF  # fitz
from docx import Document
import re

app = FastAPI(title="AI Summarizer Service")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class SummarizeRequest(BaseModel):
    text: str
    sentences_count: int = 3

class CVAnalysisResponse(BaseModel):
    skills: list[str]
    companies: list[str]
    experience_summary: str
    education: str = ""
    total_years: int = 0

# Skills database
TECHNICAL_SKILLS = [
    "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "Go", "Rust",
    "React", "Angular", "Vue.js", "Next.js", "Django", "Flask", "FastAPI",
    "Spring Boot", "Node.js", "Express", "Docker", "Kubernetes", "AWS",
    "Azure", "GCP", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Git",
    "CI/CD", "Jenkins", "GitLab CI", "Linux", "Bash", "HTML", "CSS",
    "Tailwind CSS", "Bootstrap", "Machine Learning", "TensorFlow", "PyTorch"
]

@app.get("/")
async def health_check():
    return {"status": "healthy", "service": "AI Summarizer"}

@app.post("/summarize")
async def summarize_text(request: SummarizeRequest):
    """Résume un texte en utilisant l'algorithme LSA"""
    try:
        parser = PlaintextParser.from_string(request.text, Tokenizer("english"))
        summarizer = LsaSummarizer()
        summary = summarizer(parser.document, request.sentences_count)
        summary_text = " ".join([str(sentence) for sentence in summary])
        
        return {"summary": summary_text}
    except Exception as e:
        return {"error": str(e)}

@app.post("/parse-cv", response_model=CVAnalysisResponse)
async def parse_cv(file: UploadFile = File(...)):
    """Parse un CV et extrait les informations clés"""
    
    # Extract text from file
    text = ""
    if file.filename.endswith('.pdf'):
        pdf_data = await file.read()
        doc = PyMuPDF.open(stream=pdf_data, filetype="pdf")
        for page in doc:
            text += page.get_text()
    elif file.filename.endswith('.docx'):
        docx_data = await file.read()
        doc = Document(io.BytesIO(docx_data))
        text = " ".join([para.text for para in doc.paragraphs])
    else:
        raise ValueError("Unsupported file format")
    
    # Extract skills
    detected_skills = []
    text_lower = text.lower()
    for skill in TECHNICAL_SKILLS:
        if skill.lower() in text_lower:
            detected_skills.append(skill)
    
    # Extract companies (capitalized words)
    companies = []
    for word in text.split():
        if word[0].isupper() and len(word) > 3 and word.isalpha():
            companies.append(word)
    companies = list(set(companies))[:5]
    
    # Generate experience summary
    parser = PlaintextParser.from_string(text, Tokenizer("english"))
    summarizer = LsaSummarizer()
    summary = summarizer(parser.document, 2)
    experience_summary = " ".join([str(s) for s in summary])
    
    return CVAnalysisResponse(
        skills=detected_skills,
        companies=companies,
        experience_summary=experience_summary,
        total_years=extract_years(text)
    )

def extract_years(text: str) -> int:
    """Extract total years of experience"""
    patterns = [
        r'(\d+)\+?\s*years?',
        r'(\d+)\+?\s*ans',
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1))
    return 0
```

### requirements.txt
```
fastapi==0.109.0
uvicorn[standard]==0.27.0
pydantic==2.5.3
sumy==0.11.0
nltk==3.8.1
PyMuPDF==1.23.8
python-docx==0.8.11
spacy==3.7.2
requests==2.31.0
python-multipart==0.0.6
```

### Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Download NLTK data
RUN python -c "import nltk; nltk.download('punkt')"

COPY main.py .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## Docker Configuration

### docker-compose.yml
```yaml
version: '3.8'

services:
  mysql-db:
    image: mysql:8.0
    container_name: global-job-finder-mysql
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: job_portal_db
    ports:
      - "3306:3306"
    volumes:
      - mysql-data:/var/lib/mysql
    networks:
      - job-finder-network
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 20s
      retries: 10

  ai-summarizer-service:
    build:
      context: ./backend/ai-summarizer-service
      dockerfile: Dockerfile
    container_name: global-job-finder-ai
    ports:
      - "8000:8000"
    networks:
      - job-finder-network

  job-portal-service:
    build:
      context: ./backend/job-portal-service
      dockerfile: Dockerfile
    container_name: global-job-finder-backend
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql-db:3306/job_portal_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true
      SPRING_DATASOURCE_USERNAME: root
      SPRING_DATASOURCE_PASSWORD: rootpassword
      AI_SERVICE_URL: http://ai-summarizer-service:8000
    ports:
      - "8080:8080"
    depends_on:
      mysql-db:
        condition: service_healthy
      ai-summarizer-service:
        condition: service_started
    networks:
      - job-finder-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: global-job-finder-frontend
    ports:
      - "4200:4200"
    networks:
      - job-finder-network

volumes:
  mysql-data:

networks:
  job-finder-network:
    driver: bridge
```

---

## Performance et Optimisation

### Frontend
- Lazy loading des routes
- OnPush change detection
- TrackBy dans les *ngFor
- Debounce sur les recherches
- HTTP caching (localStorage)
- Image optimization

### Backend
- Connection pooling (HikariCP)
- Query optimization (indexes)
- Pagination des résultats
- Caching avec @Cacheable
- Async processing pour scheduler
- Database indexes stratégiques

### Database
- Indexes sur colonnes fréquemment recherchées
- Fulltext index pour recherche
- Foreign keys pour intégrité
- Regular VACUUM/OPTIMIZE

---

**Fin des Spécifications Techniques**
