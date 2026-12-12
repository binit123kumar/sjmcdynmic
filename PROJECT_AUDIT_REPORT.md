# SJMC SMART AI CHATBOT - PROJECT AUDIT REPORT

**Date:** December 11, 2026
**Project:** SJMC Dynamic Website - Smart AI Chatbot Upgrade
**Backend:** ASP.NET Core Web API (.NET 10)
**Frontend:** React
**Database:** Microsoft SQL Server

---

## 1. EXISTING PROJECT STRUCTURE

### 1.1 Backend Structure (Backend/SJMC.CMS.API/)

```
Controllers/
├── AIController.cs           - Admin AI endpoints (OpenAI-compatible)
├── AuthController.cs         - Authentication
├── ChatbotController.cs      - Database search chatbot
├── AboutController.cs
├── ApplicationsController.cs
├── ContentPagesController.cs
├── CoursesController.cs
├── DashboardController.cs
├── DownloadsController.cs
├── EventsController.cs
├── FacultyController.cs
├── GalleryAlbumsController.cs
├── GalleryController.cs
├── HeroContentController.cs
├── MediaController.cs
├── NewsController.cs
├── NoticeController.cs
├── PublicationsController.cs
├── QuickLinkController.cs
├── SettingsController.cs
├── SiteStatController.cs
├── SliderController.cs
├── StaffController.cs
└── PublicFeedController.cs

Services/
├── AIService.cs              - OpenAI-compatible AI service
├── FileService.cs            - Image/PDF upload with WebP conversion
├── IAIService.cs
├── IFileService.cs
├── ITokenService.cs
└── TokenService.cs

Models/
├── Entities.cs               - All database entities
├── ChatModels.cs             - ChatRequest, ChatResponse, ChatHit
└── AdminUser.cs

DTOs/
└── AuthDtos.cs

Data/
└── ApplicationDbContext.cs    - EF Core DbContext

Helpers/
└── ApiResponse.cs            - Standard API response wrapper
```

### 1.2 Frontend Structure (Frontend/sjmc/src/)

```
components/
├── Chatbot.jsx               - Floating chatbot UI component
├── AdmissionForm.jsx
├── Footer.jsx
├── Header.jsx
├── Main.jsx
└── ... (other UI components)

page/
├── About.jsx
├── Gallery.jsx
├── Contact.jsx
└── ... (other page components)
```

---

## 2. EXISTING DATABASE STRUCTURE

### 2.1 Current Tables (ApplicationDbContext.cs)

| Table | Purpose | Key Fields |
|-------|---------|------------|
| Abouts | About/Mission/Vision content | Title, Description, ImagePath |
| Faculties | Faculty members | Name, Designation, Qualification, Email, Bio |
| Staffs | Staff members | Name, Designation, Email |
| GalleryItems | Individual gallery photos | Title, ImagePath, Category, Description |
| GalleryAlbums | Photo albums | Title, Category, Description, EventDate, CoverImagePath |
| GalleryAlbumPhotos | Photos within albums | AlbumId, ImagePath, AltText |
| NewsItems | News updates | Title, Description, PublishDate, ImagePath |
| EventItems | Events calendar | Title, Description, EventDate, Venue |
| NoticeItems | Notices | Title, Description, NoticeDate, FilePath |
| SliderItems | Homepage slider | Title, ImagePath, LinkUrl |
| Courses | Course information | Name, Description, Duration, Eligibility |
| DownloadItems | Downloadable files | Title, FilePath, Category |
| Publications | Research publications | Title, Author, PublishYear, FilePath |
| SiteSettings | General site settings | SiteName, Address, Phone, Email |
| ContentPages | CMS pages | Slug, Title, Body, Category |
| MediaFiles | Media library | FileName, FilePath, FileType, Title |
| AdminUsers | Admin authentication | Username, PasswordHash, Role |
| QuickLinks | Quick navigation links | Icon, Title, LinkUrl |
| HeroContents | Homepage hero section | Tagline, Pillars, CtaButtons |
| SiteStats | Website statistics | Label, Value, IconName |
| AdmissionApplications | Student applications | FullName, Phone, Email, Course, Status |

**BaseEntity Pattern:** All content tables extend BaseEntity with:
- Id, DisplayOrder, IsActive, CreatedAt, UpdatedAt

---

