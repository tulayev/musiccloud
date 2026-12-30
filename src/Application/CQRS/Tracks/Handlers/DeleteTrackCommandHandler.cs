using Application.Common.Interfaces.Files;
using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.Tracks.Commands;
using Application.Helpers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.Tracks.Handlers
{
    public class DeleteTrackCommandHandler : IRequestHandler<DeleteTrackCommand, ApiResponse<Unit>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;
        private readonly IFileAccessorService _fileAccessorService;

        public DeleteTrackCommandHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService, 
            IFileAccessorService fileAccessorService)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
            _fileAccessorService = fileAccessorService;
        }

        public async Task<ApiResponse<Unit>> Handle(DeleteTrackCommand request, CancellationToken cancellationToken)
        {
            var track = await _unitOfWork.GetQueryable<Track>()
                .Include(t => t.Poster)
                .Include(t => t.Audio)
                .FirstOrDefaultAsync(t => t.Id == request.Id, cancellationToken);

            if (track == null)
            {
                return null;
            }

            if (track.UserId != _userAccessorService.User.Id)
            {
                return ApiResponse<Unit>.Failure(new Exception("Можно удалять только свои треки"));
            }

            var files = new[] { track.Poster, track.Audio }.Where(f => f != null).ToList();

            _unitOfWork.Delete(track);
            _unitOfWork.DeleteRange<AppFile>(files);
            await _unitOfWork.SaveChangesAsync();

            // Only after the database commit, so a failed save never leaves a track without its files.
            foreach (var file in files)
            {
                await _fileAccessorService.DeleteFile(file);
            }

            return ApiResponse<Unit>.Success(Unit.Value);
        }
    }
}
