using Application.CQRS.PlayLists.Commands;
using Application.Helpers;
using FluentValidation;

namespace Application.Validators.PlayLists
{
    public class CreatePlayListValidator : AbstractValidator<CreatePlayListCommand>
    {
        public CreatePlayListValidator() 
        {
            RuleFor(x => x.PlayList.Name)
                .NotEmpty()
                .WithState(x => ApiResponse<bool>.Failure(new Exception("Name is required")));
        }
    }
}
