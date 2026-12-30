using Application.CQRS.Tracks.Commands;
using Application.Helpers;
using FluentValidation;

namespace Application.Validators.Tracks
{
    public class UpdateTrackValidator : AbstractValidator<UpdateTrackCommand>
    {
        public UpdateTrackValidator() 
        {
            RuleFor(x => x.UpdateTrackDto.Title)
                .NotEmpty()
                .WithState(x => ApiResponse<bool>.Failure(new Exception("Title is required")));

            RuleFor(x => x.UpdateTrackDto.Author)
                .NotEmpty()
                .WithState(x => ApiResponse<bool>.Failure(new Exception("Author is required")));
        }
    }
}
