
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
                var response = await SearchWebsiteDatabaseAsync(message);

                return Ok(ApiResponse<ChatResponse>.Ok(
                    response,
                    $"Database search completed. Found {response.Results.Count} item(s)."));
            }
            catch (Exception)
            {
                return StatusCode(500,
                    ApiResponse<object>.Fail(
                        "The SJMC website search is temporarily unavailable."));
            }
        }

        private async Task<ChatResponse> SearchWebsiteDatabaseAsync(
            string message)
        {
            var query = Normalize(message);

            if (HasKeyword(query,
                "hi", "hello", "hey", "namaste",
                "नमस्ते", "हेलो"))
            {
                return new ChatResponse
                {
                    Answer = ContainsHindi(message)
                        ? "नमस्ते! मैं SJMC Website Assistant हूँ। आप पूरी वेबसाइट के बारे में सवाल पूछ सकते हैं।"
                        : "Hello! I am the SJMC Website Assistant. Ask me anything about the website.",
                    Results = new List<ChatHit>()
                };
            }

            var terms = GetSearchTerms(query);
            var matches = new List<ScoredChatHit>();

            bool aboutIntent = HasKeyword(query,
                "about", "mission", "vision", "role",
                "परिचय", "मिशन", "विजन", "उद्देश्य");

            bool galleryIntent = HasKeyword(query,
                "gallery", "photo", "photos", "album",
                "image", "गैलरी", "फोटो", "तस्वीर", "चित्र");

            bool newsIntent = HasKeyword(query,
                "news", "update", "समाचार", "खबर");

            bool eventIntent = HasKeyword(query,
                "event", "calendar", "कार्यक्रम", "आयोजन");

            bool courseIntent = HasKeyword(query,
                "course", "admission", "eligibility",
                "कोर्स", "प्रवेश", "पाठ्यक्रम");

            bool facultyIntent = HasKeyword(query,
                "faculty", "teacher", "professor",
                "शिक्षक", "फैकल्टी");

            bool staffIntent = HasKeyword(query,
                "staff", "कर्मचारी");

            bool noticeIntent = HasKeyword(query,
                "notice", "notification", "सूचना", "नोटिस");

            bool publicationIntent = HasKeyword(query,
                "publication", "research", "प्रकाशन", "शोध");

            bool downloadIntent = HasKeyword(query,
                "download", "document", "pdf", "डाउनलोड", "दस्तावेज");

            bool searchAll = !(
                aboutIntent || galleryIntent || newsIntent ||
                eventIntent || courseIntent || facultyIntent ||
                staffIntent || noticeIntent || publicationIntent ||
                downloadIntent);

            // 1. ABOUT, MISSION, VISION AND ROLE
            var abouts = await _db.Abouts
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(100)
                .ToListAsync();

            foreach (var item in abouts)
            {
                int boost = aboutIntent || searchAll ? 20 : 0;

                AddCandidate(
                    matches, query, terms,
                    "About / Mission / Vision",
                    item.Title,
                    item.Description,
                    $"{item.Title} {item.Description}",
                    "/About",
                    boost,
                    item.ImagePath
                );
            }

            // 2. ALL CMS CONTENT PAGES
            var pages = await _db.ContentPages
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.Title)
                .Take(200)
                .ToListAsync();

            foreach (var item in pages)
            {
                int boost = aboutIntent || searchAll ? 15 : 0;

                AddCandidate(
                    matches, query, terms,
                    "Website Page",
                    item.Title,
                    item.Body,
                    $"{item.Title} {item.Category} {item.Excerpt} {item.Body}",
                    "/" + item.Slug,
                    boost,
                    item.CoverImagePath
                );
            }

            // 3. GALLERY ALBUMS WITH ALL PHOTOS
            var albums = await _db.GalleryAlbums
                .AsNoTracking()
                .Include(x => x.Photos)
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(100)
                .ToListAsync();

            foreach (var item in albums)
            {
                var images = item.Photos
                    .Where(p => p.IsActive &&
                                !string.IsNullOrWhiteSpace(p.ImagePath))
                    .OrderBy(p => p.DisplayOrder)
                    .Select(p => p.ImagePath)
                    .ToList();

                if (!string.IsNullOrWhiteSpace(item.CoverImagePath))
                    images.Insert(0, item.CoverImagePath);

                AddCandidate(
                    matches, query, terms,
                    "Gallery Album",
                    item.Title,
                    $"{item.Description}\nCategory: {item.Category}\nEvent Date: {item.EventDate?.ToString("dd MMM yyyy")}\nTotal Photos: {images.Count}",
                    $"{item.Title} {item.Category} {item.Description}",
                    "/",
                    galleryIntent ? 35 : 0,
                    null,
                    images.Distinct().ToList()
                );
            }

            // 4. INDIVIDUAL GALLERY PHOTOS
            var galleryItems = await _db.GalleryItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(200)
                .ToListAsync();

            foreach (var item in galleryItems)
            {
                AddCandidate(
                    matches, query, terms,
                    "Gallery Photo",
                    item.Title,
                    $"{item.Description}\nCategory: {item.Category}\nAlt Text: {item.AltText}",
                    $"{item.Title} {item.Category} {item.Description} {item.AltText}",
                    "/",
                    galleryIntent ? 30 : 0,
                    item.ImagePath
                );
            }

            // 5. FACULTY
            var faculties = await _db.Faculties
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(200)
                .ToListAsync();

            foreach (var item in faculties)
            {
                AddCandidate(
                    matches, query, terms,
                    "Faculty",
                    item.Name,
                    $"Designation: {item.Designation}\nQualification: {item.Qualification}\nEmail: {item.Email}\nBio: {item.Bio}",
                    $"{item.Name} {item.Designation} {item.Qualification} {item.Bio}",
                    "/Faculty",
                    facultyIntent ? 35 : 0,
                    item.PhotoPath
                );
            }

            // 6. STAFF
            var staffs = await _db.Staffs
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(200)
                .ToListAsync();

            foreach (var item in staffs)
            {
                AddCandidate(
                    matches, query, terms,
                    "Staff",
                    item.Name,
                    $"Designation: {item.Designation}\nEmail: {item.Email}",
                    $"{item.Name} {item.Designation} {item.Email}",
                    "/",
                    staffIntent ? 35 : 0,
                    item.PhotoPath
                );
            }

            // 7. NEWS
            var news = await _db.NewsItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderByDescending(x => x.PublishDate)
                .Take(200)
                .ToListAsync();

            foreach (var item in news)
            {
                AddCandidate(
                    matches, query, terms,
                    "News & Updates",
                    item.Title,
                    $"{item.Description}\nPublished: {item.PublishDate:dd MMM yyyy}",
                    $"{item.Title} {item.Description}",
                    "/",
                    newsIntent ? 35 : 0,
                    item.ImagePath
                );
            }

            // 8. EVENTS
            var events = await _db.EventItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.EventDate)
                .Take(200)
                .ToListAsync();

            foreach (var item in events)
            {
                AddCandidate(
                    matches, query, terms,
                    "Events & Calendar",
                    item.Title,
                    $"{item.Description}\nEvent Date: {item.EventDate:dd MMM yyyy}\nVenue: {item.Venue}",
                    $"{item.Title} {item.Description} {item.Venue}",
                    "/",
                    eventIntent ? 35 : 0,
                    item.ImagePath
                );
            }

            // 9. COURSES AND ADMISSIONS
            var courses = await _db.Courses
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(100)
                .ToListAsync();

            foreach (var item in courses)
            {
                AddCandidate(
                    matches, query, terms,
                    "Courses & Admissions",
                    item.Name,
                    $"{item.Description}\nDuration: {item.Duration}\nEligibility: {item.Eligibility}",
                    $"{item.Name} {item.Description} {item.Duration} {item.Eligibility}",
                    "/",
                    courseIntent ? 35 : 0,
                    item.ImagePath
                );
            }

            // 10. NOTICES
            var notices = await _db.NoticeItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderByDescending(x => x.NoticeDate)
                .Take(200)
                .ToListAsync();

            foreach (var item in notices)
            {
                AddCandidate(
                    matches, query, terms,
                    "Notices",
                    item.Title,
                    $"{item.Description}\nNotice Date: {item.NoticeDate:dd MMM yyyy}",
                    $"{item.Title} {item.Description}",
                    item.FilePath ?? "",
                    noticeIntent ? 35 : 0
                );
            }

            // 11. PUBLICATIONS
            var publications = await _db.Publications
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(200)
                .ToListAsync();

            foreach (var item in publications)
            {
                AddCandidate(
                    matches, query, terms,
                    "Publications",
                    item.Title,
                    $"Author: {item.Author}\nYear: {item.PublishYear}\nDescription: {item.Description}",
                    $"{item.Title} {item.Author} {item.Description} {item.PublishYear}",
                    item.FilePath ?? "",
                    publicationIntent ? 35 : 0
                );
            }

            // 12. DOWNLOADS
            var downloads = await _db.DownloadItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(200)
                .ToListAsync();

            foreach (var item in downloads)
            {
                AddCandidate(
                    matches, query, terms,
                    "Downloads",
                    item.Title,
                    $"Category: {item.Category}",
                    $"{item.Title} {item.Category}",
                    item.FilePath,
                    downloadIntent ? 35 : 0
                );
            }

            // 13. QUICK LINKS
            var quickLinks = await _db.QuickLinks
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(100)
                .ToListAsync();

            foreach (var item in quickLinks)
            {
                AddCandidate(
                    matches, query, terms,
                    "Website Quick Link",
                    item.Title,
                    item.Description,
                    $"{item.Title} {item.Description}",
                    item.LinkUrl,
                    searchAll ? 5 : 0
                );
            }

            // 14. MEDIA LIBRARY
            var mediaFiles = await _db.MediaFiles
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderByDescending(x => x.UploadedDate)
                .Take(200)
                .ToListAsync();

            foreach (var item in mediaFiles)
            {
                AddCandidate(
                    matches, query, terms,
                    "Media Library",
                    item.Title,
                    $"{item.Description}\nCategory: {item.Category}\nFile Type: {item.FileType}",
                    $"{item.Title} {item.Description} {item.Category} {item.FileName}",
                    item.FilePath,
                    downloadIntent || galleryIntent ? 10 : 0,
                    item.FileType.StartsWith("image",
                        StringComparison.OrdinalIgnoreCase)
                        ? item.FilePath : null
                );
            }

            // 15. SITE SETTINGS
            var settings = await _db.SiteSettings
                .AsNoTracking()
                .FirstOrDefaultAsync();

            if (settings != null)
            {
                AddCandidate(
                    matches, query, terms,
                    "General Website Information",
                    settings.SiteName,
                    $"Address: {settings.Address}\nPhone: {settings.Phone}\nEmail: {settings.Email}",
                    $"{settings.SiteName} {settings.Address} {settings.Phone} {settings.Email}",
                    "/",
                    searchAll ? 10 : 0,
                    settings.LogoPath
                );
            }

            // 16. HERO CONTENT
            var heroes = await _db.HeroContents
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(20)
                .ToListAsync();

            foreach (var item in heroes)
            {
                AddCandidate(
                    matches, query, terms,
                    "Homepage Information",
                    item.Tagline,
                    $"Pillars: {item.Pillars}",
                    $"{item.Tagline} {item.Pillars}",
                    "/",
                    searchAll ? 5 : 0,
                    item.CampusImagePath
                );
            }

            // 17. WEBSITE STATISTICS
            var stats = await _db.SiteStats
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.DisplayOrder)
                .Take(100)
                .ToListAsync();

            foreach (var item in stats)
            {
                AddCandidate(
                    matches, query, terms,
                    "Website Statistics",
                    item.Label,
                    $"Value: {item.Value}",
                    $"{item.Label} {item.Value}",
                    "/",
                    searchAll ? 5 : 0
                );
            }

            var results = matches
                .OrderByDescending(x => x.Score)
                .ThenBy(x => x.Hit.Title)
                .Take(15)
                .Select(x => x.Hit)
                .ToList();

            string answer;

            if (results.Count > 0)
            {
                answer = ContainsHindi(message)
                    ? $"आपके सवाल से संबंधित SJMC वेबसाइट पर {results.Count} जानकारी मिली है। नीचे पूरी उपलब्ध जानकारी देखें। किसी विषय पर अधिक जानकारी के लिए उसका नाम पूछें।"
                    : $"I found {results.Count} relevant information item(s) on the SJMC website. See the available details below. Ask about any title for more information.";
            }
            else
            {
                answer = ContainsHindi(message)
                    ? "क्षमा करें, इस सवाल से संबंधित जानकारी उपलब्ध Database में नहीं मिली। कृपया दूसरा सवाल पूछें।"
                    : "Sorry, I could not find relevant information in the available website database. Please try another question.";
            }

            return new ChatResponse
            {
                Answer = answer,
                Results = results
            };
        }

        private static void AddCandidate(
            List<ScoredChatHit> matches,
            string query,
            List<string> terms,
            string category,
            string title,
            string? description,
            string searchableText,
            string url,
            int boost = 0,
            string? image = null,
            List<string>? images = null)
        {
            var normalizedText = Normalize(searchableText);
            var normalizedTitle = Normalize(title);

            int score = boost;

            if (!string.IsNullOrWhiteSpace(query) &&
                normalizedText.Contains(query))
            {
                score += 50;
            }

            foreach (var term in terms)
            {
                if (normalizedTitle.Contains(term))
                    score += 15;
                else if (normalizedText.Contains(term))
                    score += 5;
            }

            if (score <= 0)
                return;

            var finalImages = images ?? new List<string>();

            if (!string.IsNullOrWhiteSpace(image))
                finalImages.Insert(0, image);

            matches.Add(new ScoredChatHit
            {
                Score = score,
                Hit = new ChatHit
                {
                    Category = category,
                    Title = title,
                    Description = ToPlainText(description),
                    Url = url,
                    Images = finalImages
                        .Where(x => !string.IsNullOrWhiteSpace(x))
                        .Distinct()
                        .ToList()
                }
            });
        }
