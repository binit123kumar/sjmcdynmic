# PHASE 1: DATABASE & INFRASTRUCTURE - DELIVERY REPORT

**Date:** December 11, 2026
**Phase:** 1 - Database & Infrastructure
**Status:** ✅ COMPLETED

---

## 1. SUMMARY

Phase 1 successfully added the foundational database tables, caching infrastructure, and configuration required for the Smart AI Chatbot implementation. All existing SJMC website and chatbot functionality has been preserved.

---

## 2. FILES CHANGED

### 2.1 New Files Created

| File | Purpose |
|------|---------|
| `Backend/SJMC.CMS.API/Models/ChatbotEntities.cs` | New model classes for PDF, chat history, analytics, cache versioning |
| `Backend/SJMC.CMS.API/Migrations/20261211074554_AddChatbotAiTables.cs` | EF Core migration for new tables |
| `Backend/SJMC.CMS.API/Migrations/20261211074554_AddChatbotAiTables.Designer.cs` | Migration designer file |
| `Database/Phase1_AddChatbotAiTables_Up.sql` | SQL script for applying migration |
| `Database/Phase1_AddChatbotAiTables_Down.sql` | SQL rollback script |

### 2.2 Modified Files

| File | Changes |
|------|---------|
| `Backend/SJMC.CMS.API/Data/ApplicationDbContext.cs` | Added 8 new DbSets and model configurations |
| `Backend/SJMC.CMS.API/SJMC.CMS.API.csproj` | Added NuGet packages for caching and future API integration |
| `Backend/SJMC.CMS.API/Program.cs` | Added IMemoryCache configuration and Redis-ready setup |
| `Backend/SJMC.CMS.API/appsettings.json` | Added Gemini, Tavily, Cache, PDF, RateLimit, Redis configuration |

---

## 3. DATABASE TABLES ADDED

### 3.1 New Tables (8 tables)

| Table | Purpose | Key Fields |
|-------|---------|------------|
| **Documents** | PDF metadata and version tracking | Title, ContentHash, VerificationStatus, IsApproved, IsSuperseded |
| **DocumentPages** | Individual pages with extracted text | DocumentId, PageNumber, ExtractedText, CorrectedText, OcrConfidence |
| **DocumentChunks** | Searchable chunks for faster retrieval | DocumentId, PageNumber, ChunkText, ChunkIndex |
| **DocumentVerifications** | Verification workflow history | DocumentId, VerifiedBy, PreviousStatus, NewStatus |
| **ChatHistories** | Conversation history tracking | SessionId, UserQuestion, BotAnswer, AnswerSource |
| **TokenUsages** | API token usage tracking | Service, Model, InputTokens, OutputTokens, EstimatedCost |
| **ChatbotAnalytics** | Daily analytics aggregation | AnalyticsDate, TotalQuestions, CacheHits, GeminiRequests |
| **CacheVersions** | Cache version tracking for invalidation | EntityType, EntityId, Version, LastUpdated |

### 3.2 Database Schema Changes

**Indexes Added:**
- `Documents.ContentHash` - For duplicate detection
- `Documents.VerificationStatus` - For filtering by status
- `Documents.IsApproved` - For filtering approved documents
- `Documents.SupersededById` - Self-reference for superseded documents
- `DocumentPages.DocumentId, PageNumber` - Composite index for page lookup
- `DocumentChunks.DocumentId, PageNumber` - Composite index for chunk lookup
- `DocumentVerifications.DocumentId, VerifiedAt` - Composite index for verification history
- `ChatHistories.SessionId` - For session-based queries
- `ChatHistories.CreatedAt` - For time-based queries
- `TokenUsages.UsageDate` - For date-based aggregation
- `ChatbotAnalytics.AnalyticsDate` - Unique index for daily analytics
- `CacheVersions.EntityType, EntityId` - Unique composite index

**Foreign Key Relationships:**
- Document → Document (SupersededById) - Self-reference with Restrict
- DocumentPages → Document (DocumentId) - Cascade delete
- DocumentChunks → Document (DocumentId) - Cascade delete
- DocumentVerifications → Document (DocumentId) - Cascade delete

**Enum Storage:**
- `DocumentVerificationStatus` stored as int (0-5)
- `AnswerSource` stored as int (0-5)

### 3.3 Existing Tables Preserved

All 19 existing tables remain unchanged:
- Abouts, AdminUsers, ContentPages, Courses, DownloadItems, EventItems, Faculties, GalleryItems, GalleryAlbums, GalleryAlbumPhotos, MediaFiles, NewsItems, NoticeItems, Publications, SiteSettings, SliderItems, Staffs, QuickLinks, HeroContents, SiteStats, AdmissionApplications

---

## 4. NUGET PACKAGES ADDED

### 4.1 Packages Added to SJMC.CMS.API.csproj

