# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

MusicCloud is a music upload/streaming app: a .NET 6 Clean Architecture backend (`src/API`, `src/Application`, `src/Infrastructure`, `src/Models`) and a Create React App + TypeScript frontend (`src/client-app`).

## Common commands

Run all commands from the directory noted.

### Full stack (Docker)

```
docker-compose up -d
```

Site at http://localhost:3000 (`WEB_PORT` overrides the port). Two containers: `musiccloud-web` (nginx: serves the client build and proxies `/api`, `/chat` and `/uploads`) and `musiccloud-api` (not published on the host). The SQLite database and uploads live in the `musiccloud-data` volume. Rebuild after code changes with `docker-compose up -d --build`.

For work outside Docker the API runs against the local `src/API/musiccloud.db` SQLite file (tracked in git) with no extra setup.

### Backend (`src/`, using `MusicCloud.sln`)

```
dotnet build MusicCloud.sln
dotnet run --project API
```

- No test project exists in the solution — there is no `dotnet test` target currently.
- EF Core migrations live in `src/Infrastructure/Migrations`. Migrations run automatically at startup via `WebAppExtensions.MigrateDatabaseAsync()` in `Program.cs`. To add a new migration:
  ```
  dotnet ef migrations add <Name> --project Infrastructure --startup-project API
  ```
- Swagger UI is available at the API root when running in the Development environment.

### Frontend (`src/client-app/`)

```
npm start      # dev server, expects API at http://localhost:5000/api (src/config.ts, override with REACT_APP_API_ORIGIN)
npm run build
npm test       # CRA/Jest test runner
```

## Architecture

### Backend: CQRS over Clean Architecture

Layering: `API` → `Application` → `Infrastructure`, with `Models` (plain EF entities) referenced by both `Application` and `Infrastructure`.

- **API** — thin ASP.NET Core controllers only. Every controller extends `BaseApiController`, which exposes `Mediator` and a `HandleResponse<T>(ApiResponse<T>)` helper that maps `ApiResponse<T>` to `Ok` / `NotFound` / `BadRequest`. Controllers just construct a MediatR command/query and call `Mediator.Send(...)` — no logic lives here. `[Authorize]` is the default for all controllers (set globally in `Program.cs`); individual actions opt out with `[AllowAnonymous]`.
- **Application** — business logic, organized by feature under `CQRS/<Feature>/{Commands,Queries,Handlers}`. Commands/queries are MediatR `record`s implementing `IRequest<ApiResponse<T>>`; handlers implement `IRequestHandler<TRequest, ApiResponse<T>>`. Every handler result is wrapped in `ApiResponse<T>` (`Application/Helpers/ApiResponse.cs`) — `Success(value)` / `Failure(exception)` — instead of throwing/returning raw values.
  - FluentValidation validators (`Application/Validators`) run through a MediatR pipeline behavior (`Common/Behaviors/ValidationBehavior.cs`) that short-circuits to a failed `ApiResponse<T>` on validation errors instead of throwing.
  - AutoMapper profiles live in `Application/Mappings`, one per entity, mapping between `Models` entities and `DTOs/<Feature>`.
  - Cross-cutting service contracts (file storage, current-user access, token issuance, unit of work) are defined as interfaces in `Application/Common/Interfaces/*` and implemented in `Infrastructure/Services/*`.
- **Infrastructure** — EF Core (`Infrastructure/Data/DataContext.cs`, entity configs under `Data/Configurations`), a generic `IUnitOfWork` (`Infrastructure/Repository/UnitOfWork.cs`) that all handlers use for querying/persisting (`GetQueryable<T>()`, `AddAsync`, `Delete`, `SaveChangesAsync`, no per-entity repositories), ASP.NET Identity setup, JWT bearer auth, and file storage: Cloudinary when `Cloudinary:CloudName` is set, otherwise local disk (`LocalFileAccessorService`, served at `/uploads`). Values in `Data/Seed.cs` must stay constant, or every new migration re-creates the seeded rows.
- **Models** — plain entity classes (`User`, `Track`, `PlayList`, `PlayListTrack`, `Comment`, `AppFile`) shared by Application and Infrastructure; no logic.

Real-time chat is exposed via SignalR at `/chat` (`Application/Hubs/ChatHub.cs`, mapped in `Program.cs`); track comments are created and deleted through hub methods, not REST. Since SignalR can't set an `Authorization` header, the JWT is instead read from the `access_token` query string for requests to `/chat` (see the `OnMessageReceived` handler in `Infrastructure/DependencyInjection.cs`).

Auth: ASP.NET Identity + JWT bearer, issued by `ITokenService`/`TokenService`. `IUserAccessorService` resolves the current authenticated user inside handlers (used instead of injecting `HttpContext` directly).

### Frontend: MobX stores + feature pages

- All server communication goes through `src/api/index.ts`, a single axios instance with a request interceptor that attaches the bearer token from `commonStore`, and a response interceptor that centralizes error handling (400 → toast or a rejected list of validation messages, 401 → logout, 404 → `/not-found`, 500 → `/server-error`) and always rejects on failure.
- State is a plain MobX store-of-stores in `src/store/store.ts` (`trackStore`, `playListStore`, `playerStore`, `userStore`, `commonStore`, `modalStore`, `fileStore`, `commentStore`), exposed via a `useStore()` hook rather than Redux/Context-per-domain.
- Routing uses `react-router-dom` v6 with a custom router component (`src/components/CustomRouter.tsx`) built on `src/utils/history.ts`, so navigation can be triggered imperatively from outside React components (e.g. from the axios error interceptor above).
- `playerStore` owns the single `HTMLAudioElement`, the queue, shuffle/repeat and volume; start playback only through it. `layout/Player.tsx` is just its UI.
- Types in `src/models/` mirror the backend DTOs and are re-exported from `src/models/index.ts`.
- UI is built on Semantic UI React; forms use Formik + Yup.
