using Application.Helpers;
using MediatR;

namespace Application.CQRS.PlayLists.Commands
{
    public record RemoveTrackFromPlayListCommand(Guid PlayListId, Guid TrackId) : IRequest<ApiResponse<bool>>;
}