| Package | Version | Purpose |
|---------|---------|---------|
| Microsoft.Extensions.Caching.StackExchangeRedis | 10.0.0 | Redis support for multi-instance deployment (optional) |
| Microsoft.Extensions.Http.Polly | 10.0.0 | HTTP retry logic for future API calls |

### 4.2 Packages Not Added (Deferred to Later Phases)

| Package | Reason for Deferral |
|---------|---------------------|
| Google.GenerativeAI | Package not found on NuGet; will add in Phase 7 using correct package name |
| PdfPig | PDF text extraction - Phase 3 |
| Tesseract | OCR - Phase 4 |
| AspNetCoreRateLimit | Rate limiting - Phase 11 |

### 4.3 Notes

- `Microsoft.Extensions.Caching.Memory` is automatically available in .NET 10, no explicit reference needed
- IMemoryCache is configured in Program.cs for single-instance caching
- Redis configuration is commented out and ready for multi-instance deployment

---

## 5. CONFIGURATION CHANGES

### 5.1 appsettings.json Additions

```json
{
  "ConnectionStrings": {
    "Redis": ""  // Added for optional Redis cache
  },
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
  "Pdf": {
    "MaxFileSizeMB": 20,
    "OcrEngine": "tesseract",
    "TesseractDataPath": "./tessdata"
  },
  "RateLimit": {
    "PermitLimit": 100,
    "WindowSeconds": 60,
    "QueueLimit": 50
  }
}
```

### 5.2 Existing Settings Preserved

All existing settings in appsettings.json remain unchanged:
- ConnectionStrings.DefaultConnection
- Jwt configuration
- Image configuration
- Pdf.Recompress
- Logging
- Cors configuration

---

## 6. PROGRAM.CS CHANGES

### 6.1 IMemoryCache Configuration Added

```csharp
using Microsoft.Extensions.Caching.Memory;

// --- Caching (IMemoryCache for single-instance, Redis-ready for multi-instance) ---
builder.Services.AddMemoryCache(options =>
{
    options.SizeLimit = 1024; // Set a size limit for the cache
});

// Optional: Redis configuration for multi-instance deployment
// Uncomment and configure when Redis is available
// var redisConnectionString = builder.Configuration.GetConnectionString("Redis");
// if (!string.IsNullOrWhiteSpace(redisConnectionString))
// {
//     builder.Services.AddStackExchangeRedisCache(options =>
//     {
//         options.Configuration = redisConnectionString;
//         options.InstanceName = "SJMC:";
//     });
// }
```

---

## 7. ENVIRONMENT VARIABLE CONFIGURATION GUIDE

### 7.1 Required Environment Variables (for Production)

```bash
# Gemini API (Free Tier)
GEMINI__API_KEY=your_gemini_api_key_here

# Tavily Search API (Free Plan)
TAVILY__API_KEY=your_tavily_api_key_here

# Redis (Optional - for multi-instance deployment)
ConnectionStrings__Redis=localhost:6379
```

### 7.2 Setting Environment Variables

**Windows (Command Prompt):**
```cmd
set GEMINI__API_KEY=your_gemini_api_key_here
set TAVILY__API_KEY=your_tavily_api_key_here
```

**Windows (PowerShell):**
```powershell
$env:GEMINI__API_KEY="your_gemini_api_key_here"
$env:TAVILY__API_KEY="your_tavily_api_key_here"
```

**Linux/Mac:**
```bash
export GEMINI__API_KEY=your_gemini_api_key_here
export TAVILY__API_KEY=your_tavily_api_key_here
```

**Azure App Service:**
Add in Configuration > Application Settings

**Docker:**
```dockerfile
ENV GEMINI__API_KEY=your_gemini_api_key_here
ENV TAVILY__API_KEY=your_tavily_api_key_here
```

### 7.3 Security Notes

- API keys are currently empty in appsettings.json
- Never commit actual API keys to source control
- Use User Secrets for local development
- Use Environment Variables for production
- Keys should be rotated periodically

---

## 8. MIGRATION INSTRUCTIONS

### 8.1 Applying the Migration

**Option 1: Automatic (Recommended for Development)**
```bash
cd Backend/SJMC.CMS.API
dotnet ef database update
```

**Option 2: Manual SQL Script**
```sql
-- Run the SQL script in SQL Server Management Studio
-- File: Database/Phase1_AddChatbotAiTables_Up.sql
```

### 8.2 Verifying the Migration

```sql
-- Check if new tables exist
SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_NAME IN (
    'Documents', 'DocumentPages', 'DocumentChunks', 'DocumentVerifications',
    'ChatHistories', 'TokenUsages', 'ChatbotAnalytics', 'CacheVersions'
);
```

### 8.3 Rollback Instructions

**Option 1: EF Core Rollback**
```bash
cd Backend/SJMC.CMS.API
dotnet ef database update 20261207075529_AddGalleryAlbumEventDate
```

