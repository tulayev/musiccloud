using Application.CQRS.Comments.Commands;
using Application.CQRS.Comments.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Application.Hubs
{
    public class ChatHub : Hub
    {
        private readonly IMediator _mediator;

        public ChatHub(IMediator mediator)
        {
            _mediator = mediator;
        }

        public static string GroupName(Guid trackId) => trackId.ToString();

        public override async Task OnConnectedAsync()
        {
            await base.OnConnectedAsync();

            if (!Guid.TryParse(Context.GetHttpContext()?.Request.Query["trackId"], out var trackId))
            {
                Context.Abort();
                return;
            }

            await Groups.AddToGroupAsync(Context.ConnectionId, GroupName(trackId));

            var comments = await _mediator.Send(new GetCommentsQuery(trackId));
            await Clients.Caller.SendAsync("LoadComments", comments.Value);
        }

        [Authorize]
        public async Task SendComment(Guid trackId, string body)
        {
            var result = await _mediator.Send(new CreateCommentCommand(trackId, body, Context.UserIdentifier));

            if (!result.IsSuccess)
            {
                throw new HubException(result.Error.Message);
            }
        }

        [Authorize]
        public async Task DeleteComment(int id)
        {
            var result = await _mediator.Send(new DeleteCommentCommand(id, Context.UserIdentifier));

            if (!result.IsSuccess)
            {
                throw new HubException(result.Error.Message);
            }
        }
    }
}
