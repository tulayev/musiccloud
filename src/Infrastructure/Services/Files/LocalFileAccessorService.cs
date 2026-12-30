using Application.Common.Interfaces.Files;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Models;

namespace Infrastructure.Services.Files
{
    /// <summary>
    /// Stores files on disk. Used when Cloudinary credentials are not configured.
    /// The API serves the folder at <see cref="RequestPath"/>.
    /// </summary>
    public class LocalFileAccessorService : IFileAccessorService
    {
        public const string RequestPath = "/uploads";

        private readonly string _root;

        public LocalFileAccessorService(IConfiguration config, IHostEnvironment env)
        {
            _root = ResolveRoot(config, env.ContentRootPath);
        }

        public static string ResolveRoot(IConfiguration config, string contentRoot)
        {
            var path = config["LocalStorage:Path"];

            return Path.GetFullPath(Path.Combine(contentRoot, string.IsNullOrWhiteSpace(path) ? "uploads" : path));
        }

        public async Task<FileUploadResult> AddFile(Stream stream, string filename)
        {
            Directory.CreateDirectory(_root);

            // The client-supplied name is never used as a path, only its (already validated) extension.
            var name = $"{Guid.NewGuid():N}{Path.GetExtension(filename).ToLowerInvariant()}";

            await using var target = File.Create(Path.Combine(_root, name));
            await stream.CopyToAsync(target);

            return new FileUploadResult(name, $"{RequestPath}/{name}");
        }

        public Task DeleteFile(AppFile file)
        {
            File.Delete(Path.Combine(_root, Path.GetFileName(file.PublicId)));

            return Task.CompletedTask;
        }
    }
}
