using Application.DTOs.Users;

using Application.DTOs.Tracks;

namespace Application.DTOs.PlayLists
{
    public class PlayListDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public AccountDto Owner { get; set; }
        public List<TrackDto> Tracks { get; set; }
    }
}
