IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [Abouts] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [Description] nvarchar(max) NOT NULL,
        [ImagePath] nvarchar(max) NULL,
        [ShowOnHomePage] bit NOT NULL,
        [ShowOnAboutPage] bit NOT NULL,
        [ShowOnFooter] bit NOT NULL,
        [ShowOnVisionMission] bit NOT NULL,
        [ShowOnRoleOfSJMC] bit NOT NULL,
        [ShowOnFounderDirector] bit NOT NULL,
        [ShowOnCareers] bit NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Abouts] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [AdminUsers] (
        [Id] int NOT NULL IDENTITY,
        [Username] nvarchar(100) NOT NULL,
        [PasswordHash] nvarchar(max) NOT NULL,
        [FullName] nvarchar(150) NULL,
        [Email] nvarchar(150) NULL,
        [Role] nvarchar(50) NULL,
        [LastLogin] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_AdminUsers] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [ContentPages] (
        [Id] int NOT NULL IDENTITY,
        [Slug] nvarchar(120) NOT NULL,
        [Title] nvarchar(250) NOT NULL,
        [Body] nvarchar(max) NOT NULL,
        [Category] nvarchar(100) NULL,
        [Excerpt] nvarchar(500) NULL,
        [MetaTitle] nvarchar(200) NULL,
        [MetaDescription] nvarchar(max) NULL,
        [CoverImagePath] nvarchar(max) NULL,
        [CoverAltText] nvarchar(500) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_ContentPages] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [Courses] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(200) NOT NULL,
        [Description] nvarchar(max) NULL,
        [Duration] nvarchar(100) NULL,
        [Eligibility] nvarchar(250) NULL,
        [ImagePath] nvarchar(max) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Courses] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [DownloadItems] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [FilePath] nvarchar(max) NOT NULL,
        [Category] nvarchar(100) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_DownloadItems] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [EventItems] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(250) NOT NULL,
        [Description] nvarchar(max) NULL,
        [EventDate] datetime2 NOT NULL,
        [Venue] nvarchar(200) NULL,
        [ImagePath] nvarchar(max) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_EventItems] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [Faculties] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(150) NOT NULL,
        [Designation] nvarchar(150) NULL,
        [Qualification] nvarchar(250) NULL,
        [Email] nvarchar(150) NULL,
        [Phone] nvarchar(20) NULL,
        [Bio] nvarchar(max) NULL,
        [PhotoPath] nvarchar(max) NULL,
        [ShowOnFacultyPage] bit NOT NULL,
        [ShowOnGuestFaculty] bit NOT NULL,
        [ShowOnConsultant] bit NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Faculties] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [MediaFiles] (
        [Id] int NOT NULL IDENTITY,
        [FileName] nvarchar(255) NOT NULL,
        [StoredFileName] nvarchar(255) NOT NULL,
        [FileType] nvarchar(30) NOT NULL,
        [FilePath] nvarchar(max) NOT NULL,
        [Title] nvarchar(250) NOT NULL,
        [AltText] nvarchar(500) NULL,
        [Description] nvarchar(max) NULL,
        [Category] nvarchar(100) NULL,
        [FileSize] bigint NOT NULL,
        [UploadedDate] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_MediaFiles] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [NewsItems] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(250) NOT NULL,
        [Description] nvarchar(max) NULL,
        [ImagePath] nvarchar(max) NULL,
        [PublishDate] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_NewsItems] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [NoticeItems] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(250) NOT NULL,
        [Description] nvarchar(max) NULL,
        [FilePath] nvarchar(max) NULL,
        [NoticeDate] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_NoticeItems] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [Publications] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(250) NOT NULL,
        [Author] nvarchar(200) NULL,
        [Description] nvarchar(max) NULL,
        [FilePath] nvarchar(max) NULL,
        [PublishYear] int NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Publications] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [SiteSettings] (
        [Id] int NOT NULL IDENTITY,
        [SiteName] nvarchar(150) NULL,
        [LogoPath] nvarchar(max) NULL,
        [Address] nvarchar(300) NULL,
        [Phone] nvarchar(20) NULL,
        [Email] nvarchar(150) NULL,
        [Facebook] nvarchar(max) NULL,
        [Twitter] nvarchar(max) NULL,
        [Instagram] nvarchar(max) NULL,
        [YouTube] nvarchar(max) NULL,
        [MetaTitle] nvarchar(200) NULL,
        [MetaDescription] nvarchar(max) NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_SiteSettings] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [SliderItems] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NULL,
        [ImagePath] nvarchar(max) NOT NULL,
        [LinkUrl] nvarchar(300) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_SliderItems] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [Staffs] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(150) NOT NULL,
        [Designation] nvarchar(150) NULL,
        [Email] nvarchar(150) NULL,
        [Phone] nvarchar(20) NULL,
        [PhotoPath] nvarchar(max) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Staffs] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE TABLE [GalleryItems] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [ImagePath] nvarchar(max) NOT NULL,
        [MediaId] int NULL,
        [Category] nvarchar(100) NULL,
        [OriginalFileName] nvarchar(255) NULL,
        [StoredFileName] nvarchar(255) NULL,
        [AltText] nvarchar(500) NULL,
        [Description] nvarchar(max) NULL,
        [LinkUrl] nvarchar(300) NULL,
        [UploadedDate] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_GalleryItems] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_GalleryItems_MediaFiles_MediaId] FOREIGN KEY ([MediaId]) REFERENCES [MediaFiles] ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address', N'Email', N'Facebook', N'Instagram', N'LogoPath', N'MetaDescription', N'MetaTitle', N'Phone', N'SiteName', N'Twitter', N'UpdatedAt', N'YouTube') AND [object_id] = OBJECT_ID(N'[SiteSettings]'))
        SET IDENTITY_INSERT [SiteSettings] ON;
    EXEC(N'INSERT INTO [SiteSettings] ([Id], [Address], [Email], [Facebook], [Instagram], [LogoPath], [MetaDescription], [MetaTitle], [Phone], [SiteName], [Twitter], [UpdatedAt], [YouTube])
    VALUES (1, N'''', N'''', NULL, NULL, NULL, NULL, N''SJMC - School of Journalism and Mass Communication'', N'''', N''SJMC'', NULL, NULL, NULL)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address', N'Email', N'Facebook', N'Instagram', N'LogoPath', N'MetaDescription', N'MetaTitle', N'Phone', N'SiteName', N'Twitter', N'UpdatedAt', N'YouTube') AND [object_id] = OBJECT_ID(N'[SiteSettings]'))
        SET IDENTITY_INSERT [SiteSettings] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_AdminUsers_Username] ON [AdminUsers] ([Username]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ContentPages_Slug] ON [ContentPages] ([Slug]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_GalleryItems_MediaId] ON [GalleryItems] ([MediaId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261022063057_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261022063057_InitialCreate', N'10.0.15');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030073732_AddHomepageContent'
)
BEGIN
    DECLARE @var nvarchar(max);
    SELECT @var = QUOTENAME([d].[name])
    FROM [sys].[default_constraints] [d]
    INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
    WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SiteSettings]') AND [c].[name] = N'SiteName');
    IF @var IS NOT NULL EXEC(N'ALTER TABLE [SiteSettings] DROP CONSTRAINT ' + @var + ';');
    EXEC(N'UPDATE [SiteSettings] SET [SiteName] = N'''' WHERE [SiteName] IS NULL');
    ALTER TABLE [SiteSettings] ALTER COLUMN [SiteName] nvarchar(150) NOT NULL;
    ALTER TABLE [SiteSettings] ADD DEFAULT N'' FOR [SiteName];
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030073732_AddHomepageContent'
)
BEGIN
    DECLARE @var1 nvarchar(max);
    SELECT @var1 = QUOTENAME([d].[name])
    FROM [sys].[default_constraints] [d]
    INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
    WHERE ([d].[parent_object_id] = OBJECT_ID(N'[AdminUsers]') AND [c].[name] = N'Role');
    IF @var1 IS NOT NULL EXEC(N'ALTER TABLE [AdminUsers] DROP CONSTRAINT ' + @var1 + ';');
    EXEC(N'UPDATE [AdminUsers] SET [Role] = N'''' WHERE [Role] IS NULL');
    ALTER TABLE [AdminUsers] ALTER COLUMN [Role] nvarchar(50) NOT NULL;
    ALTER TABLE [AdminUsers] ADD DEFAULT N'' FOR [Role];
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030073732_AddHomepageContent'
)
BEGIN
    DECLARE @var2 nvarchar(max);
    SELECT @var2 = QUOTENAME([d].[name])
    FROM [sys].[default_constraints] [d]
    INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
    WHERE ([d].[parent_object_id] = OBJECT_ID(N'[AdminUsers]') AND [c].[name] = N'FullName');
    IF @var2 IS NOT NULL EXEC(N'ALTER TABLE [AdminUsers] DROP CONSTRAINT ' + @var2 + ';');
    EXEC(N'UPDATE [AdminUsers] SET [FullName] = N'''' WHERE [FullName] IS NULL');
    ALTER TABLE [AdminUsers] ALTER COLUMN [FullName] nvarchar(150) NOT NULL;
    ALTER TABLE [AdminUsers] ADD DEFAULT N'' FOR [FullName];
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030073732_AddHomepageContent'
)
BEGIN
    CREATE TABLE [HeroContents] (
        [Id] int NOT NULL IDENTITY,
        [Tagline] nvarchar(300) NOT NULL,
        [Pillars] nvarchar(max) NULL,
        [CtaButtons] nvarchar(max) NULL,
        [CampusImagePath] nvarchar(300) NULL,
        [MediaStudioImagePath] nvarchar(300) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_HeroContents] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030073732_AddHomepageContent'
)
BEGIN
    CREATE TABLE [QuickLinks] (
        [Id] int NOT NULL IDENTITY,
        [Icon] nvarchar(100) NOT NULL,
        [Title] nvarchar(100) NOT NULL,
        [Description] nvarchar(200) NULL,
        [LinkUrl] nvarchar(300) NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_QuickLinks] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030073732_AddHomepageContent'
)
BEGIN
    CREATE TABLE [SiteStats] (
        [Id] int NOT NULL IDENTITY,
        [Label] nvarchar(100) NOT NULL,
        [Value] nvarchar(100) NOT NULL,
        [IconName] nvarchar(50) NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_SiteStats] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030073732_AddHomepageContent'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261030073732_AddHomepageContent', N'10.0.15');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030101730_FixSeedDataDates'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'Icon', N'IsActive', N'LinkUrl', N'Title', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[QuickLinks]'))
        SET IDENTITY_INSERT [QuickLinks] ON;
    EXEC(N'INSERT INTO [QuickLinks] ([Id], [CreatedAt], [Description], [DisplayOrder], [Icon], [IsActive], [LinkUrl], [Title], [UpdatedAt])
    VALUES (1, ''2024-01-01T00:00:00.0000000'', N''Apply Online'', 1, N''fa-graduation-cap'', CAST(1 AS bit), N''/upcomingEvents'', N''Admissions'', NULL),
    (2, ''2024-01-01T00:00:00.0000000'', N''View Schedule'', 2, N''fa-calendar'', CAST(1 AS bit), N''/upcomingEvents'', N''Academic Calendar'', NULL),
    (3, ''2024-01-01T00:00:00.0000000'', N''Results & Notices'', 3, N''fa-edit'', CAST(1 AS bit), N''/upcomingEvents'', N''Examinations'', NULL),
    (4, ''2024-01-01T00:00:00.0000000'', N''Login'', 4, N''fa-user-circle'', CAST(1 AS bit), N''/admin/login'', N''Student Portal'', NULL),
    (5, ''2024-01-01T00:00:00.0000000'', N''Digital Resources'', 5, N''fa-book'', CAST(1 AS bit), N''/Library'', N''Library'', NULL),
    (6, ''2024-01-01T00:00:00.0000000'', N''Latest Updates'', 6, N''fa-newspaper-o'', CAST(1 AS bit), N''/upcomingEvents'', N''News & Events'', NULL)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'Icon', N'IsActive', N'LinkUrl', N'Title', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[QuickLinks]'))
        SET IDENTITY_INSERT [QuickLinks] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030101730_FixSeedDataDates'
)
BEGIN
    EXEC(N'UPDATE [SiteSettings] SET [UpdatedAt] = ''2024-01-01T00:00:00.0000000''
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030101730_FixSeedDataDates'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'DisplayOrder', N'IconName', N'IsActive', N'Label', N'UpdatedAt', N'Value') AND [object_id] = OBJECT_ID(N'[SiteStats]'))
        SET IDENTITY_INSERT [SiteStats] ON;
    EXEC(N'INSERT INTO [SiteStats] ([Id], [CreatedAt], [DisplayOrder], [IconName], [IsActive], [Label], [UpdatedAt], [Value])
    VALUES (1, ''2024-01-01T00:00:00.0000000'', 1, N''fa-history'', CAST(1 AS bit), N''50+ Years'', NULL, N''50+''),
    (2, ''2024-01-01T00:00:00.0000000'', 2, N''fa-graduation-cap'', CAST(1 AS bit), N''15+ Programmes'', NULL, N''15+''),
    (3, ''2024-01-01T00:00:00.0000000'', 3, N''fa-users'', CAST(1 AS bit), N''5000+ Students'', NULL, N''5000+''),
    (4, ''2024-01-01T00:00:00.0000000'', 4, N''fa-chalkboard-teacher'', CAST(1 AS bit), N''100+ Faculty'', NULL, N''100+''),
    (5, ''2024-01-01T00:00:00.0000000'', 5, N''fa-star'', CAST(1 AS bit), N''100% Quality'', NULL, N''100%'')');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'DisplayOrder', N'IconName', N'IsActive', N'Label', N'UpdatedAt', N'Value') AND [object_id] = OBJECT_ID(N'[SiteStats]'))
        SET IDENTITY_INSERT [SiteStats] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261030101730_FixSeedDataDates'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261030101730_FixSeedDataDates', N'10.0.15');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261123080038_AddAdmissionApplicationAndHeroContentSeed'
)
BEGIN
    CREATE TABLE [AdmissionApplications] (
        [Id] int NOT NULL IDENTITY,
        [FullName] nvarchar(150) NOT NULL,
        [FatherName] nvarchar(150) NULL,
        [MotherName] nvarchar(150) NULL,
        [Phone] nvarchar(20) NOT NULL,
        [Email] nvarchar(150) NOT NULL,
        [Address] nvarchar(250) NULL,
        [Course] nvarchar(100) NULL,
        [Qualification] nvarchar(20) NULL,
        [DateOfBirth] datetime2 NULL,
        [Gender] nvarchar(20) NULL,
        [Message] nvarchar(max) NULL,
        [Status] nvarchar(max) NOT NULL,
        [AdminRemarks] nvarchar(max) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_AdmissionApplications] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261123080038_AddAdmissionApplicationAndHeroContentSeed'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CampusImagePath', N'CreatedAt', N'CtaButtons', N'DisplayOrder', N'IsActive', N'MediaStudioImagePath', N'Pillars', N'Tagline', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[HeroContents]'))
        SET IDENTITY_INSERT [HeroContents] ON;
    EXEC(N'INSERT INTO [HeroContents] ([Id], [CampusImagePath], [CreatedAt], [CtaButtons], [DisplayOrder], [IsActive], [MediaStudioImagePath], [Pillars], [Tagline], [UpdatedAt])
    VALUES (1, N''/uploads/hero/home_slider_1.webp'', ''2024-01-01T00:00:00.0000000'', N''[{"text": "Explore SJMC", "link": "#sjmc-about", "class": "sjmc-btn-orange"}, {"text": "Admission 2026", "link": "https://adms.akubihar.ac.in/", "class": "sjmc-btn-purple"}]'', 1, CAST(1 AS bit), N''/uploads/hero/home_slider_2.webp'', N''["Media", "Society", "Knowledge", "Responsible Communication"]'', N''Welcome to SJMC'', NULL)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CampusImagePath', N'CreatedAt', N'CtaButtons', N'DisplayOrder', N'IsActive', N'MediaStudioImagePath', N'Pillars', N'Tagline', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[HeroContents]'))
        SET IDENTITY_INSERT [HeroContents] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261123080038_AddAdmissionApplicationAndHeroContentSeed'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261123080038_AddAdmissionApplicationAndHeroContentSeed', N'10.0.15');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261123092543_AddSampleSeedData'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'Duration', N'Eligibility', N'ImagePath', N'IsActive', N'Name', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Courses]'))
        SET IDENTITY_INSERT [Courses] ON;
    EXEC(N'INSERT INTO [Courses] ([Id], [CreatedAt], [Description], [DisplayOrder], [Duration], [Eligibility], [ImagePath], [IsActive], [Name], [UpdatedAt])
    VALUES (1, ''2024-01-01T00:00:00.0000000'', N''Two-year postgraduate program covering print, electronic, and digital media with practical training in reporting, editing, and production.'', 1, N''2 Years'', N''Bachelor''''s degree in any discipline with 50% marks'', NULL, CAST(1 AS bit), N''M.A. in Journalism and Mass Communication'', NULL),
    (2, ''2024-01-01T00:00:00.0000000'', N''Doctoral program for advanced research in media studies, communication theory, and journalism practices.'', 2, N''3-5 Years'', N''Master''''s degree in Mass Communication with 55% marks'', NULL, CAST(1 AS bit), N''Ph.D. in Mass Communication'', NULL),
    (3, ''2024-01-01T00:00:00.0000000'', N''One-year diploma program focusing on digital content creation, social media management, and online journalism.'', 3, N''1 Year'', N''Bachelor''''s degree in any discipline'', NULL, CAST(1 AS bit), N''PG Diploma in Digital Media'', NULL)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'Duration', N'Eligibility', N'ImagePath', N'IsActive', N'Name', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Courses]'))
        SET IDENTITY_INSERT [Courses] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261123092543_AddSampleSeedData'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'EventDate', N'ImagePath', N'IsActive', N'Title', N'UpdatedAt', N'Venue') AND [object_id] = OBJECT_ID(N'[EventItems]'))
        SET IDENTITY_INSERT [EventItems] ON;
    EXEC(N'INSERT INTO [EventItems] ([Id], [CreatedAt], [Description], [DisplayOrder], [EventDate], [ImagePath], [IsActive], [Title], [UpdatedAt], [Venue])
    VALUES (1, ''2024-11-01T00:00:00.0000000'', N''Join us for the annual media festival featuring competitions, workshops, and networking opportunities with industry professionals.'', 1, ''2024-12-15T00:00:00.0000000'', NULL, CAST(1 AS bit), N''Annual Media Festival 2026'', NULL, N''SJMC Campus, AKU Patna''),
    (2, ''2024-11-05T00:00:00.0000000'', N''Showcase of best photographs by SJMC students covering various themes from campus life to social issues.'', 2, ''2024-12-10T00:00:00.0000000'', NULL, CAST(1 AS bit), N''Photography Exhibition'', NULL, N''Media Center, SJMC'')');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'EventDate', N'ImagePath', N'IsActive', N'Title', N'UpdatedAt', N'Venue') AND [object_id] = OBJECT_ID(N'[EventItems]'))
        SET IDENTITY_INSERT [EventItems] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261123092543_AddSampleSeedData'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'ImagePath', N'IsActive', N'PublishDate', N'Title', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[NewsItems]'))
        SET IDENTITY_INSERT [NewsItems] ON;
    EXEC(N'INSERT INTO [NewsItems] ([Id], [CreatedAt], [Description], [DisplayOrder], [ImagePath], [IsActive], [PublishDate], [Title], [UpdatedAt])
    VALUES (1, ''2024-11-20T00:00:00.0000000'', N''SJMC Aryabhatta Knowledge University Patna announces admission for M.A. in Journalism and Mass Communication for the academic session 2026-28. Apply online through AKU admission portal.'', 1, NULL, CAST(1 AS bit), ''2024-11-20T00:00:00.0000000'', N''Admission Open for M.A. Journalism 2026'', NULL),
    (2, ''2024-11-15T00:00:00.0000000'', N''A two-day workshop on Digital Journalism and New Media trends organized by SJMC in collaboration with leading media houses.'', 2, NULL, CAST(1 AS bit), ''2024-11-15T00:00:00.0000000'', N''Media Workshop on Digital Journalism'', NULL),
    (3, ''2024-11-10T00:00:00.0000000'', N''Renowned journalist from national media house delivered guest lecture on ''''Challenges in Modern Journalism'''' to SJMC students.'', 3, NULL, CAST(1 AS bit), ''2024-11-10T00:00:00.0000000'', N''Guest Lecture by Senior Journalist'', NULL)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'DisplayOrder', N'ImagePath', N'IsActive', N'PublishDate', N'Title', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[NewsItems]'))
        SET IDENTITY_INSERT [NewsItems] OFF;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261123092543_AddSampleSeedData'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261123092543_AddSampleSeedData', N'10.0.15');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205065517_AddGalleryAlbums'
)
BEGIN
    CREATE TABLE [GalleryAlbums] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(200) NOT NULL,
        [Category] nvarchar(100) NULL,
        [Description] nvarchar(max) NULL,
        [CoverImagePath] nvarchar(max) NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_GalleryAlbums] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205065517_AddGalleryAlbums'
)
BEGIN
    CREATE TABLE [GalleryAlbumPhotos] (
        [Id] int NOT NULL IDENTITY,
        [AlbumId] int NOT NULL,
        [ImagePath] nvarchar(max) NOT NULL,
        [OriginalFileName] nvarchar(255) NULL,
        [StoredFileName] nvarchar(255) NULL,
        [AltText] nvarchar(500) NULL,
        [UploadedDate] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_GalleryAlbumPhotos] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_GalleryAlbumPhotos_GalleryAlbums_AlbumId] FOREIGN KEY ([AlbumId]) REFERENCES [GalleryAlbums] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205065517_AddGalleryAlbums'
)
BEGIN
    CREATE INDEX [IX_GalleryAlbumPhotos_AlbumId] ON [GalleryAlbumPhotos] ([AlbumId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261205065517_AddGalleryAlbums'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261205065517_AddGalleryAlbums', N'10.0.15');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261207075529_AddGalleryAlbumEventDate'
)
BEGIN
    ALTER TABLE [GalleryAlbums] ADD [EventDate] datetime2 NULL;
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261207075529_AddGalleryAlbumEventDate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261207075529_AddGalleryAlbumEventDate', N'10.0.15');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [CacheVersions] (
        [Id] int NOT NULL IDENTITY,
        [EntityType] nvarchar(100) NOT NULL,
        [EntityId] int NOT NULL,
        [Version] nvarchar(64) NOT NULL,
        [LastUpdated] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_CacheVersions] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [ChatbotAnalytics] (
        [Id] int NOT NULL IDENTITY,
        [AnalyticsDate] datetime2 NOT NULL,
        [TotalQuestions] int NOT NULL,
        [DatabaseAnswers] int NOT NULL,
        [PdfAnswers] int NOT NULL,
        [CacheHits] int NOT NULL,
        [CacheMisses] int NOT NULL,
        [GeminiRequests] int NOT NULL,
        [GeminiInputTokens] int NOT NULL,
        [GeminiOutputTokens] int NOT NULL,
        [TavilySearches] int NOT NULL,
        [TavilyCreditsUsed] int NOT NULL,
        [ApiErrors] int NOT NULL,
        [AverageResponseTimeMs] float NOT NULL,
        [PendingPdfApprovals] int NOT NULL,
        [RejectedPdfDocuments] int NOT NULL,
        [IncorrectAnswerReports] int NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_ChatbotAnalytics] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [ChatHistories] (
        [Id] int NOT NULL IDENTITY,
        [SessionId] nvarchar(100) NOT NULL,
        [UserQuestion] nvarchar(1000) NOT NULL,
        [BotAnswer] nvarchar(max) NOT NULL,
        [AnswerSource] int NOT NULL,
        [SourceDetails] nvarchar(max) NULL,
        [ResponseTimeMs] int NULL,
        [UserIp] nvarchar(45) NULL,
        [UserAgent] nvarchar(500) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_ChatHistories] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [Documents] (
        [Id] int NOT NULL IDENTITY,
        [Title] nvarchar(300) NOT NULL,
        [OriginalFileName] nvarchar(255) NOT NULL,
        [StoredFileName] nvarchar(255) NOT NULL,
        [FilePath] nvarchar(max) NOT NULL,
        [ContentHash] nvarchar(64) NOT NULL,
        [TotalPages] int NOT NULL,
        [FileSize] bigint NOT NULL,
        [ApprovedAt] datetime2 NULL,
        [ApprovedBy] nvarchar(100) NULL,
        [IsApproved] bit NOT NULL,
        [IsSuperseded] bit NOT NULL,
        [SupersededById] int NULL,
        [VerificationStatus] int NOT NULL,
        [RejectionReason] nvarchar(500) NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_Documents] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Documents_Documents_SupersededById] FOREIGN KEY ([SupersededById]) REFERENCES [Documents] ([Id]) ON DELETE NO ACTION
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [TokenUsages] (
        [Id] int NOT NULL IDENTITY,
        [Service] nvarchar(50) NOT NULL,
        [Model] nvarchar(100) NULL,
        [InputTokens] int NOT NULL,
        [OutputTokens] int NOT NULL,
        [TotalTokens] int NOT NULL,
        [EstimatedCost] decimal(18,6) NOT NULL,
        [UsageDate] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_TokenUsages] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [DocumentChunks] (
        [Id] int NOT NULL IDENTITY,
        [DocumentId] int NOT NULL,
        [PageNumber] int NOT NULL,
        [ChunkText] nvarchar(max) NOT NULL,
        [ChunkIndex] int NOT NULL,
        [StartPosition] int NOT NULL,
        [EndPosition] int NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_DocumentChunks] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_DocumentChunks_Documents_DocumentId] FOREIGN KEY ([DocumentId]) REFERENCES [Documents] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [DocumentPages] (
        [Id] int NOT NULL IDENTITY,
        [DocumentId] int NOT NULL,
        [PageNumber] int NOT NULL,
        [ExtractedText] nvarchar(max) NOT NULL,
        [CorrectedText] nvarchar(max) NULL,
        [IsScanned] bit NOT NULL,
        [OcrConfidence] real NULL,
        [VerifiedAt] datetime2 NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_DocumentPages] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_DocumentPages_Documents_DocumentId] FOREIGN KEY ([DocumentId]) REFERENCES [Documents] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE TABLE [DocumentVerifications] (
        [Id] int NOT NULL IDENTITY,
        [DocumentId] int NOT NULL,
        [VerifiedBy] nvarchar(100) NOT NULL,
        [PreviousStatus] int NOT NULL,
        [NewStatus] int NOT NULL,
        [Remarks] nvarchar(1000) NULL,
        [VerifiedAt] datetime2 NOT NULL,
        [DisplayOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NULL,
        CONSTRAINT [PK_DocumentVerifications] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_DocumentVerifications_Documents_DocumentId] FOREIGN KEY ([DocumentId]) REFERENCES [Documents] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE UNIQUE INDEX [IX_CacheVersions_EntityType_EntityId] ON [CacheVersions] ([EntityType], [EntityId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ChatbotAnalytics_AnalyticsDate] ON [ChatbotAnalytics] ([AnalyticsDate]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_ChatHistories_CreatedAt] ON [ChatHistories] ([CreatedAt]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_ChatHistories_SessionId] ON [ChatHistories] ([SessionId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_DocumentChunks_DocumentId_PageNumber] ON [DocumentChunks] ([DocumentId], [PageNumber]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_DocumentPages_DocumentId_PageNumber] ON [DocumentPages] ([DocumentId], [PageNumber]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_Documents_ContentHash] ON [Documents] ([ContentHash]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_Documents_IsApproved] ON [Documents] ([IsApproved]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_Documents_SupersededById] ON [Documents] ([SupersededById]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_Documents_VerificationStatus] ON [Documents] ([VerificationStatus]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_DocumentVerifications_DocumentId_VerifiedAt] ON [DocumentVerifications] ([DocumentId], [VerifiedAt]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    CREATE INDEX [IX_TokenUsages_UsageDate] ON [TokenUsages] ([UsageDate]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261211074554_AddChatbotAiTables'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261211074554_AddChatbotAiTables', N'10.0.15');
END;

COMMIT;
GO

