using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SJMC.CMS.API.Migrations
{
    /// <inheritdoc />
    public partial class AddGalleryAlbumEventDate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "EventDate",
                table: "GalleryAlbums",
                type: "datetime2",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "EventDate",
                table: "GalleryAlbums");
        }
    }
}
