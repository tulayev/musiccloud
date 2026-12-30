// Set to an empty string when the site and the API share one origin (Docker).
export const API_ORIGIN = process.env.REACT_APP_API_ORIGIN ?? 'http://localhost:5000';

// Files stored by the API itself come as "/uploads/...", Cloudinary files as absolute URLs.
export const mediaUrl = (url: string) => url.startsWith('/') ? `${API_ORIGIN}${url}` : url;
