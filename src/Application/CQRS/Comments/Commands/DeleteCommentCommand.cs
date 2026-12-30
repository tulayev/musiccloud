using Application.Helpers;
using MediatR;

namespace Application.CQRS.Comments.Commands
{
    public record DeleteCommentCommand(int Id, string AuthorId) : IRequest<ApiResponse<bool>>;
}
