using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.Tracks.Commands;
using Application.Helpers;
using AutoMapper;
using MediatR;
using Models;

namespace Application.CQRS.Tracks.Handlers
{
    public class CreateTrackCommandHandler : IRequestHandler<CreateTrackCommand, ApiResponse<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;
        private readonly IMapper _mapper;

        public CreateTrackCommandHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService, 
            IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
            _mapper = mapper;
        }

        public async Task<ApiResponse<bool>> Handle(CreateTrackCommand request, CancellationToken cancellationToken)
        {
            var filesError = await TrackFilesGuard.GetErrorAsync(_unitOfWork, 
                request.CreateTrackDto.Id, 
                request.CreateTrackDto.AudioId, 
                request.CreateTrackDto.PosterId, 
                cancellationToken);

            if (filesError != null)
            {
                return ApiResponse<bool>.Failure(new Exception(filesError));
            }

            request.CreateTrackDto.UserId = _userAccessorService.User.Id;

            await _unitOfWork.AddAsync(_mapper.Map<Track>(request.CreateTrackDto));
            await _unitOfWork.SaveChangesAsync();

            return ApiResponse<bool>.Success(true);
        }
    }
}
