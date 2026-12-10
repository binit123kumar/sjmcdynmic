using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace SJMC.CMS.API.Services
{
    public class AIService : IAIService
    {
        private readonly HttpClient _http;
        private readonly ILogger<AIService> _logger;
        private readonly string? _apiKey;
        private readonly string _baseUrl;
        private readonly string _model;
        private readonly int _timeoutSeconds;

        public AIService(
            HttpClient http,
            IConfiguration config,
            ILogger<AIService> logger)
        {
            _http = http;
            _logger = logger;

            _apiKey = config["AI:ApiKey"]?.Trim();

            var configuredBaseUrl = config["AI:BaseUrl"];
            _baseUrl = string.IsNullOrWhiteSpace(configuredBaseUrl)
                ? "https://api.openai.com/v1"
                : configuredBaseUrl.Trim().TrimEnd('/');

            var configuredModel = config["AI:Model"];
            _model = string.IsNullOrWhiteSpace(configuredModel)
                ? "gpt-4o-mini"
                : configuredModel.Trim();

            _timeoutSeconds = int.TryParse(config["AI:TimeoutSeconds"], out var timeout)
                ? Math.Clamp(timeout, 5, 120)
                : 45;

            if (!IsAvailable)
            {
                _logger.LogWarning(
                    "AI service is disabled because configuration key AI:ApiKey is missing or empty.");
            }
            else
            {
                _logger.LogInformation(
                    "AI service configuration is present. Configured model: {Model}.",
                    _model);
            }
        }

        public bool IsAvailable => !string.IsNullOrWhiteSpace(_apiKey);

        public async Task<string?> GenerateContentAsync(string prompt)
        {
            if (!IsAvailable || string.IsNullOrWhiteSpace(prompt))
                return null;

            return await CallApiAsync(prompt);
        }

        public async Task<string?> GenerateAltTextAsync(
            string imageDescription,
            string context)
        {
            if (!IsAvailable)
                return null;

            var prompt = $"""
                Generate concise and meaningful alt text for a website image.

                Image description: {imageDescription}
                Context: {context}

                Requirements:
                - Keep it under 125 characters.
                - Describe the actual image.
                - Do not start with "Image of".
                - Return only the alt text.
                """;

            return await CallApiAsync(prompt);
        }

        public async Task<string?> GenerateSummaryAsync(string content)
        {
            if (!IsAvailable || string.IsNullOrWhiteSpace(content))
                return null;

            var prompt = $"""
                Summarize the following content in 2-3 clear sentences.
                Preserve important facts and names.

                Content:
                {content}
                """;

            return await CallApiAsync(prompt);
        }

        public async Task<string?> OptimizeSeoAsync(
            string title,
            string description)
        {
            if (!IsAvailable)
                return null;

            var prompt = $"""
                Optimize the following website metadata for SEO.

                Title: {title}
                Description: {description}

                Return valid JSON with these fields:
                metaTitle, metaDescription, keywords.

                Do not include Markdown or explanations.
                """;

            return await CallApiAsync(prompt);
        }

        public async Task<string?> DraftContentAsync(
            string contentType,
            string topic)
        {
            if (!IsAvailable)
                return null;

            var prompt = $"""
                Draft a short {contentType} about the following topic:

                {topic}

                Requirements:
                - Write 150-200 words.
                - Keep the language professional and informative.
                - Make it suitable for a university website.
                """;

            return await CallApiAsync(prompt);
        }

        private async Task<string?> CallApiAsync(string prompt)
        {
            if (!IsAvailable)
                return null;

            try
            {
                using var timeout = new CancellationTokenSource(
                    TimeSpan.FromSeconds(_timeoutSeconds));

                var payload = new
                {
                    model = _model,
                    messages = new[]
                    {
                        new
                        {
                            role = "user",
                            content = prompt
                        }
                    },
                    max_tokens = 1200,
                    temperature = 0.7
                };

                var json = JsonSerializer.Serialize(payload);

                using var request = new HttpRequestMessage(
                    HttpMethod.Post,
                    $"{_baseUrl}/chat/completions");

                request.Headers.Authorization =
                    new AuthenticationHeaderValue("Bearer", _apiKey);

                request.Content = new StringContent(
                    json,
                    Encoding.UTF8,
                    "application/json");

                using var response = await _http.SendAsync(
                    request,
                    HttpCompletionOption.ResponseHeadersRead,
                    timeout.Token);

                var responseJson = await response.Content.ReadAsStringAsync(timeout.Token);

                if (!response.IsSuccessStatusCode)
                {
                    // Log provider response for diagnosis, but never log the API key or prompt.
                    _logger.LogWarning(
                        "AI provider returned HTTP {StatusCode}. Provider response: {ProviderResponse}",
                        (int)response.StatusCode,
                        Truncate(responseJson, 1500));

                    return null;
                }

                using var document = JsonDocument.Parse(responseJson);
                var root = document.RootElement;

                if (!root.TryGetProperty("choices", out var choices) ||
                    choices.ValueKind != JsonValueKind.Array ||
                    choices.GetArrayLength() == 0)
                {
                    _logger.LogWarning(
                        "AI provider returned HTTP success but no choices were present in its response.");
                    return null;
                }

                var firstChoice = choices[0];

                if (!firstChoice.TryGetProperty("message", out var message) ||
                    !message.TryGetProperty("content", out var content))
                {
                    _logger.LogWarning(
                        "AI provider response did not contain message.content.");
                    return null;
                }

                var answer = ReadMessageContent(content);

                if (string.IsNullOrWhiteSpace(answer))
                {
                    _logger.LogWarning(
                        "AI provider returned an empty message content.");
                    return null;
                }

                return answer.Trim();
            }
            catch (OperationCanceledException ex)
            {
                _logger.LogWarning(
                    ex,
                    "AI request was cancelled or exceeded the configured timeout of {TimeoutSeconds} seconds.",
                    _timeoutSeconds);
                return null;
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex, "Could not connect to the configured AI provider.");
                return null;
            }
            catch (JsonException ex)
            {
                _logger.LogError(ex, "Could not parse the AI provider response as JSON.");
                return null;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected error while generating AI content.");
                return null;
            }
        }

        private static string? ReadMessageContent(JsonElement content)
        {
            if (content.ValueKind == JsonValueKind.String)
                return content.GetString();

            // Some compatible providers return content as an array of text blocks.
            if (content.ValueKind == JsonValueKind.Array)
            {
                var textParts = new StringBuilder();

                foreach (var item in content.EnumerateArray())
                {
                    if (item.ValueKind == JsonValueKind.Object &&
                        item.TryGetProperty("text", out var textElement) &&
                        textElement.ValueKind == JsonValueKind.String)
                    {
                        if (textParts.Length > 0)
                            textParts.AppendLine();

                        textParts.Append(textElement.GetString());
                    }
                }

                return textParts.ToString();
            }

            return null;
        }

        private static string Truncate(string? value, int maxLength)
        {
            if (string.IsNullOrEmpty(value))
                return string.Empty;

            return value.Length <= maxLength
                ? value
                : value[..maxLength] + "...";
        }
    }
}

