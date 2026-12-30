using Application.CQRS.Files.Commands;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    public class FilesController : BaseApiController
    {
        private const long MaxFileSize = 100 * 1024 * 1024;

        [HttpPost]
        [RequestSizeLimit(MaxFileSize)]
        [RequestFormLimits(MultipartBodyLengthLimit = MaxFileSize)]
        public async Task<IActionResult> Upload([FromForm] UploadFileCommand command)
        {
            return HandleResponse(await Mediator.Send(command));
        }
    }
}