## 3. EXISTING CHATBOT FUNCTIONALITY

### 3.1 ChatbotController.cs Analysis

**Current Implementation:**
- Single endpoint: `POST /api/chatbot/ask`
- Message normalization (lowercase, remove special characters)
- Keyword-based category detection (about, gallery, news, events, courses, faculty, staff, notice, publication, download)
- Database search across 17 data sources with scoring
- Hindi/English bilingual support
- Stop-word removal for search terms
- HTML-to-plain-text conversion
- Category-only query handling (e.g., "show me all faculty")
- Search-all mode ("entire website", "all information")

**Data Sources Searched:**
1. About / Mission / Vision
2. Website Content Pages
3. Gallery Albums (with photos)
4. Individual Gallery Photos
5. Faculty
6. Staff
7. News & Updates
8. Events & Calendar
9. Courses & Admissions
10. Notices
11. Publications
12. Downloads
13. Quick Links
14. Media Library
15. General Website Information (SiteSettings)
16. Homepage Information (HeroContent)
17. Website Statistics (SiteStats)

**Limitations:**
- No caching
- No AI integration for answer generation
- No PDF search
- No external web search
- No conversation history
- No source versioning
- No token usage tracking
- No OCR for scanned documents

### 3.2 Frontend Chatbot.jsx Analysis

**Current Implementation:**
- Floating chat button (bottom-right)
- Expandable chat window
- Message history display
- Loading states
- Result cards with category, title, description, images
- "Ask for more details" button on each result
- Safe internal link handling
- Time-based greeting

**Limitations:**
- No conversation persistence
- No source attribution display
- No answer confidence indicators
- No multi-language toggle UI

---

## 4. EXISTING AI SERVICE

### 4.1 AIService.cs Analysis

**Current Implementation:**
- OpenAI-compatible API format
- Configurable BaseUrl, Model, ApiKey, Timeout
- Methods:
  - `GenerateContentAsync` - General content generation
  - `GenerateAltTextAsync` - Image alt text
  - `GenerateSummaryAsync` - Content summarization
  - `OptimizeSeoAsync` - SEO metadata optimization
  - `DraftContentAsync` - Content drafting
- HTTP client with timeout handling
- Error logging (without exposing API keys)
- Graceful degradation when not configured

**Configuration:**
- `AI:ApiKey` - API key
- `AI:BaseUrl` - Default: https://api.openai.com/v1
- `AI:Model` - Default: gpt-4o-mini
- `AI:TimeoutSeconds` - Default: 45 seconds

**Limitations:**
- Not currently used by ChatbotController
- No token usage tracking
- No rate limit handling
- No retry logic
- No Gemini-specific implementation

### 4.2 AIController.cs Analysis

**Admin Endpoints:**
- `GET /api/ai/status` - Check AI availability
- `POST /api/ai/content` - Generate content
- `POST /api/ai/alt-text` - Generate alt text
- `POST /api/ai/summary` - Generate summary
- `POST /api/ai/seo` - Optimize SEO
- `POST /api/ai/draft` - Draft content

**Authorization:** All endpoints require Admin role

---

## 5. EXISTING FILE SERVICE

### 5.1 FileService.cs Analysis

**Current Implementation:**
- Image upload with WebP conversion
- Image resizing (max dimension configurable)
- PDF upload with validation
- File type validation by extension and content-type
- File size limits (10MB general, 5MB for images)
- Folder-based organization
- Slug-based filename generation
- File deletion with path validation

**Allowed Extensions:**
- Images: .jpg, .jpeg, .png, .gif, .webp, .bmp
- Documents: .pdf, .doc, .docx

**Image Folders:**
gallery, slider, about, staff, faculty, news, events, settings, pages, media

**Configuration:**
- `Image:MaxDimension` - Default: 1600
- `Image:WebPQuality` - Default: 80
- `Image:JpegQuality` - Default: 82
- `Pdf:Recompress` - Default: false

**Limitations:**
- No PDF text extraction
- No OCR capability
- No content hash calculation
- No version tracking

---

## 6. EXISTING AUTHENTICATION

### 6.1 TokenService.cs Analysis

**Current Implementation:**
- JWT token generation
- Claims: Id, Username, Role, FullName
- Configurable expiry (default 480 minutes)
- HmacSha256 signing

