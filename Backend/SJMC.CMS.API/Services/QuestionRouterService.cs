using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;

namespace SJMC.CMS.API.Services
{
    public interface IQuestionRouterService
    {
        QuestionRoute Route(string message);
    }

    public sealed class QuestionRoute
    {
        public string OriginalMessage { get; init; } = string.Empty;
        public string NormalizedQuery { get; init; } = string.Empty;
        public List<string> SearchTerms { get; init; } = new();
        public HashSet<string> AllowedCategories { get; init; } =
            new(StringComparer.OrdinalIgnoreCase);

        public bool IsHindi { get; init; }
        public bool IsGreeting { get; init; }
        public bool SearchAll { get; init; }
        public bool CategoryOnlyQuery { get; init; }

        public bool AboutIntent { get; init; }
        public bool GalleryIntent { get; init; }
        public bool NewsIntent { get; init; }
        public bool EventIntent { get; init; }
        public bool CourseIntent { get; init; }
        public bool FacultyIntent { get; init; }
        public bool StaffIntent { get; init; }
        public bool NoticeIntent { get; init; }
        public bool PublicationIntent { get; init; }
        public bool DownloadIntent { get; init; }
        public bool HomeIntent { get; init; }
        public bool ContactIntent { get; init; }
    }

    public sealed class QuestionRouterService : IQuestionRouterService
    {
        private static readonly HashSet<string> IntentWords = new(StringComparer.OrdinalIgnoreCase)
        {
            "about", "introduction", "परिचय", "mission", "vision", "role", "objective", "founder", "मिशन", "विजन", "भूमिका", "उद्देश्य", "संस्थापक",
            "gallery", "galleries", "photo", "photos", "album", "albums", "image", "images",
            "गैलरी", "फोटो", "तस्वीर", "तस्वीरें", "चित्र",
            "news", "update", "updates", "समाचार", "खबर", "खबरें",
            "event", "events", "calendar", "कार्यक्रम", "आयोजन",
            "course", "courses", "admission", "eligibility", "कोर्स", "प्रवेश", "पाठ्यक्रम",
            "faculty", "teacher", "teachers", "professor", "शिक्षक", "फैकल्टी",
            "staff", "कर्मचारी",
            "notice", "notices", "notification", "notifications", "सूचना", "नोटिस",
            "publication", "publications", "research", "प्रकाशन", "शोध",
            "download", "downloads", "document", "documents", "pdf", "डाउनलोड", "दस्तावेज",
            "home", "homepage", "मुखपृष्ठ", "होम", "होमपेज",
            "contact", "address", "phone", "email", "संपर्क", "पता", "फोन", "ईमेल",
            "पूरी", "वेबसाइट", "सभी", "जानकारी", "विवरण"
        };

        private static readonly HashSet<string> Greetings = new(StringComparer.OrdinalIgnoreCase)
        {
            "hi", "hello", "hey", "namaste", "नमस्ते", "हेलो", "हाय"
        };

        public QuestionRoute Route(string message)
        {
            var query = Normalize(message ?? string.Empty);
            var terms = GetSearchTerms(query);

            bool home = HasKeyword(query,
                "home", "homepage", "home page", "मुखपृष्ठ", "होम", "होमपेज", "मुख्य पृष्ठ");
            bool about = !home && HasKeyword(query, "about", "introduction", "परिचय", "मिशन", "विजन", "भूमिका");
            bool gallery = HasKeyword(query,
                "gallery", "galleries", "photo", "photos", "album", "albums", "image", "images",
                "गैलरी", "फोटो", "तस्वीर", "तस्वीरें", "चित्र");
            bool news = HasKeyword(query,
                "news", "update", "updates", "समाचार", "समाचारों", "खबर", "खबरें");
            bool events = HasKeyword(query,
                "event", "events", "upcoming event", "calendar", "कार्यक्रम", "आयोजन");
            bool courses = HasKeyword(query,
                "course", "courses", "admission", "eligibility", "कोर्स", "प्रवेश", "पाठ्यक्रम");
            bool faculty = HasKeyword(query,
                "faculty", "faculties", "teacher", "teachers", "professor", "शिक्षक", "फैकल्टी");
            bool staff = HasKeyword(query, "staff", "कर्मचारी", "कर्मचारियों");
            bool notices = HasKeyword(query,
                "notice", "notices", "notification", "notifications", "सूचना", "सूचनाएं", "नोटिस");
            bool publications = HasKeyword(query,
                "publication", "publications", "research", "प्रकाशन", "शोध");
            bool downloads = HasKeyword(query,
                "download", "downloads", "document", "documents", "pdf", "डाउनलोड", "दस्तावेज");
            bool contact = HasKeyword(query,
                "contact", "address", "phone", "email", "संपर्क", "पता", "फोन", "ईमेल");

            bool searchAll = HasKeyword(query,
                "entire website", "full website", "complete website", "all information",
                "website overview", "site overview", "पूरी वेबसाइट", "पूरे वेबसाइट",
                "सभी जानकारी", "सभी विवरण", "पूरी जानकारी", "पूरा विवरण");

            bool categoryOnly = searchAll ||
                (terms.Count > 0 && terms.All(term => IntentWords.Contains(term))) ||
                (terms.Count == 0 && (about || gallery || news || events || courses || faculty || staff || notices || publications || downloads || home || contact));

            var allowed = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            if (about) allowed.Add("About / Mission / Vision");
            if (gallery)
            {
                allowed.Add("Gallery Album");
                allowed.Add("Gallery Photo");
                allowed.Add("Media Library");
            }
            if (news) allowed.Add("News & Updates");
            if (events)
            {
                allowed.Add("Events & Calendar");
                allowed.Add("Website Quick Link");
            }
            if (courses)
            {
                allowed.Add("Courses & Admissions");
                allowed.Add("Website Quick Link");
            }
            if (faculty) allowed.Add("Faculty");
            if (staff) allowed.Add("Staff");
            if (notices) allowed.Add("Notices");
            if (publications) allowed.Add("Publications");
            if (downloads)
            {
                allowed.Add("Downloads");
                allowed.Add("Media Library");
            }
            if (home)
            {
                allowed.Add("Homepage Information");
                allowed.Add("Website Statistics");
            }
            if (contact) allowed.Add("General Website Information");

            return new QuestionRoute
            {
                OriginalMessage = message,
                NormalizedQuery = query,
                SearchTerms = terms,
                AllowedCategories = allowed,
                IsHindi = ContainsHindi(message),
                IsGreeting = IsGreeting(query),
                SearchAll = searchAll,
                CategoryOnlyQuery = categoryOnly,
                AboutIntent = about,
                GalleryIntent = gallery,
                NewsIntent = news,
                EventIntent = events,
                CourseIntent = courses,
                FacultyIntent = faculty,
                StaffIntent = staff,
                NoticeIntent = notices,
                PublicationIntent = publications,
                DownloadIntent = downloads,
                HomeIntent = home,
                ContactIntent = contact
            };
        }

