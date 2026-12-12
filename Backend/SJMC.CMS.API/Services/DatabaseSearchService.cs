using Microsoft.EntityFrameworkCore;
using SJMC.CMS.API.Data;
using SJMC.CMS.API.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace SJMC.CMS.API.Services
{
    public interface IDatabaseSearchService
    {
        Task<ChatResponse> SearchAsync(string message, QuestionRoute route);
    }

    public sealed class DatabaseSearchService : IDatabaseSearchService
    {
        private readonly ApplicationDbContext _db;

        public DatabaseSearchService(ApplicationDbContext db)
        {
            _db = db;
        }

        public async Task<ChatResponse> SearchAsync(string message, QuestionRoute route)
        {
            if (route.IsGreeting)
            {
                return new ChatResponse
                {
                    Answer = route.IsHindi
                        ? "नमस्ते! मैं SJMC Website Assistant हूँ। आप पूरी वेबसाइट के बारे में सवाल पूछ सकते हैं।"
                        : "Hello! I am the SJMC Website Assistant. Ask me anything about the website.",
                    Results = new List<ChatHit>()
                };
            }

            var query = route.NormalizedQuery;
            var terms = route.SearchTerms;
            var matches = new List<ScoredChatHit>();

            bool aboutIntent = route.AboutIntent;
            bool galleryIntent = route.GalleryIntent;
            bool newsIntent = route.NewsIntent;
            bool eventIntent = route.EventIntent;
            bool courseIntent = route.CourseIntent;
            bool facultyIntent = route.FacultyIntent;
            bool staffIntent = route.StaffIntent;
            bool noticeIntent = route.NoticeIntent;
            bool publicationIntent = route.PublicationIntent;
            bool downloadIntent = route.DownloadIntent;
            bool categoryOnlyQuery = route.CategoryOnlyQuery;
            bool searchAll = route.SearchAll;

                        // 1. ABOUT, MISSION, VISION AND ROLE
                        var abouts = await _db.Abouts
                            .AsNoTracking()
                            .Where(x => x.IsActive)
                            .OrderBy(x => x.DisplayOrder)
                            .Take(100)
                            .ToListAsync();

                        foreach (var item in abouts)
                        {
                            string displayTitle = item.Title.Equals(
                                "Mision", StringComparison.OrdinalIgnoreCase)
                                ? "Mission"
                                : item.Title;

                            int boost = searchAll ? 10 :
                                (categoryOnlyQuery && aboutIntent ? 30 : 0);

                            AddCandidate(
                                matches, query, terms,
                                "About / Mission / Vision",
                                displayTitle,
                                item.Description,
                                $"{displayTitle} {item.Title} {item.Description}",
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
                            int boost = searchAll ? 5 : 0;

                            AddCandidate(
                                matches, query, terms,
                                "Website Page",
                                item.Title,
                                item.Body,
                                $"{item.Title} {item.Category} {item.Excerpt} {item.Body}",
                                item.Slug.StartsWith("/") ? item.Slug : "/" + item.Slug,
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
                                "/Some_moments",
                                searchAll ? 5 : (categoryOnlyQuery && galleryIntent ? 35 : 0),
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
                                "/Some_moments",
                                searchAll ? 5 : (categoryOnlyQuery && galleryIntent ? 30 : 0),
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
                                searchAll ? 5 : (categoryOnlyQuery && facultyIntent ? 35 : 0),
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
                                "/Staff",
                                searchAll ? 5 : (categoryOnlyQuery && staffIntent ? 35 : 0),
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
                                "/upcomingEvents",
                                searchAll ? 5 : (categoryOnlyQuery && newsIntent ? 35 : 0),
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
                                "/upcomingEvents",
                                searchAll ? 5 : (categoryOnlyQuery && eventIntent ? 35 : 0),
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
                                GetCourseUrl(item.Name),
                                searchAll ? 5 : (categoryOnlyQuery && courseIntent ? 35 : 0),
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
                                searchAll ? 5 : (categoryOnlyQuery && noticeIntent ? 35 : 0)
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
                                searchAll ? 5 : (categoryOnlyQuery && publicationIntent ? 35 : 0)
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
                                searchAll ? 5 : (categoryOnlyQuery && downloadIntent ? 35 : 0)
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
                                searchAll ? 5 : (categoryOnlyQuery && (downloadIntent || galleryIntent) ? 10 : 0),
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
                                "/Contact",
                                searchAll ? 10 : (route.ContactIntent && categoryOnlyQuery ? 35 : 0),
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
                                searchAll ? 5 : (route.HomeIntent && categoryOnlyQuery ? 35 : 0),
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
                                searchAll ? 5 : (route.HomeIntent && categoryOnlyQuery ? 25 : 0)
                            );
                        }

                        // Prefer records from the category inferred by the router.
                        // This prevents a common term (for example "SJMC") from outranking the requested category.
                        if (!searchAll && route.AllowedCategories.Count > 0)
                        {
                            foreach (var match in matches)
                            {
                                if (route.AllowedCategories.Contains(match.Hit.Category))
                                    match.Score += 40;
                            }
                        }

                        var orderedMatches = matches
                            .OrderByDescending(x => x.Score)
                            .ThenBy(x => x.Hit.Title)
                            .ToList();

                        if (categoryOnlyQuery && !searchAll)
                        {
                            orderedMatches = orderedMatches
                                .Where(x => route.AllowedCategories.Contains(x.Hit.Category))
                                .ToList();
                        }
                        else if (!searchAll && orderedMatches.Count > 0)
                        {
                            // For a specific question, keep only the strongest matches.
                            // This prevents unrelated pages that share one common word from appearing.
                            int bestScore = orderedMatches[0].Score;
                            orderedMatches = orderedMatches
                                .Where(x => x.Score == bestScore)
                                .GroupBy(x => new { x.Hit.Category, x.Hit.Title })
                                .Select(g => g.First())
                                .ToList();
                        }

                        var results = orderedMatches
                            .Take(searchAll || categoryOnlyQuery ? 15 : 5)
                            .Select(x => x.Hit)
                            .ToList();

                        string answer;

                        if (results.Count > 0)
                        {
                            answer = route.IsHindi
                                ? $"आपके सवाल से संबंधित SJMC वेबसाइट पर {results.Count} जानकारी मिली है। नीचे पूरी उपलब्ध जानकारी देखें। किसी विषय पर अधिक जानकारी के लिए उसका नाम पूछें।"
                                : $"I found {results.Count} relevant information item(s) on the SJMC website. See the available details below. Ask about any title for more information.";
                        }
                        else
                        {
                            answer = route.IsHindi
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
            var normalizedTitle = Normalize(title);
            var normalizedText = Normalize($"{title} {searchableText}");

            int score = boost;

            if (!string.IsNullOrWhiteSpace(query) &&
                normalizedText.Contains(query, StringComparison.Ordinal))
            {
                score += 60;
            }

            foreach (var term in terms)
            {
                if (ContainsWholeTerm(normalizedTitle, term))
                    score += 25;
                else if (ContainsWholeTerm(normalizedText, term))
                    score += 5;
            }

            if (score <= 0)
                return;

            var finalImages = images is null
                ? new List<string>()
                : new List<string>(images);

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
                        .Distinct(StringComparer.OrdinalIgnoreCase)
                        .ToList()
                }
            });
        }

        private static bool ContainsWholeTerm(string normalizedText, string term)
        {
            if (string.IsNullOrWhiteSpace(normalizedText) || string.IsNullOrWhiteSpace(term))
                return false;

            return (" " + normalizedText + " ").Contains(
                " " + term + " ", StringComparison.Ordinal);
        }

        private static string GetCourseUrl(string courseName)
        {
            if (courseName.Contains("Ph.D", StringComparison.OrdinalIgnoreCase) ||
                courseName.Contains("PhD", StringComparison.OrdinalIgnoreCase))
                return "/PhD";

            if (courseName.Contains("M.A", StringComparison.OrdinalIgnoreCase) ||
                courseName.Contains("MA ", StringComparison.OrdinalIgnoreCase))
                return "/MA";

            return "/";
        }

        private static string ToPlainText(string? html)
        {
            if (string.IsNullOrWhiteSpace(html))
                return string.Empty;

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

            text = Regex.Replace(text, @"<[^>]+>", " ");
            text = System.Net.WebUtility.HtmlDecode(text);
            text = Regex.Replace(text, @"[ \t]+", " ");
            text = Regex.Replace(text, @" *\n *", "\n");
            text = Regex.Replace(text, @"\n{3,}", "\n\n");

            return text.Trim();
        }

        private static string Normalize(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return string.Empty;

            text = ToPlainText(text).ToLowerInvariant();
            text = Regex.Replace(text, @"[^\p{L}\p{N}\s]", " ");
            text = Regex.Replace(text, @"\bph\s+d\b", "phd");
            text = Regex.Replace(text, @"\bm\s+a\b", "ma");
            text = Regex.Replace(text, @"\bp\s+g\b", "pg");

            return Regex.Replace(text, @"\s+", " ").Trim();
        }
    }
}