**Configuration:**
- `Jwt:Key` - Secret key (minimum 32 characters)
- `Jwt:Issuer` - Default: SJMC.CMS.API
- `Jwt:Audience` - Default: SJMC.CMS.Client
- `Jwt:ExpiryMinutes` - Default: 480

**Limitations:**
- No refresh tokens
- No token revocation
- No multi-factor authentication

---

## 7. MISSING FUNCTIONALITY FOR SMART AI CHATBOT

### 7.1 Caching System
- ❌ IMemoryCache not configured in Program.cs
- ❌ No cache keys defined
- ❌ No cache invalidation strategy
- ❌ No Redis support for multi-instance

### 7.2 PDF Processing
- ❌ No PDF text extraction library integrated
- ❌ No OCR capability (Tesseract/PaddleOCR)
- ❌ No page-by-page extraction
- ❌ No content chunking
- ❌ No searchable index generation

### 7.3 PDF Verification System
- ❌ No Document model
- ❌ No DocumentPage model
- ❌ No DocumentChunk model
- ❌ No DocumentVerification model
- ❌ No admin verification dashboard
- ❌ No approval workflow
- ❌ No version tracking

### 7.4 Gemini API Integration
- ❌ No Gemini-specific service
- ❌ No Google AI SDK integration
- ❌ No token usage tracking
- ❌ No free quota management

### 7.5 Tavily Search Integration
- ❌ No Tavily API service
- ❌ No web search capability
- ❌ No credit usage tracking
- ❌ No search result caching

### 7.6 Question Router
- ❌ No QuestionRouterService
- ❌ No prioritization logic (Cache → DB → PDF → AI → Search)
- ❌ No category detection beyond keywords
- ❌ No duplicate request detection

### 7.7 Analytics & Usage Tracking
- ❌ No ChatHistory model
- ❌ No TokenUsage model
- ❌ No ChatbotAnalytics model
- ❌ No admin analytics dashboard
- ❌ No cost estimation

### 7.8 Performance & Scalability
- ❌ No rate limiting
- ❌ No request queue for AI operations
- ❌ No concurrent request handling
- ❌ No duplicate request deduplication

### 7.9 Source & Accuracy System
- ❌ No source attribution in responses
- ❌ No confidence scoring
- ❌ No conflict detection
- ❌ No version-based source reference

---

## 8. REQUIRED NEW DATABASE TABLES

### 8.1 PDF Knowledge Base Tables

```csharp
// Document metadata and version tracking
public class Document : BaseEntity
{
    public string Title { get; set; }
    public string OriginalFileName { get; set; }
    public string StoredFileName { get; set; }
    public string FilePath { get; set; }
    public string ContentHash { get; set; }  // SHA256
    public int TotalPages { get; set; }
    public long FileSize { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? ApprovedBy { get; set; }
    public bool IsApproved { get; set; }
    public bool IsSuperseded { get; set; }
    public int? SupersededById { get; set; }
    public DocumentVerificationStatus VerificationStatus { get; set; }
}

public enum DocumentVerificationStatus
{
    Uploaded,
    Processing,
    PendingVerification,
    Approved,
    Rejected,
    Superseded
}

// Individual pages with extracted text
public class DocumentPage : BaseEntity
{
    public int DocumentId { get; set; }
    public int PageNumber { get; set; }
    public string ExtractedText { get; set; }
    public string? CorrectedText { get; set; }  // Admin-corrected
    public bool IsScanned { get; set; }
    public float? OcrConfidence { get; set; }
    public DateTime? VerifiedAt { get; set; }
}

// Searchable chunks for faster retrieval
public class DocumentChunk : BaseEntity
{
    public int DocumentId { get; set; }
    public int PageNumber { get; set; }
    public string ChunkText { get; set; }
    public int ChunkIndex { get; set; }
    public int StartPosition { get; set; }
    public int EndPosition { get; set; }
}

// Verification workflow
public class DocumentVerification : BaseEntity
{
    public int DocumentId { get; set; }
    public string VerifiedBy { get; set; }
    public DocumentVerificationStatus PreviousStatus { get; set; }
    public DocumentVerificationStatus NewStatus { get; set; }
    public string? Remarks { get; set; }
    public DateTime VerifiedAt { get; set; }
}
```

### 8.2 Chat History & Analytics Tables

