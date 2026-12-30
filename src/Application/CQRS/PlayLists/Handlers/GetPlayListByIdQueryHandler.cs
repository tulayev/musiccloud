using Application.Common.Interfaces.Repository;
using Application.Common.Interfaces.Users;
using Application.CQRS.PlayLists.Queries;
using Application.DTOs.PlayLists;
using Application.Helpers;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Models;

namespace Application.CQRS.PlayLists.Handlers
{
    public class GetPlayListByIdQueryHandler : IRequestHandler<GetPlayListByIdQuery, ApiResponse<PlayListDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;
        private readonly IMapper _mapper;

        public GetPlayListByIdQueryHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService, 
            IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
            _mapper = mapper;
        }

        public async Task<ApiResponse<PlayListDto>> Handle(GetPlayListByIdQuery request, CancellationToken cancellationToken)
        {
            var userId = _userAccessorService.User.Id;

            var playList = await _unitOfWork.GetQueryable<PlayList>()
                .Where(p => p.UserId == userId)
                .ProjectTo<PlayListDto>(_mapper.ConfigurationProvider)
                .FirstOrDefaultAsync(x => x.Id == request.Id, cancellationToken);

            return ApiResponse<PlayListDto>.Success(playList);
        }
    }
}