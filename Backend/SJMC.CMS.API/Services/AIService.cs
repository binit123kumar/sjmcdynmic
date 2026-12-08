
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;

namespace SJMC.CMS.API.Services
{
    public class AIService : IAIService
    {
        private readonly HttpClient _http;
        private readonly string? _apiKey;
        private readonly string _baseUrl;
        private readonly string _model;
        private readonly int _timeoutSeconds;

        public AIService(HttpClient http, IConfiguration config)
        {
            _http = http;

            _apiKey = config["AI:ApiKey"];

            _baseUrl = (
                config["AI:BaseUrl"] ?? "https://api.openai.com/v1"
            ).TrimEnd('/');

            _model = string.IsNullOrWhiteSpace(config["AI:Model"])
                ? "gpt-4o-mini"
                : config["AI:Model"]!;

            if (!int.TryParse(config["AI:TimeoutSeconds"], out _timeoutSeconds))
            {
                _timeoutSeconds = 45;
            }

            _timeoutSeconds = Math.Clamp(_timeoutSeconds, 5, 120);
        }

        public bool IsAvailable =>
            !string.IsNullOrWhiteSpace(_apiKey);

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
                    TimeSpan.FromSeconds(_timeoutSeconds)
                );

                var messages = new[]
                {
                    new
                    {
                        role = "user",
                        content = prompt
                    }
                };

                var payload = new
                {
                    model = _model,
                    messages,
                    max_tokens = 1000,
                    temperature = 0.7
                };

                var json = JsonSerializer.Serialize(payload);

                using var request = new HttpRequestMessage(
                    HttpMethod.Post,
                    $"{_baseUrl}/chat/completions"
                );

                request.Headers.Authorization =
                    new AuthenticationHeaderValue("Bearer", _apiKey);

                request.Content = new StringContent(
                    json,
                    Encoding.UTF8,
                    "application/json"
                );

                using var response = await _http.SendAsync(
                    request,
                    timeout.Token
                );

                if (!response.IsSuccessStatusCode)
                    return null;

                var responseJson = await response.Content.ReadAsStringAsync();

                using var document = JsonDocument.Parse(responseJson);

                if (!document.RootElement.TryGetProperty(
                    "choices", out var choices))
                {
                    return null;
                }

                if (choices.GetArrayLength() == 0)
                    return null;

                var message = choices[0].GetProperty("message");

                if (!message.TryGetProperty("content", out var content))
                    return null;

                return content.GetString()?.Trim();
            }
            catch (OperationCanceledException)
            {
                return null;
            }
            catch (HttpRequestException)
            {
                return null;
            }
            catch (JsonException)
            {
                return null;
            }
            catch
            {
                return null;
            }
        }
    }
}