```csharp
// Conversation history
public class ChatHistory : BaseEntity
{
    public string SessionId { get; set; }
    public string UserQuestion { get; set; }
    public string BotAnswer { get; set; }
    public AnswerSource AnswerSource { get; set; }
    public string? SourceDetails { get; set; }  // JSON
    public int? ResponseTimeMs { get; set; }
    public string? UserIp { get; set; }
    public string? UserAgent { get; set; }
}

public enum AnswerSource
{
    Cache,
    Database,
    Pdf,
    Gemini,
    Tavily,
    Fallback
}

// Token usage tracking
public class TokenUsage : BaseEntity
{
    public string Service { get; set; }  // Gemini, Tavily
    public string Model { get; set; }
    public int InputTokens { get; set; }
    public int OutputTokens { get; set; }
    public int TotalTokens { get; set; }
    public decimal EstimatedCost { get; set; }
    public DateTime UsageDate { get; set; }
}

// Daily analytics
public class ChatbotAnalytics : BaseEntity
{
    public DateTime AnalyticsDate { get; set; }
    public int TotalQuestions { get; set; }
    public int DatabaseAnswers { get; set; }
    public int PdfAnswers { get; set; }
    public int CacheHits { get; set; }
    public int CacheMisses { get; set; }
    public int GeminiRequests { get; set; }
    public int GeminiInputTokens { get; set; }
    public int GeminiOutputTokens { get; set; }
    public int TavilySearches { get; set; }
    public int TavilyCreditsUsed { get; set; }
    public int ApiErrors { get; set; }
    public double AverageResponseTimeMs { get; set; }
    public int PendingPdfApprovals { get; set; }
    public int RejectedPdfDocuments { get; set; }
    public int IncorrectAnswerReports { get; set; }
}
```

### 8.3 Cache Version Tracking

```csharp
// Cache version for invalidation
public class CacheVersion : BaseEntity
{
    public string EntityType { get; set; }  // Course, Notice, etc.
    public int EntityId { get; set; }
    public string Version { get; set; }  // Hash or timestamp
    public DateTime LastUpdated { get; set; }
}
```

---

## 9. REQUIRED NEW SERVICES

### 9.1 Core Services

| Service | Purpose |
|---------|---------|
| QuestionRouterService | Route questions through priority chain |
| DatabaseSearchService | Optimized database queries |
| PDFExtractionService | PDF text extraction |
| OCRService | OCR for scanned PDFs |
| PDFVerificationService | Admin verification workflow |
| KnowledgeBaseService | Search PDF knowledge base |
| CacheService | IMemoryCache wrapper with TTL |
| CacheInvalidationService | Event-driven cache invalidation |
| GeminiService | Google Gemini API integration |
| TavilySearchService | Tavily web search integration |
| TokenUsageService | Track API usage and costs |
| ChatbotAnalyticsService | Aggregate usage statistics |
| RateLimitService | Request rate limiting |
| RequestQueueService | Queue for expensive AI operations |

### 9.2 Service Dependencies

```
QuestionRouterService
├── CacheService
├── DatabaseSearchService
├── KnowledgeBaseService
├── GeminiService
└── TavilySearchService

KnowledgeBaseService
├── PDFExtractionService
└── OCRService

PDFVerificationService
├── PDFExtractionService
└── OCRService

CacheInvalidationService
├── CacheService
└── CacheVersion tracking

ChatbotAnalyticsService
├── TokenUsageService
└── ChatHistory logging
```

---

## 10. REQUIRED NEW CONTROLLERS

| Controller | Purpose |
|-----------|---------|
| DocumentController | PDF upload, list, delete |
| ChatbotAdminController | Admin analytics, PDF verification |
| CacheController | Cache management (admin only) |

---

## 11. REQUIRED API DEPENDENCIES

### 11.1 NuGet Packages to Add

