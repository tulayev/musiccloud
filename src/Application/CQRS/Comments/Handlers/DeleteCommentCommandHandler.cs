using Application.Common.Interfaces.Repository;
using Application.CQRS.Comments.Commands;
using Application.Helpers;
using Application.Hubs;
using MediatR;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.Comments.Handlers
{
    public class DeleteCommentCommandHandler : IRequestHandler<DeleteCommentCommand, ApiResponse<bool>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IHubContext<ChatHub> _hubContext;

        public DeleteCommentCommandHandler(IUnitOfWork unitOfWork, IHubContext<ChatHub> hubContext)
        {
            _unitOfWork = unitOfWork;
            _hubContext = hubContext;
        }

        public async Task<ApiResponse<bool>> Handle(DeleteCommentCommand command, CancellationToken cancellationToken)
        {
            var comment = await _unitOfWork.GetQueryable<Comment>()
                .FirstOrDefaultAsync(c => c.Id == command.Id && c.AuthorId == command.AuthorId, cancellationToken);

            if (comment == null)
            {
                return ApiResponse<bool>.Failure(new Exception("Комментарий не найден"));
            }

            _unitOfWork.Delete(comment);
            await _unitOfWork.SaveChangesAsync();

            await _hubContext.Clients.Group(ChatHub.GroupName(comment.TrackId))
                .SendAsync("DeleteComment", comment.Id, cancellationToken);

            return ApiResponse<bool>.Success(true);
        }
    }
}
