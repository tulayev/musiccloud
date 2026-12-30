using Application.Common.Interfaces.Files;
using Application.Helpers;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Options;
using Models;

namespace Infrastructure.Services.Files
{
    public class CloudinarySettings
    {
        public string CloudName { get; set; } = null!;
        public string ApiKey { get; set; } = null!;
        public string ApiSecret { get; set; } = null!;
    }

    public class FileAccessorService : IFileAccessorService
    {
        private readonly Cloudinary _cloudinary;

        public FileAccessorService(IOptions<CloudinarySettings> config)
        {
            var account = new Account(
                config.Value.CloudName,
                config.Value.ApiKey,
                config.Value.ApiSecret
            );

            _cloudinary = new Cloudinary(account);
        }

        public async Task<FileUploadResult> AddFile(Stream stream, string filename)
        {
            var uploadResult = FileTypes.IsAudio(filename)
                ? await UploadAudio(stream, filename)
                : await UploadImage(stream, filename);

            if (uploadResult.Error != null)
            {
                throw new Exception(uploadResult.Error.Message);
            }

            return new FileUploadResult(uploadResult.PublicId, uploadResult.SecureUrl.ToString());
        }

        public async Task DeleteFile(AppFile file)
        {
            // Cloudinary keeps audio under the "video" resource type and won't find it as an image.
            await _cloudinary.DestroyAsync(new DeletionParams(file.PublicId)
            {
                ResourceType = FileTypes.IsAudio(file.Url) ? ResourceType.Video : ResourceType.Image
            });
        }

        private async Task<RawUploadResult> UploadAudio(Stream stream, string filename)
        {
            return await _cloudinary.UploadAsync(new VideoUploadParams
            {
                File = new FileDescription(filename, stream)
            });
        }

        private async Task<RawUploadResult> UploadImage(Stream stream, string filename)
        {
            return await _cloudinary.UploadAsync(new ImageUploadParams
            {
                File = new FileDescription(filename, stream),
                Transformation = new Transformation().Height(500).Width(500).Crop("fill")
            });
        }
    }
}