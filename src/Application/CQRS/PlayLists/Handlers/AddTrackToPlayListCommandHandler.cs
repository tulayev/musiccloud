using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.PlayLists.Commands;
using Application.Helpers;
using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.PlayLists.Handlers
{
    public class AddTrackToPlayListCommandHandler : IRequestHandler<AddTrackToPlayListCommand, ApiResponse<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;
        private readonly IMapper _mapper;

        public AddTrackToPlayListCommandHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService, 
            IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
            _mapper = mapper;
        }

        public async Task<ApiResponse<bool>> Handle(AddTrackToPlayListCommand request, CancellationToken cancellationToken)
        {
            var dto = request.AddTrackToPlayListDTO;
            var userId = _userAccessorService.User.Id;

            if (!await _unitOfWork.GetQueryable<PlayList>()
                .AnyAsync(p => p.Id == dto.PlayListId && p.UserId == userId, cancellationToken))
            {
                return ApiResponse<bool>.Failure(new Exception("Плейлист не найден"));
            }

            if (!await _unitOfWork.GetQueryable<Track>().AnyAsync(t => t.Id == dto.TrackId, cancellationToken))
            {
                return ApiResponse<bool>.Failure(new Exception("Трек не найден"));
            }

            if (await _unitOfWork.GetQueryable<PlayListTrack>()
                .AnyAsync(x => x.PlayListId == dto.PlayListId && x.TrackId == dto.TrackId, cancellationToken))
            {
                return ApiResponse<bool>.Failure(new Exception("Трек уже есть в этом плейлисте"));
            }

            await _unitOfWork.AddAsync(_mapper.Map<PlayListTrack>(dto));
            await _unitOfWork.SaveChangesAsync();

            return ApiResponse<bool>.Success(true);
        }
    }
}
