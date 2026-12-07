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
    public class GalleryAlbumsController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly IFileService _fileService;
        private const string Folder = "gallery";

        public GalleryAlbumsController(ApplicationDbContext db, IFileService fileService)
        {
            _db = db;
            _fileService = fileService;
        }

        // List of albums (cover + event date + photo count). Photos are not included.
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool activeOnly = false, [FromQuery] int? limit = null)
        {
            var query = _db.GalleryAlbums.AsQueryable();

            if (activeOnly)
                query = query.Where(x => x.IsActive);

            query = query.OrderBy(x => x.DisplayOrder).ThenByDescending(x => x.CreatedAt);

            if (limit.HasValue && limit.Value > 0)
                query = query.Take(limit.Value);

            var items = await query
                .Select(x => new
                {
                    x.Id,
                    x.Title,
                    x.Category,
                    x.Description,
                    x.EventDate,
                    x.CoverImagePath,
                    x.DisplayOrder,
                    x.IsActive,
                    x.CreatedAt,
                    PhotoCount = x.Photos.Count(p => p.IsActive)
                })
                .ToListAsync();

            return Ok(ApiResponse<object>.Ok(items));
        }

        // One album with all its photos.
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var album = await _db.GalleryAlbums
                .Include(x => x.Photos.OrderBy(p => p.DisplayOrder).ThenBy(p => p.Id))
                .FirstOrDefaultAsync(x => x.Id == id);

            return album == null
                ? NotFound(ApiResponse<object>.Fail("Album not found."))
                : Ok(ApiResponse<GalleryAlbum>.Ok(album));
        }

        // One save = one album + many photos.
        [HttpPost, Authorize(Roles = "Admin")]
        [RequestSizeLimit(200_000_000)]
        public async Task<IActionResult> Create([FromForm] GalleryAlbumFormDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Title))
                return BadRequest(ApiResponse<object>.Fail("Album title is required."));

            if (dto.Photos == null || dto.Photos.Count == 0)
                return BadRequest(ApiResponse<object>.Fail("Please select at least one photo."));

            var saved = new List<FileSaveResult>();

            try
            {
                foreach (var photo in dto.Photos)
                    saved.Add(await _fileService.SaveFileAsync(photo, Folder, dto.Title));
            }
            catch (ArgumentException ex)
            {
                foreach (var s in saved) _fileService.DeleteFile(s.Path);
                return BadRequest(ApiResponse<object>.Fail(ex.Message));
            }

            var coverIndex = dto.CoverIndex >= 0 && dto.CoverIndex < saved.Count ? dto.CoverIndex : 0;

            var album = new GalleryAlbum
            {
                Title = dto.Title.Trim(),
                Category = dto.Category,
                Description = dto.Description,
                EventDate = dto.EventDate,
                DisplayOrder = dto.DisplayOrder,
                IsActive = dto.IsActive,
                CoverImagePath = saved[coverIndex].Path,
                CreatedAt = DateTime.UtcNow
            };

            for (int i = 0; i < saved.Count; i++)
            {
                album.Photos.Add(new GalleryAlbumPhoto
                {
                    ImagePath = saved[i].Path,
                    OriginalFileName = saved[i].OriginalFileName,
                    StoredFileName = saved[i].StoredFileName,
                    AltText = dto.Title,
                    DisplayOrder = i + 1,
                    UploadedDate = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                });
            }

            _db.GalleryAlbums.Add(album);
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<GalleryAlbum>.Ok(album, "Album created successfully."));
        }

        // Edit album details, event date, add more photos, change cover.
        [HttpPut("{id}"), Authorize(Roles = "Admin")]
        [RequestSizeLimit(200_000_000)]
        public async Task<IActionResult> Update(int id, [FromForm] GalleryAlbumFormDto dto)
        {
            var album = await _db.GalleryAlbums
                .Include(x => x.Photos)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (album == null)
                return NotFound(ApiResponse<object>.Fail("Album not found."));

            if (string.IsNullOrWhiteSpace(dto.Title))
                return BadRequest(ApiResponse<object>.Fail("Album title is required."));

            var saved = new List<FileSaveResult>();

            if (dto.Photos != null && dto.Photos.Count > 0)
            {
                try
                {
                    foreach (var photo in dto.Photos)
                        saved.Add(await _fileService.SaveFileAsync(photo, Folder, dto.Title));
                }
                catch (ArgumentException ex)
                {
                    foreach (var s in saved) _fileService.DeleteFile(s.Path);
                    return BadRequest(ApiResponse<object>.Fail(ex.Message));
                }
            }

            album.Title = dto.Title.Trim();
            album.Category = dto.Category;
            album.Description = dto.Description;
            album.EventDate = dto.EventDate;
            album.DisplayOrder = dto.DisplayOrder;
            album.IsActive = dto.IsActive;
            album.UpdatedAt = DateTime.UtcNow;

            var nextOrder = album.Photos.Count == 0 ? 1 : album.Photos.Max(p => p.DisplayOrder) + 1;

            foreach (var s in saved)
            {
                album.Photos.Add(new GalleryAlbumPhoto
                {
                    ImagePath = s.Path,
                    OriginalFileName = s.OriginalFileName,
                    StoredFileName = s.StoredFileName,
                    AltText = dto.Title,
                    DisplayOrder = nextOrder++,
                    UploadedDate = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                });
            }

            if (dto.CoverPhotoId.HasValue)
            {
                var cover = album.Photos.FirstOrDefault(p => p.Id == dto.CoverPhotoId.Value);
                if (cover != null)
                    album.CoverImagePath = cover.ImagePath;
            }

            await _db.SaveChangesAsync();

            return Ok(ApiResponse<GalleryAlbum>.Ok(album, "Album updated successfully."));
        }

        // Delete one photo from an album.
        [HttpDelete("{id}/photos/{photoId}"), Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeletePhoto(int id, int photoId)
        {
            var album = await _db.GalleryAlbums
                .Include(x => x.Photos)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (album == null)
                return NotFound(ApiResponse<object>.Fail("Album not found."));

            var photo = album.Photos.FirstOrDefault(p => p.Id == photoId);
            if (photo == null)
                return NotFound(ApiResponse<object>.Fail("Photo not found."));

            if (album.Photos.Count == 1)
                return BadRequest(ApiResponse<object>.Fail("Album needs at least one photo. Delete the album instead."));

            var path = photo.ImagePath;
            var wasCover = album.CoverImagePath == path;

            album.Photos.Remove(photo);
            _db.GalleryAlbumPhotos.Remove(photo);

            if (wasCover)
            {
                var next = album.Photos.OrderBy(p => p.DisplayOrder).First();
                album.CoverImagePath = next.ImagePath;
            }

            album.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            _fileService.DeleteFile(path);

            return Ok(ApiResponse<object>.Ok(null!, "Photo deleted successfully."));
        }

        // Delete the whole album (photos are removed by cascade).
        [HttpDelete("{id}"), Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var album = await _db.GalleryAlbums
                .Include(x => x.Photos)
                .FirstOrDefaultAsync(x => x.Id == id);

            if (album == null)
                return NotFound(ApiResponse<object>.Fail("Album not found."));

            var paths = album.Photos.Select(p => p.ImagePath).ToList();

            _db.GalleryAlbums.Remove(album);
            await _db.SaveChangesAsync();

            foreach (var p in paths)
                _fileService.DeleteFile(p);

            return Ok(ApiResponse<object>.Ok(null!, "Album deleted successfully."));
        }

        [HttpPatch("{id}/toggle-status"), Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            var album = await _db.GalleryAlbums.FindAsync(id);

            if (album == null)
                return NotFound(ApiResponse<object>.Fail("Album not found."));

            album.IsActive = !album.IsActive;
            album.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<GalleryAlbum>.Ok(album, "Status updated."));
        }
    }

    public class GalleryAlbumFormDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Category { get; set; }
        public string? Description { get; set; }

        // Date when the event represented by this album took place.
        public DateTime? EventDate { get; set; }

        public int DisplayOrder { get; set; } = 1;
        public bool IsActive { get; set; } = true;

        // Many photos in one request.
        public List<IFormFile>? Photos { get; set; }

        // Create: index of the cover photo among uploaded photos (0 = first).
        public int CoverIndex { get; set; } = 0;

        // Update: id of an existing photo to use as cover.
        public int? CoverPhotoId { get; set; }
    }
}
