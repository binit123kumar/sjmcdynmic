using System.ComponentModel.DataAnnotations;

namespace SJMC.CMS.API.Models
{
    // Document verification status enum
    public enum DocumentVerificationStatus
    {
        Uploaded = 0,
        Processing = 1,
        PendingVerification = 2,
        Approved = 3,
        Rejected = 4,
        Superseded = 5
    }

    // Answer source enum for chat history
    public enum AnswerSource
    {
        Cache = 0,
        Database = 1,
        Pdf = 2,
        Gemini = 3,
        Tavily = 4,
        Fallback = 5
    }

    // Document metadata and version tracking
    public class Document : BaseEntity
    {
        [Required, MaxLength(300)]
        public string Title { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string OriginalFileName { get; set; } = string.Empty;

        [Required, MaxLength(255)]
        public string StoredFileName { get; set; } = string.Empty;

        [Required]
        public string FilePath { get; set; } = string.Empty;

        [Required, MaxLength(64)]
        public string ContentHash { get; set; } = string.Empty;  // SHA256 hash

        public int TotalPages { get; set; }

        public long FileSize { get; set; }

        public DateTime? ApprovedAt { get; set; }

        [MaxLength(100)]
        public string? ApprovedBy { get; set; }

        public bool IsApproved { get; set; }

        public bool IsSuperseded { get; set; }

        public int? SupersededById { get; set; }

        public DocumentVerificationStatus VerificationStatus { get; set; } = DocumentVerificationStatus.Uploaded;

        [MaxLength(500)]
        public string? RejectionReason { get; set; }

        public Document? SupersededBy { get; set; }

        public ICollection<DocumentPage> Pages { get; set; } = new List<DocumentPage>();
        public ICollection<DocumentChunk> Chunks { get; set; } = new List<DocumentChunk>();
        public ICollection<DocumentVerification> Verifications { get; set; } = new List<DocumentVerification>();
    }

    // Individual pages with extracted text
    public class DocumentPage : BaseEntity
    {
        public int DocumentId { get; set; }

        public int PageNumber { get; set; }

        public string ExtractedText { get; set; } = string.Empty;

        public string? CorrectedText { get; set; }  // Admin-corrected

        public bool IsScanned { get; set; }

        public float? OcrConfidence { get; set; }

        public DateTime? VerifiedAt { get; set; }

        public Document Document { get; set; } = null!;
    }

    // Searchable chunks for faster retrieval
    public class DocumentChunk : BaseEntity
    {
        public int DocumentId { get; set; }

        public int PageNumber { get; set; }

        public string ChunkText { get; set; } = string.Empty;

        public int ChunkIndex { get; set; }

        public int StartPosition { get; set; }

        public int EndPosition { get; set; }

        public Document Document { get; set; } = null!;
    }

    // Verification workflow
    public class DocumentVerification : BaseEntity
    {
        public int DocumentId { get; set; }

        [Required, MaxLength(100)]
        public string VerifiedBy { get; set; } = string.Empty;

        public DocumentVerificationStatus PreviousStatus { get; set; }

        public DocumentVerificationStatus NewStatus { get; set; }

        [MaxLength(1000)]
        public string? Remarks { get; set; }

        public DateTime VerifiedAt { get; set; }

        public Document Document { get; set; } = null!;
    }

    // Conversation history
    public class ChatHistory : BaseEntity
    {
        [Required, MaxLength(100)]
        public string SessionId { get; set; } = string.Empty;

        [Required, MaxLength(1000)]
        public string UserQuestion { get; set; } = string.Empty;

        [Required]
        public string BotAnswer { get; set; } = string.Empty;

        public AnswerSource AnswerSource { get; set; }

        public string? SourceDetails { get; set; }  // JSON

        public int? ResponseTimeMs { get; set; }

        [MaxLength(45)]
        public string? UserIp { get; set; }

        [MaxLength(500)]
        public string? UserAgent { get; set; }
    }

    // Token usage tracking
    public class TokenUsage : BaseEntity
    {
        [Required, MaxLength(50)]
        public string Service { get; set; } = string.Empty;  // Gemini, Tavily

        [MaxLength(100)]
        public string? Model { get; set; }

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

    // Cache version for invalidation
    public class CacheVersion : BaseEntity
    {
        [Required, MaxLength(100)]
        public string EntityType { get; set; } = string.Empty;  // Course, Notice, etc.

        public int EntityId { get; set; }

        [Required, MaxLength(64)]
        public string Version { get; set; } = string.Empty;  // Hash or timestamp

        public DateTime LastUpdated { get; set; }
    }
}