        private static bool IsGreeting(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return false;

            var words = query.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            return words.Length > 0 && words.All(Greetings.Contains);
        }

        private static bool HasKeyword(string text, params string[] keywords)
        {
            if (string.IsNullOrWhiteSpace(text))
                return false;

            var paddedText = " " + text + " ";
            foreach (var keyword in keywords)
            {
                var normalizedKeyword = Normalize(keyword);
                if (normalizedKeyword.Length == 0)
                    continue;

                if (paddedText.Contains(" " + normalizedKeyword + " ", StringComparison.OrdinalIgnoreCase))
                    return true;
            }

            return false;
        }

        private static string Normalize(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return string.Empty;

            text = text.ToLowerInvariant();
            text = Regex.Replace(text, @"[^\p{L}\p{N}\s]", " ");
            text = Regex.Replace(text, @"\bph\s+d\b", "phd");
            text = Regex.Replace(text, @"\bm\s+a\b", "ma");
            text = Regex.Replace(text, @"\bp\s+g\b", "pg");
            return Regex.Replace(text, @"\s+", " ").Trim();
        }

        private static bool ContainsHindi(string text) =>
            Regex.IsMatch(text ?? string.Empty, @"[\u0900-\u097F]");

        private static List<string> GetSearchTerms(string query)
        {
            string[] stopWords =
            {
                // English question words, polite terms and generic modifiers
                "the", "is", "are", "was", "were", "what", "where", "when", "why", "who", "whom", "which", "whose", "how",
                "of", "for", "from", "at", "in", "on", "to", "a", "an", "and", "or",
                "tell", "me", "please", "kindly", "show", "give", "details", "detail", "information", "name",
                "explain", "describe", "profile", "biography", "bio", "all", "list", "members", "member",
                "available", "find", "search", "can", "could", "would", "you", "your",
                "latest", "newest", "recent", "current", "upcoming", "next", "full", "complete", "entire",
                "sjmc", "aku", "website", "site",
                // Hinglish / Hindi filler terms
                "hai", "hain", "tha", "the", "ka", "ki", "ke", "kya", "kaun", "kaunsi", "kaunse", "kis", "kiske", "kisko",
                "का", "की", "के", "है", "हैं", "था", "थे", "में", "से", "पर", "को", "और", "यह", "ये", "क्या", "किसका", "किसकी", "किसके",
                "batao", "bataye", "batayein", "bataiye", "बताओ", "बताएं", "बताइए", "बताइये", "दीजिए", "दिजिए", "दीजिये",
                "dikhao", "dikhaye", "दिखाओ", "दिखाइए", "mujhe", "aap", "aur", "mein", "me", "se", "par", "ko",
                "barae", "baare", "bare", "liye", "kripya", "कृपया", "kijiye", "कीजिए", "कीजिये", "karein", "करें",
                "karo", "करो", "chahiye", "चाहिए", "kuch", "कुछ", "ek", "एक", "sabhi", "sab", "सभी", "जानकारी", "विवरण"
            };

            return query
                .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                .Where(x => x.Length >= 2)
                .Where(x => !stopWords.Contains(x, StringComparer.OrdinalIgnoreCase))
                .Select(x => x switch
                {
                    "founded" or "founding" or "संस्थापक" => "founder",
                    "मिशन" => "mission",
                    "विजन" => "vision",
                    "भूमिका" => "role",
                    "उद्देश्य" => "objective",
                    "गैलरी" => "gallery",
                    "गैलरियां" => "gallery",
                    "फोटो" or "तस्वीर" or "तस्वीरें" or "चित्र" => "photo",
                    "समाचार" or "समाचारों" or "खबर" or "खबरें" => "news",
                    "events" or "कार्यक्रम" or "आयोजन" => "event",
                    "courses" or "कोर्स" or "पाठ्यक्रम" => "course",
                    "प्रवेश" => "admission",
                    "शिक्षक" or "फैकल्टी" => "faculty",
                    "कर्मचारी" or "कर्मचारियों" or "स्टाफ" => "staff",
                    "notices" or "notifications" or "सूचना" or "सूचनाएं" or "नोटिस" => "notice",
                    "publications" or "प्रकाशन" => "publication",
                    "शोध" => "research",
                    "downloads" or "डाउनलोड" => "download",
                    "documents" or "दस्तावेज" => "document",
                    "homepage" or "होमपेज" or "मुखपृष्ठ" => "home",
                    "संपर्क" or "पता" or "फोन" or "ईमेल" => "contact",
                    _ => x
                })
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
        }
    }
}
