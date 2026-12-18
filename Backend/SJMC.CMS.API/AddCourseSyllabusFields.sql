BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    ALTER TABLE [Courses] ADD [Syllabus2023FilePath] nvarchar(max) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    ALTER TABLE [Courses] ADD [Syllabus2025FilePath] nvarchar(max) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    ALTER TABLE [Courses] ADD [Syllabus2026FilePath] nvarchar(max) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    ALTER TABLE [Courses] ADD [SyllabusStructureJson] nvarchar(max) NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    EXEC(N'UPDATE [Courses] SET [Syllabus2023FilePath] = NULL, [Syllabus2025FilePath] = NULL, [Syllabus2026FilePath] = NULL, [SyllabusStructureJson] = NULL
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    EXEC(N'UPDATE [Courses] SET [Syllabus2023FilePath] = NULL, [Syllabus2025FilePath] = NULL, [Syllabus2026FilePath] = NULL, [SyllabusStructureJson] = NULL
    WHERE [Id] = 2;
    SELECT @@ROWCOUNT');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    EXEC(N'UPDATE [Courses] SET [Syllabus2023FilePath] = NULL, [Syllabus2025FilePath] = NULL, [Syllabus2026FilePath] = NULL, [SyllabusStructureJson] = NULL
    WHERE [Id] = 3;
    SELECT @@ROWCOUNT');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261217112536_AddCourseSyllabusFields'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261217112536_AddCourseSyllabusFields', N'10.0.15');
END;

COMMIT;
GO

