
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SJMC.CMS.API.Data;
using SJMC.CMS.API.Helpers;
using SJMC.CMS.API.Models;
using SJMC.CMS.API.Services;

namespace SJMC.CMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CoursesController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly IFileService _fileService;
        private const string Folder = "courses";

        public CoursesController(ApplicationDbContext db, IFileService fileService)
        {
            _db = db;
            _fileService = fileService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool activeOnly = false)
        {
            var query = _db.Courses.AsQueryable();

            if (activeOnly)
                query = query.Where(x => x.IsActive);

            var courses = await query
                .OrderBy(x => x.DisplayOrder)
                .ToListAsync();

            return Ok(ApiResponse<List<Course>>.Ok(courses));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var item = await _db.Courses.FindAsync(id);

            return item == null
                ? NotFound(ApiResponse<object>.Fail("Record not found."))
                : Ok(ApiResponse<Course>.Ok(item));
        }

        [HttpPost, Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromForm] CourseFormDto dto)
        {
            var entity = new Course
            {
                Name = dto.Name,
                Description = dto.Description,
                Duration = dto.Duration,
                Eligibility = dto.Eligibility,
                SyllabusStructureJson = dto.SyllabusStructureJson,
                DisplayOrder = dto.DisplayOrder,
                IsActive = dto.IsActive,
                CreatedAt = DateTime.UtcNow
            };

            if (dto.Image != null)
                entity.ImagePath = await _fileService.SaveFileAsync(dto.Image, Folder);

            if (dto.Syllabus2026File != null)
                entity.Syllabus2026FilePath =
                    await _fileService.SaveFileAsync(dto.Syllabus2026File, Folder);

            if (dto.Syllabus2025File != null)
                entity.Syllabus2025FilePath =
                    await _fileService.SaveFileAsync(dto.Syllabus2025File, Folder);

            if (dto.Syllabus2023File != null)
                entity.Syllabus2023FilePath =
                    await _fileService.SaveFileAsync(dto.Syllabus2023File, Folder);

            _db.Courses.Add(entity);
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<Course>.Ok(entity, "Course created successfully."));
        }

        [HttpPut("{id}"), Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromForm] CourseFormDto dto)
        {
            var entity = await _db.Courses.FindAsync(id);

            if (entity == null)
                return NotFound(ApiResponse<object>.Fail("Record not found."));

            entity.Name = dto.Name;
            entity.Description = dto.Description;
            entity.Duration = dto.Duration;
            entity.Eligibility = dto.Eligibility;
            entity.SyllabusStructureJson = dto.SyllabusStructureJson;
            entity.DisplayOrder = dto.DisplayOrder;
            entity.IsActive = dto.IsActive;
            entity.UpdatedAt = DateTime.UtcNow;

            entity.ImagePath = await UpdateFileAsync(
                dto.Image, dto.RemoveImage, entity.ImagePath);

            entity.Syllabus2026FilePath = await UpdateFileAsync(
                dto.Syllabus2026File, dto.RemoveSyllabus2026, entity.Syllabus2026FilePath);

            entity.Syllabus2025FilePath = await UpdateFileAsync(
                dto.Syllabus2025File, dto.RemoveSyllabus2025, entity.Syllabus2025FilePath);

            entity.Syllabus2023FilePath = await UpdateFileAsync(
                dto.Syllabus2023File, dto.RemoveSyllabus2023, entity.Syllabus2023FilePath);

            await _db.SaveChangesAsync();

            return Ok(ApiResponse<Course>.Ok(entity, "Course updated successfully."));
        }

        private async Task<string?> UpdateFileAsync(
            IFormFile? newFile,
            bool removeFile,
            string? currentPath)
        {
            if (newFile != null)
            {
                var newPath = await _fileService.SaveFileAsync(newFile, Folder);

                if (!string.IsNullOrWhiteSpace(currentPath))
                    _fileService.DeleteFile(currentPath);

                return newPath;
            }

            if (removeFile)
            {
                if (!string.IsNullOrWhiteSpace(currentPath))
                    _fileService.DeleteFile(currentPath);

                return null;
            }

            return currentPath;
        }

        [HttpDelete("{id}"), Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var entity = await _db.Courses.FindAsync(id);

            if (entity == null)
                return NotFound(ApiResponse<object>.Fail("Record not found."));

            if (!string.IsNullOrWhiteSpace(entity.ImagePath))
                _fileService.DeleteFile(entity.ImagePath);

            if (!string.IsNullOrWhiteSpace(entity.Syllabus2026FilePath))
                _fileService.DeleteFile(entity.Syllabus2026FilePath);

            if (!string.IsNullOrWhiteSpace(entity.Syllabus2025FilePath))
                _fileService.DeleteFile(entity.Syllabus2025FilePath);

            if (!string.IsNullOrWhiteSpace(entity.Syllabus2023FilePath))
                _fileService.DeleteFile(entity.Syllabus2023FilePath);

            _db.Courses.Remove(entity);
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<object>.Ok(null!, "Course deleted successfully."));
        }

        [HttpPatch("{id}/toggle-status"), Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            var entity = await _db.Courses.FindAsync(id);

            if (entity == null)
                return NotFound(ApiResponse<object>.Fail("Record not found."));

            entity.IsActive = !entity.IsActive;
            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();

            return Ok(ApiResponse<Course>.Ok(entity, "Status updated."));
        }
    }

    public class CourseFormDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? Duration { get; set; }
        public string? Eligibility { get; set; }

        public string? SyllabusStructureJson { get; set; }

        public int DisplayOrder { get; set; } = 1;
        public bool IsActive { get; set; } = true;

        public IFormFile? Image { get; set; }

        public IFormFile? Syllabus2026File { get; set; }
        public IFormFile? Syllabus2025File { get; set; }
        public IFormFile? Syllabus2023File { get; set; }

        public bool RemoveImage { get; set; }
        public bool RemoveSyllabus2026 { get; set; }
        public bool RemoveSyllabus2025 { get; set; }
        public bool RemoveSyllabus2023 { get; set; }
    }
}