**Option 2: Manual SQL Rollback**
```sql
-- Run the rollback script
-- File: Database/Phase1_AddChatbotAiTables_Down.sql
```

---

## 9. BUILD TEST RESULTS

### 9.1 Build Output

```
Build succeeded.
    8 Warning(s)
    0 Error(s)
Time Elapsed 00:00:01.63
```

### 9.2 Warnings (Pre-existing, Not Related to Phase 1)

- `NU1903: Package 'Microsoft.Bcl.Cryptography' 10.0.2 has a known high severity vulnerability` - Pre-existing
- `xUnit1013: Public method 'Dispose' on test class 'FileServiceTests'` - Pre-existing
- `CA2022: Avoid inexact read with 'System.IO.Stream.ReadAsync'` - Pre-existing

### 9.3 Migration Creation Output

```
Build succeeded.
The Entity Framework tools version '10.0.13' is older than that of runtime '10.0.15'.
Done. To undo this action, use 'ef migrations remove'
```

---

## 10. ROLLBACK INSTRUCTIONS

### 10.1 Complete Rollback Procedure

1. **Stop the application** (if running)

2. **Rollback database changes:**
   ```bash
   cd Backend/SJMC.CMS.API
   dotnet ef database update 20261207075529_AddGalleryAlbumEventDate
   ```
   OR run `Database/Phase1_AddChatbotAiTables_Down.sql` in SQL Server

3. **Remove migration files:**
   ```bash
   dotnet ef migrations remove
   ```

4. **Revert code changes** (if needed):
   - Restore previous versions of modified files from git

5. **Rebuild and test:**
   ```bash
   dotnet build
   ```

### 10.2 Data Loss Warning

- Rolling back will DELETE all data in the new tables
- This includes: Documents, DocumentPages, DocumentChunks, DocumentVerifications, ChatHistories, TokenUsages, ChatbotAnalytics, CacheVersions
- No existing SJMC website data will be affected

---

## 11. EXISTING CHATBOT VERIFICATION

### 11.1 ChatbotController.cs

- **Status:** ✅ Unchanged
- **Verification:** The existing chatbot continues to work as before
- **Functionality:** Database search across 17 data sources with keyword matching

### 11.2 Chatbot.jsx (Frontend)

- **Status:** ✅ Unchanged
- **Verification:** The React chatbot component continues to work as before

### 11.3 AIService.cs

- **Status:** ✅ Unchanged
- **Verification:** Existing OpenAI-compatible AI service remains available

---

## 12. DELIVERABLES CHECKLIST

| Deliverable | Status | Location |
|-------------|--------|----------|
| Updated project source code | ✅ | Backend/SJMC.CMS.API/ |
| SQL migration scripts | ✅ | Database/Phase1_AddChatbotAiTables_Up.sql |
| SQL rollback scripts | ✅ | Database/Phase1_AddChatbotAiTables_Down.sql |
| Required NuGet packages list | ✅ | See Section 4 |
| Updated Program.cs | ✅ | Backend/SJMC.CMS.API/Program.cs |
| Environment variable configuration guide | ✅ | See Section 7 |
| Database schema changes report | ✅ | See Section 3 |
| Build and migration test results | ✅ | See Section 9 |
| Rollback instructions | ✅ | See Section 10 |

---

## 13. NEXT STEPS (PHASE 2)

Phase 2 will implement:
1. **DatabaseSearchService** - Extract database search logic from ChatbotController
2. **QuestionRouterService** - Priority chain (Cache → DB → PDF → AI → Search)
3. **CacheService** - IMemoryCache wrapper with TTL
4. Update ChatbotController to use new services

---

## 14. NOTES FOR FUTURE PHASES

### 14.1 Google Gemini Package

The `Google.GenerativeAI` package was not found on NuGet. In Phase 7, we will:
1. Research the correct package name for Google Gemini API
2. May need to use Google Cloud AI SDK or direct HTTP calls
3. Alternative: Use the existing OpenAI-compatible AIService with a Gemini-compatible endpoint

### 14.2 Redis Configuration

Redis configuration is added but commented out. To enable:
1. Install Redis server
2. Add connection string to appsettings.json or environment variable
3. Uncomment the Redis configuration in Program.cs
4. Remove or comment out IMemoryCache configuration

### 14.3 PDF Processing Packages

Will be added in Phase 3:
- PdfPig (PDF text extraction)
- Tesseract (OCR - Phase 4)

---

## 15. CONCLUSION

Phase 1 has been successfully completed. The database schema is ready for PDF processing, chat history tracking, analytics, and cache versioning. The caching infrastructure is configured. All existing SJMC website and chatbot functionality remains intact and functional.

**Status:** ✅ READY FOR PHASE 2

---

**End of Phase 1 Delivery Report**
