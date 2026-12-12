using Microsoft.AspNetCore.Mvc;
using SJMC.CMS.API.Helpers;
using SJMC.CMS.API.Models;
using SJMC.CMS.API.Services;

namespace SJMC.CMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public sealed class ChatbotController : ControllerBase
    {
        private readonly IDatabaseSearchService _databaseSearch;
        private readonly IQuestionRouterService _questionRouter;
        private readonly ILogger<ChatbotController> _logger;

        public ChatbotController(
            IDatabaseSearchService databaseSearch,
            IQuestionRouterService questionRouter,
            ILogger<ChatbotController> logger)
        {
            _databaseSearch = databaseSearch;
            _questionRouter = questionRouter;
            _logger = logger;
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
                var route = _questionRouter.Route(message);
                var response = await _databaseSearch.SearchAsync(message, route);

                return Ok(ApiResponse<ChatResponse>.Ok(
                    response,
                    $"Database search completed. Found {response.Results.Count} item(s)."));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "SJMC chatbot database search failed.");
                return StatusCode(500,
                    ApiResponse<object>.Fail(
                        "The SJMC website search is temporarily unavailable."));
            }
        }
    }
}
