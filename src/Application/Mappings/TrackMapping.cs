using Application.DTOs.Tracks;
using AutoMapper;
using Models;

namespace Application.Mappings
{
    public class TrackMapping : Profile
    {
        public TrackMapping()
        {
            CreateMap<Track, TrackDto>()
                .ForMember(d => d.Uploader, o => o.MapFrom(s => s.User));

            CreateMap<CreateTrackDto, Track>();

            // Files are optional on update, the handler applies them.
            CreateMap<UpdateTrackDto, Track>()
                .ForMember(d => d.PosterId, o => o.Ignore())
                .ForMember(d => d.AudioId, o => o.Ignore());
        }
    }
}
