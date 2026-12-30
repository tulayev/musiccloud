using API.Extensions;
using API.Middleware;
using Application;
using Application.Hubs;
using Infrastructure;
using Infrastructure.Services.Files;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc.Authorization;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.FileProviders;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers(options => 
{
    var policy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build();
    options.Filters.Add(new AuthorizeFilter(policy));
});

builder.Services
    .AddInfrastructure(builder.Configuration)
    .AddApplication()
    .AddAppServices(builder.Configuration);


var app = await builder.Build().MigrateDatabaseAsync();

app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Files uploaded through LocalFileAccessorService (when Cloudinary is not configured).
var uploadsRoot = LocalFileAccessorService.ResolveRoot(app.Configuration, app.Environment.ContentRootPath);
Directory.CreateDirectory(uploadsRoot);

var contentTypes = new FileExtensionContentTypeProvider();
contentTypes.Mappings[".flac"] = "audio/flac";
contentTypes.Mappings[".ogg"] = "audio/ogg";

app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsRoot),
    RequestPath = LocalFileAccessorService.RequestPath,
    ContentTypeProvider = contentTypes,
    OnPrepareResponse = ctx => ctx.Context.Response.Headers["X-Content-Type-Options"] = "nosniff"
});

app.UseRouting();

app.UseCors("Cors");

app.UseAuthentication();

app.UseAuthorization();

app.UseEndpoints(endpoints => 
{
    endpoints.MapControllers();
    endpoints.MapHub<ChatHub>("/chat");
});

app.Run();
