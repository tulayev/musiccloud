using Application.Common.Interfaces.Repository;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.Helpers
{
    /// <summary>
    /// File ids come from the client. A file may belong to one track only, otherwise
    /// deleting a track would also delete a file that someone else's track is using.
    /// </summary>
    public static class TrackFilesGuard
    {
        /// <returns>An error message, or null when the files can be attached to the track.</returns>
        public static async Task<string> GetErrorAsync(IUnitOfWork unitOfWork, 
            Guid trackId, 
            int? audioId, 
            int? posterId, 
            CancellationToken cancellationToken)
        {
            return await CheckAsync(unitOfWork, trackId, audioId, FileTypes.IsAudio, "Аудиофайл", cancellationToken)
                ?? await CheckAsync(unitOfWork, trackId, posterId, FileTypes.IsImage, "Постер", cancellationToken);
        }

        private static async Task<string> CheckAsync(IUnitOfWork unitOfWork, 
            Guid trackId, 
            int? fileId, 
            Func<string, bool> isExpectedType, 
            string label, 
            CancellationToken cancellationToken)
        {
            if (fileId == null)
            {
                return null;
            }

            var file = await unitOfWork.GetQueryable<AppFile>()
                .FirstOrDefaultAsync(f => f.Id == fileId, cancellationToken);

            if (file == null)
            {
                return $"{label} не найден";
            }

            if (!isExpectedType(file.Url))
            {
                return $"{label}: неподдерживаемый формат";
            }

            var isUsed = await unitOfWork.GetQueryable<Track>()
                .AnyAsync(t => t.Id != trackId && (t.AudioId == fileId || t.PosterId == fileId), cancellationToken);

            return isUsed ? $"{label} уже используется в другом треке" : null;
        }
    }
}
