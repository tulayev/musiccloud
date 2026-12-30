using Application.Helpers;
using MediatR;
using Application.DTOs.PlayLists;

namespace Application.CQRS.PlayLists.Commands
{
    public record UpdatePlayListCommand(PlayListFormDto PlayList) : IRequest<ApiResponse<bool>>;
}