private static string ToPlainText(string? html)
{
    if (string.IsNullOrWhiteSpace(html))
        return string.Empty;

    // HTML line breaks and paragraph endings
    string text = Regex.Replace(
        html,
        @"<\s*br\s*/?\s*>",
        "\n",
        RegexOptions.IgnoreCase);

    text = Regex.Replace(
        text,
        @"</\s*(p|div|li|h[1-6])\s*>",
        "\n",
        RegexOptions.IgnoreCase);

    // Remove remaining HTML tags
    text = Regex.Replace(text, @"<[^>]+>", " ");

    // Convert HTML entities into normal characters
    text = System.Net.WebUtility.HtmlDecode(text);

    // Clean extra spaces and blank lines
    text = Regex.Replace(text, @"[ \t]+", " ");
    text = Regex.Replace(text, @" *\n *", "\n");
    text = Regex.Replace(text, @"\n{3,}", "\n\n");

    return text.Trim();
}
        private static string Normalize(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return string.Empty;

            text = text.ToLowerInvariant();

            text = Regex.Replace(
                text,
                @"[^\p{L}\p{N}\s]",
                " ");

            return Regex.Replace(text, @"\s+", " ").Trim();
        }

        private static bool HasKeyword(
            string text,
            params string[] keywords)
        {
            return keywords.Any(keyword =>
                text.Contains(
                    keyword.ToLowerInvariant(),
                    StringComparison.OrdinalIgnoreCase));
        }

        private static bool ContainsHindi(string text)
        {
            return Regex.IsMatch(text, @"[\u0900-\u097F]");
        }

        private static List<string> GetSearchTerms(string query)
        {
            string[] stopWords =
            {
                "the", "is", "are", "what", "where",
                "tell", "me", "about", "please", "show",
                "give", "details", "information",
                "hai", "ka", "ki", "ke", "kya",
                "batao", "bataye", "dikhao",
                "mujhe", "aur", "mein", "se"
            };

            return query
                .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                .Where(x => x.Length >= 2)
                .Where(x => !stopWords.Contains(x))
                .Distinct()
                .ToList();
        }
    }
}
