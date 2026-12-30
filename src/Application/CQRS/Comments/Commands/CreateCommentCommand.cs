using Application.DTOs.Comments;
using Application.Helpers;
using MediatR;

namespace Application.CQRS.Comments.Commands
{
    // AuthorId is passed in by the hub: HttpContext (and so IUserAccessorService) isn't reliable inside SignalR calls.
    public record CreateCommentCommand(Guid TrackId, string Body, string AuthorId) : IRequest<ApiResponse<CommentDto>>;
}
