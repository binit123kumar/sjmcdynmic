BEGIN TRANSACTION;
ALTER TABLE [GalleryAlbums] ADD [EventDate] datetime2 NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261207075529_AddGalleryAlbumEventDate', N'10.0.15');

COMMIT;
GO

