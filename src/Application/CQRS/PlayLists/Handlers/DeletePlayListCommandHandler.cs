using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.PlayLists.Commands;
using Application.Helpers;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.PlayLists.Handlers
{
    public class DeletePlayListCommandHandler : IRequestHandler<DeletePlayListCommand, ApiResponse<Unit>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;

        public DeletePlayListCommandHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
        }

        public async Task<ApiResponse<Unit>> Handle(DeletePlayListCommand request, CancellationToken cancellationToken)
        {
            var userId = _userAccessorService.User.Id;

            var playList = await _unitOfWork.GetQueryable<PlayList>()
                .FirstOrDefaultAsync(p => p.Id == request.Id && p.UserId == userId, cancellationToken);

            if (playList == null)
            {
                return null;
            }

            _unitOfWork.Delete(playList);

            await _unitOfWork.SaveChangesAsync();

            return ApiResponse<Unit>.Success(Unit.Value);
        }
    }
}
