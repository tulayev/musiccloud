using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.PlayLists.Commands;
using Application.Helpers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.PlayLists.Handlers
{
    public class RemoveTrackFromPlayListCommandHandler : IRequestHandler<RemoveTrackFromPlayListCommand, ApiResponse<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;

        public RemoveTrackFromPlayListCommandHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
        }

        public async Task<ApiResponse<bool>> Handle(RemoveTrackFromPlayListCommand request, CancellationToken cancellationToken)
        {
            var userId = _userAccessorService.User.Id;

            var items = await _unitOfWork.GetQueryable<PlayListTrack>()
                .Where(x => x.PlayListId == request.PlayListId 
                    && x.TrackId == request.TrackId 
                    && x.PlayList.UserId == userId)
                .ToListAsync(cancellationToken);

            if (items.Count == 0)
            {
                return ApiResponse<bool>.Failure(new Exception("Трек не найден в плейлисте"));
            }

            _unitOfWork.DeleteRange<PlayListTrack>(items);
            await _unitOfWork.SaveChangesAsync();

            return ApiResponse<bool>.Success(true);
        }
    }
}
