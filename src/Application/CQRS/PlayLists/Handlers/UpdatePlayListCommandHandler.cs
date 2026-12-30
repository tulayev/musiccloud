using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.PlayLists.Commands;
using Application.Helpers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.PlayLists.Handlers
{
    public class UpdatePlayListCommandHandler : IRequestHandler<UpdatePlayListCommand, ApiResponse<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;

        public UpdatePlayListCommandHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
        }

        public async Task<ApiResponse<bool>> Handle(UpdatePlayListCommand request, CancellationToken cancellationToken)
        {
            var userId = _userAccessorService.User.Id;

            var playList = await _unitOfWork.GetQueryable<PlayList>()
                .FirstOrDefaultAsync(p => p.Id == request.PlayList.Id && p.UserId == userId, cancellationToken);

            if (playList == null)
            {
                return null;
            }

            playList.Name = request.PlayList.Name.Trim();

            await _unitOfWork.SaveChangesAsync();

            return ApiResponse<bool>.Success(true);
        }
    }
}