```xml
<!-- PDF Processing -->
<PackageReference Include="PdfPig" Version="0.1.8" />

<!-- OCR -->
<PackageReference Include="Tesseract" Version="5.3.0" />
<PackageReference Include="Tesseract.Windows" Version="5.3.0" />

<!-- Caching -->
<PackageReference Include="Microsoft.Extensions.Caching.Memory" Version="10.0.0" />
<PackageReference Include="Microsoft.Extensions.Caching.StackExchangeRedis" Version="10.0.0" />

<!-- Rate Limiting -->
<PackageReference Include="AspNetCoreRateLimit" Version="5.0.0" />

<!-- Gemini -->
<PackageReference Include="Google.Apis.GenerativeAI" Version="0.9.0" />

<!-- HTTP -->
<PackageReference Include="Microsoft.Extensions.Http.Polly" Version="10.0.0" />

<!-- Hashing -->
<PackageReference Include="System.Security.Cryptography.Algorithms" Version="4.3.1" />
```

### 11.2 External API Services

| Service | Free Tier | Purpose |
|---------|-----------|---------|
| Google Gemini API | Yes | AI reasoning, summarization |
| Tavily Search API | Yes (1000 searches/month) | Live web search |

---

## 12. CONFIGURATION ADDITIONS

### 12.1 appsettings.json Additions

```json
{
  "Gemini": {
    "ApiKey": "",
    "Model": "gemini-1.5-flash",
    "TimeoutSeconds": 45,
    "MaxTokens": 1200,
    "Temperature": 0.7
  },
  "Tavily": {
    "ApiKey": "",
    "MaxResultsPerSearch": 10,
    "SearchDepth": "basic",
    "TimeoutSeconds": 30,
    "MonthlyCreditLimit": 1000,
    "WarningThreshold": 800
  },
  "Cache": {
    "CollegeInfoTtlMinutes": 1440,
    "CourseInfoTtlMinutes": 360,
    "FacultyInfoTtlMinutes": 360,
    "NoticesTtlMinutes": 1440,
    "PdfSearchTtlMinutes": 60,
    "TavilyTtlMinutes": 15,
    "GeneralAiTtlMinutes": 60
  },
  "Redis": {
    "ConnectionString": "",
    "InstanceName": "SJMC:"
  },
  "RateLimit": {
    "PermitLimit": 100,
    "WindowSeconds": 60,
    "QueueLimit": 50
  },
  "Pdf": {
    "MaxFileSizeMB": 20,
    "OcrEngine": "tesseract",
    "TesseractDataPath": "./tessdata"
  }
}
```

---

## 13. SECURITY CONSIDERATIONS

### 13.1 Existing Security
- ✅ JWT Authentication with Admin roles
- ✅ SQL injection protection via EF Core
- ✅ File upload validation (extension, content-type, size)
- ✅ Path validation in file deletion
- ✅ CORS configuration

### 13.2 Security Additions Required
- ❌ API key encryption at rest
- ❌ Rate limiting per IP/user
- ❌ Input sanitization for PDF content
- ❌ Sanitization of external web search results
- ❌ Protection against prompt injection
- ❌ Logging without exposing secrets
- ❌ Secure file access controls for PDFs
- ❌ Admin approval workflow verification

---

## 14. DEPLOYMENT CONSIDERATIONS

### 14.1 Current Deployment
- ASP.NET Core 10
- SQL Server (localhost\\SQLEXPRESS in dev)
- Static files served from wwwroot/uploads
- HTTPS redirection disabled in dev
- Swagger enabled in dev

### 14.2 Deployment Additions Required
- Redis server for shared cache (multi-instance)
- Tesseract OCR data files deployment
- Environment variable configuration for API keys
- Volume mount for uploaded PDFs
- Backup strategy for database and files
- Monitoring for API quota usage
- Health check endpoints

---

## 15. DUPLICATE CODE & CODE QUALITY

### 15.1 Duplicate Patterns Identified
- Controller CRUD pattern repeated across 20+ controllers
- Similar DTO patterns in each controller
- File upload logic repeated (could be centralized)

### 15.2 Code Quality Observations
- ✅ Good separation of concerns (Controllers, Services, Models)
- ✅ Async/await used correctly
- ✅ Repository pattern via DbContext
- ✅ Standardized API response format
- ⚠️ No unit tests visible
- ⚠️ No integration tests
- ⚠️ Minimal error handling in some controllers

---

## 16. INCOMPLETE FEATURES & BUGS

### 16.1 Incomplete Features
- Chatbot does not use AIService (currently available but unused)
- AI endpoints in AIController exist but not integrated with chatbot
- PDF upload exists but no content extraction
- No admin dashboard for chatbot analytics

