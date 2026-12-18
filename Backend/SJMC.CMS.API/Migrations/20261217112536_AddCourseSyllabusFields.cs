using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SJMC.CMS.API.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseSyllabusFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Syllabus2023FilePath",
                table: "Courses",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Syllabus2025FilePath",
                table: "Courses",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Syllabus2026FilePath",
                table: "Courses",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SyllabusStructureJson",
                table: "Courses",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "Syllabus2023FilePath", "Syllabus2025FilePath", "Syllabus2026FilePath", "SyllabusStructureJson" },
                values: new object[] { null, null, null, null });

            migrationBuilder.UpdateData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "Syllabus2023FilePath", "Syllabus2025FilePath", "Syllabus2026FilePath", "SyllabusStructureJson" },
                values: new object[] { null, null, null, null });

            migrationBuilder.UpdateData(
                table: "Courses",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "Syllabus2023FilePath", "Syllabus2025FilePath", "Syllabus2026FilePath", "SyllabusStructureJson" },
                values: new object[] { null, null, null, null });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Syllabus2023FilePath",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "Syllabus2025FilePath",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "Syllabus2026FilePath",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "SyllabusStructureJson",
                table: "Courses");
        }
    }
}
