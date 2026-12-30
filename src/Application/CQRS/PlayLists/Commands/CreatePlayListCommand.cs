using Application.Helpers;
using MediatR;
using Application.DTOs.PlayLists;

namespace Application.CQRS.PlayLists.Commands
{
    public record CreatePlayListCommand(PlayListFormDto PlayList) : IRequest<ApiResponse<bool>>;
}
