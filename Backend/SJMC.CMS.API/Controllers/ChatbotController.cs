
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SJMC.CMS.API.Data;
using SJMC.CMS.API.Helpers;
using SJMC.CMS.API.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace SJMC.CMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatbotController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public ChatbotController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpPost("ask")]
        public async Task<IActionResult> Ask([FromBody] ChatRequest request)
        {
            if (string.IsNullOrWhiteSpace(request?.Message))
            {
                return BadRequest(
                    ApiResponse<object>.Fail("Message is required."));
            }

            var message = request.Message.Trim();

            if (message.Length > 1000)
            {
                return BadRequest(
                    ApiResponse<object>.Fail(
                        "Message cannot exceed 1000 characters."));
            }

            try
            {
                var response =
                    await SearchWebsiteDatabaseAsync(message);

                return Ok(ApiResponse<ChatResponse>.Ok(
                    response,
                    $"Database search completed. Found {response.Results.Count} relevant item(s)."));
            }
            catch (Exception)
            {
                return StatusCode(500,
                    ApiResponse<object>.Fail(
                        "The SJMC website search is temporarily unavailable. Please try again."));
            }
        }

        private async Task<ChatResponse> SearchWebsiteDatabaseAsync(
            string message)
        {
            var normalizedQuery = Normalize(message);

            if (HasKeyword(normalizedQuery,
                "hi", "hello", "hey", "namaste",
                "नमस्ते", "हेलो"))
            {
                return new ChatResponse
                {
                    Answer = ContainsDevanagari(message)
                        ? "नमस्ते! मैं SJMC वेबसाइट सहायता चैटबॉट हूँ। आप SJMC के बारे में जानकारी पूछ सकते हैं।"
                        : "Hello! I am the SJMC website help assistant. Ask me about SJMC.",
                    Results = new List<ChatHit>()
                };
            }

            var terms = GetSearchTerms(normalizedQuery);
            var intent = DetectIntent(normalizedQuery);

            var matches = new List<ScoredChatHit>();
            var searchAll = !intent.HasAny;

            // ABOUT SECTION
            if (searchAll || intent.About)
            {
                var abouts = await _db.Abouts
                    .AsNoTracking()
                    .Where(x => x.IsActive)
                    .OrderBy(x => x.DisplayOrder)
                    .Take(30)
                    .ToListAsync();

                foreach (var item in abouts)
                {
                    AddCandidate(
                        matches,
                        normalizedQuery,
                        terms,
                        "About SJMC",
                        item.Title,
                        item.Description,
                        $"{item.Title} {item.Description}",
                        "/About",
                        intent.About ? 45 : 0
                    );
                }

                // CMS CONTENT PAGES
                var pages = await _db.ContentPages
                    .AsNoTracking()
                    .Where(x => x.IsActive)
                    .OrderBy(x => x.Title)
                    .Take(30)
                    .ToListAsync();

                foreach (var item in pages)
                {
                    AddCandidate(
                        matches,
                        normalizedQuery,
                        terms,
                        "Website Page",
                        item.Title,
                        !string.IsNullOrWhiteSpace(item.Excerpt)
                            ? item.Excerpt
                            : item.Body,
                        $"{item.Title} {item.Body}",
                        "/" + item.Slug,
                        intent.About ? 30 : 0
                    );
                }
            }

            var results = matches
                .OrderByDescending(x => x.Score)
                .Take(10)
                .Select(x => x.Hit)
                .ToList();

            string answer;

            if (results.Count > 0)
            {
                answer = ContainsDevanagari(message)
                    ? $"आपके प्रश्न से संबंधित SJMC वेबसाइट पर {results.Count} जानकारी मिली है। नीचे विवरण देखें।"
                    : $"I found {results.Count} relevant information item(s) on the SJMC website. Please see the results below.";
            }
            else
            {
                answer = ContainsDevanagari(message)
                    ? "क्षमा करें, आपकी खोज से संबंधित जानकारी वेबसाइट पर नहीं मिली। कृपया दूसरा प्रश्न पूछें।"
                    : "Sorry, I could not find relevant information on the SJMC website. Please try another question.";
            }

            return new ChatResponse
            {
                Answer = answer,
                Results = results
            };
        }

        // NORMALIZE SEARCH TEXT
        private static string Normalize(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return string.Empty;

            text = text.ToLowerInvariant();

            text = Regex.Replace(
                text,
                @"[^\p{L}\p{N}\s]",
                " "
            );

            return Regex.Replace(text, @"\s+", " ").Trim();
        }

        // KEYWORD MATCHING
        private static bool HasKeyword(
            string text,
            params string[] keywords)
        {
            return keywords.Any(keyword =>
                text.Contains(
                    keyword.ToLowerInvariant(),
                    StringComparison.OrdinalIgnoreCase
                ));
        }

        // HINDI LANGUAGE DETECTION
        private static bool ContainsDevanagari(string text)
        {
            return Regex.IsMatch(text, @"[\u0900-\u097F]");
        }

        // SEARCH TERMS
        private static List<string> GetSearchTerms(string query)
        {
            return query
                .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                .Where(x => x.Length >= 2)
                .Distinct()
                .ToList();
        }

        // INTENT DETECTION
        private static ChatIntent DetectIntent(string query)
        {
            bool about = HasKeyword(
                query,
                "about",
                "sjmc",
                "college",
                "institute",
                "संस्थान",
                "कॉलेज",
                "परिचय",
                "बारे"
            );

            return new ChatIntent
            {
                About = about,
                HasAny = about
            };
        }

        // ADD SEARCH RESULT
        private static void AddCandidate(
            List<ScoredChatHit> matches,
            string normalizedQuery,
            List<string> terms,
            string category,
            string title,
            string? description,
            string searchableText,
            string url,
            int baseScore)
        {
            var normalizedText = Normalize(searchableText);
            var score = baseScore;

            if (normalizedText.Contains(normalizedQuery))
            {
                score += 50;
            }

            foreach (var term in terms)
            {
                if (Normalize(title).Contains(term))
                {
                    score += 10;
                }
                else if (normalizedText.Contains(term))
                {
                    score += 5;
                }
            }

            if (score <= 0)
                return;

            matches.Add(new ScoredChatHit
            {
                Score = score,
                Hit = new ChatHit
                {
                    Category = category,
                    Title = title,
                    Description = description,
                    Url = url
                }
            });
        }

        // SEARCH INTENT MODEL
        private class ChatIntent
        {
            public bool About { get; set; }
            public bool HasAny { get; set; }
        }
    }
}
