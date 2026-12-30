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
    public class GetPlayListsQueryHandler : IRequestHandler<GetPlayListsQuery, ApiResponse<List<PlayListDto>>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserAccessorService _userAccessorService;
        private readonly IMapper _mapper;

        public GetPlayListsQueryHandler(IUnitOfWork unitOfWork, 
            IUserAccessorService userAccessorService, 
            IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _userAccessorService = userAccessorService;
            _mapper = mapper;
        }

        public async Task<ApiResponse<List<PlayListDto>>> Handle(GetPlayListsQuery request, CancellationToken cancellationToken)
        {
            var userId = _userAccessorService.User.Id;

            var userPlayLists = await _unitOfWork.GetQueryable<PlayList>()
                .Where(p => p.UserId == userId)
                .OrderBy(p => p.Name)
                .ProjectTo<PlayListDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);

            return ApiResponse<List<PlayListDto>>.Success(userPlayLists);
        }
    }
}