### 16.2 Potential Issues
- No cache invalidation when content is updated
- No version tracking for notices/admission dates
- No handling of conflicting information sources
- Chatbot shows all results regardless of relevance threshold

---

## 17. PERFORMANCE ANALYSIS

### 17.1 Current Performance Characteristics
- Chatbot loads all data from 17 tables per query
- No pagination on database queries (Take limits used)
- No database indexing visible for search fields
- No connection pooling configuration
- No query optimization

### 17.2 Performance Requirements
- Target: 400 concurrent students
- Current architecture may not scale without:
  - Caching
  - Database query optimization
  - Async AI operation queuing
  - Rate limiting
  - Connection pool tuning

---

## 18. NEXT STEPS - IMPLEMENTATION PLAN

### Phase 1: Database & Infrastructure
1. Add new database tables (Document, DocumentPage, DocumentChunk, DocumentVerification, ChatHistory, TokenUsage, ChatbotAnalytics, CacheVersion)
2. Create and run EF Core migration
3. Add required NuGet packages
4. Configure IMemoryCache in Program.cs
5. Add configuration for Gemini and Tavily

### Phase 2: Database Search & Question Router
1. Extract database search logic from ChatbotController to DatabaseSearchService
2. Create QuestionRouterService with priority chain
3. Update ChatbotController to use QuestionRouterService
4. Add source attribution to responses

### Phase 3: PDF Upload & Text Extraction
1. Create DocumentController for PDF upload
2. Create PDFExtractionService using PdfPig
3. Implement content hash calculation
4. Create Document, DocumentPage, DocumentChunk models
5. Add document upload endpoint

### Phase 4: OCR & Verification
1. Create OCRService using Tesseract
2. Create PDFVerificationService
3. Create admin verification dashboard endpoint
4. Implement approval workflow
5. Add verification status tracking

### Phase 5: PDF Knowledge Search
1. Create KnowledgeBaseService
2. Implement searchable chunk retrieval
3. Integrate with QuestionRouterService
4. Add PDF search to chatbot responses

### Phase 6: Cache & Invalidation
1. Create CacheService with TTL configuration
2. Create CacheInvalidationService
3. Add cache to QuestionRouterService
4. Implement event-driven invalidation on content updates
5. Add CacheVersion tracking

### Phase 7: Gemini Integration
1. Create GeminiService using Google AI SDK
2. Add token usage tracking
3. Integrate with QuestionRouterService
4. Add configuration and error handling
5. Implement free quota management

### Phase 8: Tavily Integration
1. Create TavilySearchService
2. Add credit usage tracking
3. Integrate with QuestionRouterService
4. Add search result caching
5. Implement credit limit warnings

### Phase 9: Source & Validation
1. Enhance response format with source details
2. Add confidence scoring
3. Implement conflict detection
4. Add version-based source reference
5. Update frontend to display sources

### Phase 10: Analytics Dashboard
1. Create ChatbotAnalyticsService
2. Add ChatHistory logging
3. Create admin analytics endpoint
4. Implement daily aggregation
5. Add cost estimation

### Phase 11: Rate Limiting & Queue
1. Configure AspNetCoreRateLimit
2. Create RequestQueueService for AI operations
3. Add duplicate request detection
4. Implement exponential backoff retry
5. Add timeout handling

### Phase 12: Testing
1. Write unit tests for services
2. Write integration tests for API endpoints
3. Perform load testing for 400 concurrent users
4. Security testing
5. Performance optimization

---

## 19. SUMMARY

### Strengths
- Solid foundation with working CMS
- Comprehensive database covering all website content
- Existing AI service infrastructure (OpenAI-compatible)
- Well-structured codebase with clear separation
- Working file upload system
- JWT authentication in place

### Gaps to Address
- No caching layer
- No PDF content extraction
- No OCR capability
- No verification workflow
- No Gemini/Tavily integration
- No analytics/usage tracking
- No rate limiting
- No conversation history
- No source attribution

### Estimated Effort
- **Phase 1-2 (Foundation):** 2-3 days
- **Phase 3-5 (PDF System):** 4-5 days
- **Phase 6-8 (AI Integration):** 3-4 days
- **Phase 9-10 (Analytics):** 2-3 days
- **Phase 11-12 (Performance & Testing):** 3-4 days

**Total Estimated:** 14-19 days

---

**End of Audit Report**
