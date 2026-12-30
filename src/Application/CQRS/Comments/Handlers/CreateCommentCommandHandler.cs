using Application.Common.Interfaces.Repository;
using Application.CQRS.Comments.Commands;
using Application.DTOs.Comments;
using Application.Helpers;
using Application.Hubs;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.Comments.Handlers
{
    public class CreateCommentCommandHandler : IRequestHandler<CreateCommentCommand, ApiResponse<CommentDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly IHubContext<ChatHub> _hubContext;

        public CreateCommentCommandHandler(IUnitOfWork unitOfWork, 
            IMapper mapper, 
            IHubContext<ChatHub> hubContext)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _hubContext = hubContext;
        }

        public async Task<ApiResponse<CommentDto>> Handle(CreateCommentCommand command, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(command.Body))
            {
                return ApiResponse<CommentDto>.Failure(new Exception("Комментарий не может быть пустым"));
            }

            var tracksCount = await _unitOfWork.GetQueryable<Track>()
                .Where(t => t.Id == command.TrackId)
                .CountAsync(cancellationToken);

            if (tracksCount == 0)
            {
                return ApiResponse<CommentDto>.Failure(new Exception("Трек не найден"));
            }

            var comment = new Comment
            {
                AuthorId = command.AuthorId,
                TrackId = command.TrackId,
                Body = command.Body.Trim()
            };

            await _unitOfWork.AddAsync(comment);

            await _unitOfWork.SaveChangesAsync();

            // Re-read through the projection: the DTO needs the author's name and image.
            var commentDto = await _unitOfWork.GetQueryable<Comment>()
                .Where(c => c.Id == comment.Id)
                .ProjectTo<CommentDto>(_mapper.ConfigurationProvider)
                .FirstAsync(cancellationToken);

            await _hubContext.Clients.Group(ChatHub.GroupName(comment.TrackId))
                .SendAsync("ReceiveComment", commentDto, cancellationToken);

            return ApiResponse<CommentDto>.Success(commentDto);
        }
    }
}
