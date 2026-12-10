
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace SJMC.CMS.API.Models
{
    public class ChatRequest
    {
        [Required]
        [MaxLength(1000)]
        public string Message { get; set; } = string.Empty;
    }

    public class ChatResponse
    {
        public string Answer { get; set; } = string.Empty;

        public List<ChatHit> Results { get; set; } = new();
    }

    public class ChatHit
    {
        public string Category { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string Url { get; set; } = string.Empty;

        // Gallery photos or other related images
        public List<string> Images { get; set; } = new();
    }

    public class ScoredChatHit
    {
        public ChatHit Hit { get; set; } = new();

        public int Score { get; set; }
    }
}
