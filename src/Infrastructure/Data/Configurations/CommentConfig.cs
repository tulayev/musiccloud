using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Models;

namespace Infrastructure.Data.Configurations
{
    public class CommentConfig : IEntityTypeConfiguration<Comment>
    {
        public void Configure(EntityTypeBuilder<Comment> builder)
        {
            builder.HasOne(t => t.Track)
                .WithMany(c => c.Comments)
                .OnDelete(DeleteBehavior.Cascade);

            // SQLite drops DateTime.Kind, so without this the API returns UTC times with no "Z".
            builder.Property(c => c.CreatedAtUtc)
                .HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
        }
    }
}