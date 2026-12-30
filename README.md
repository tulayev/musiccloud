# MusicCloud

Upload music, build playlists and listen in the browser.

## Run with Docker

```
docker-compose up -d
```

Then open http://localhost:3000. The first run builds the images and takes a few minutes.
Register an account, or use the demo one: `jon@test.com` / `Pa$$w0rd`.

| Container        | Purpose                                      |
| ---------------- | -------------------------------------------- |
| `musiccloud-web` | nginx: the site, and a proxy to the API      |
| `musiccloud-api` | .NET API, reachable only through the site    |

The database and uploaded files are kept in the `musiccloud-data` volume.

```
docker-compose up -d --build   # after changing the code
docker-compose down            # stop, keep the data
docker-compose down -v         # stop and delete the data
```

Optional settings, from a `.env` file next to `docker-compose.yml`:

| Variable | Purpose |
| -------- | ------- |
| `WEB_PORT` | Site port, 3000 by default |
| `TokenKey` | Key that signs login tokens. Set a long random one before exposing the site to others |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Store uploads in Cloudinary instead of the volume |

## Run for development

```
dotnet run --project src/API                       # API on http://localhost:5000
cd src/client-app && npm install && npm start      # site on http://localhost:3000
```
