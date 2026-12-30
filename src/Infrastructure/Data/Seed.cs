using Microsoft.EntityFrameworkCore;
using Models;

namespace Infrastructure.Data
{
    public static class Seed
    {
        public static void SeedInitialData(ModelBuilder builder) 
        {
            // HasData values must be constants: anything generated here (new GUIDs, a fresh password hash)
            // makes every new migration delete and re-create the seeded rows.
            string email = "jon@test.com";
            string username = "jon";

            var jon = new User
            {
                Id = "c69fdcff-542a-48be-ac3f-3a37afe2fada",
                DisplayName = username[0].ToString().ToUpper() + username.Substring(1),
                UserName = username,
                Email = email,
                EmailConfirmed = false,
                NormalizedEmail = email.ToUpper(),
                NormalizedUserName = username.ToUpper(),
                SecurityStamp = "544C5FAB-1111-471A-A79B-3A8E74708AA7",
                ConcurrencyStamp = "be6add61-4892-4a7b-aff9-b49a8a71912d",
                // Pa$$w0rd
                PasswordHash = "AQAAAAEAACcQAAAAEJwkHzc1Ilgze5wRBrwV1Wy5CbYOXAcjnHUV95rl+FC7lbOSu4FFhdE+MaN7kmQr/Q==",
            };

            builder.Entity<User>().HasData(jon);

            var tracks = new List<Track>
            {
                new Track
                {
                    Id = new Guid("b3e93183-22ea-43ee-b16a-f30eec15c6b3"),
                    Title = "Byte",
                    Author = "Martin Garrix & Brooks",
                    Genre = "ElectroHouse",
                    UserId = jon.Id
                },
                new Track
                {
                    Id = new Guid("71f13dd0-43c7-4a5d-9363-8e40b71d7af8"),
                    Title = "Take What You Want",
                    Author = "Post Malone, Ozzy Osbourne & Travi$ Scott",
                    Genre = "Hip-Hop",
                    UserId = jon.Id
                },
                new Track
                {
                    Id = new Guid("511e9856-e0a2-4c10-9f51-c7333aeae4dd"),
                    Title = "Marooned",
                    Author = "Pink Floyd",
                    Genre = "Rock",
                    UserId = jon.Id
                }
            };

            builder.Entity<Track>().HasData(tracks);
        }
    }
}
