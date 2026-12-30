using Application.Common.Interfaces.Files;
using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.Tracks.Commands;
using Application.Helpers;
using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.Tracks.Handlers
{
    public class UpdateTrackCommandHandler : IRequestHandler<UpdateTrackCommand, ApiResponse<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;
        private readonly IFileAccessorService _fileAccessorService;
        private readonly IMapper _mapper;

        public UpdateTrackCommandHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService, 
            IFileAccessorService fileAccessorService, 
            IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
            _fileAccessorService = fileAccessorService;
            _mapper = mapper;
        }

        public async Task<ApiResponse<bool>> Handle(UpdateTrackCommand request, CancellationToken cancellationToken)
        {
            var track = await _unitOfWork.GetQueryable<Track>()
                .Include(t => t.Poster)
                .Include(t => t.Audio)
                .FirstOrDefaultAsync(t => t.Id == request.UpdateTrackDto.Id, cancellationToken);

            if (track == null)
            {
                return ApiResponse<bool>.Failure(new Exception("Трек не найден"));
            }

            if (track.UserId != _userAccessorService.User.Id)
            {
                return ApiResponse<bool>.Failure(new Exception("Можно изменять только свои треки"));
            }

            var dto = request.UpdateTrackDto;

            var filesError = await TrackFilesGuard.GetErrorAsync(_unitOfWork, 
                track.Id, 
                dto.AudioId, 
                dto.PosterId, 
                cancellationToken);

            if (filesError != null)
            {
                return ApiResponse<bool>.Failure(new Exception(filesError));
            }

            var replacedFiles = new List<AppFile>();

            if (dto.AudioId != null && dto.AudioId != track.AudioId)
            {
                replacedFiles.Add(track.Audio);
                track.AudioId = dto.AudioId;
            }

            if (dto.PosterId != null && dto.PosterId != track.PosterId)
            {
                replacedFiles.Add(track.Poster);
                track.PosterId = dto.PosterId;
            }

            replacedFiles.RemoveAll(f => f == null);

            _mapper.Map(dto, track);
            _unitOfWork.DeleteRange<AppFile>(replacedFiles);
            await _unitOfWork.SaveChangesAsync();

            foreach (var file in replacedFiles)
            {
                await _fileAccessorService.DeleteFile(file);
            }

            return ApiResponse<bool>.Success(true);
        }
    }
}
