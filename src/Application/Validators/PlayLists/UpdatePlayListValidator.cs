using Application.CQRS.PlayLists.Commands;
using Application.Helpers;
using FluentValidation;

namespace Application.Validators.PlayLists
{
    public class UpdatePlayListValidator : AbstractValidator<UpdatePlayListCommand>
    {
        public UpdatePlayListValidator() 
        {
            RuleFor(x => x.PlayList.Name)
                .NotEmpty()
                .WithState(x => ApiResponse<bool>.Failure(new Exception("Name is required")));
        }
    }
}
