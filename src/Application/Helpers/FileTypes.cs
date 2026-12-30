namespace Application.Helpers
{
    public static class FileTypes
    {
        private static readonly HashSet<string> AudioExtensions = new(StringComparer.OrdinalIgnoreCase)
        {
            ".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac"
        };

        // SVG is deliberately excluded: it can carry scripts.
        private static readonly HashSet<string> ImageExtensions = new(StringComparer.OrdinalIgnoreCase)
        {
            ".jpg", ".jpeg", ".png", ".webp", ".gif"
        };

        public static bool IsAudio(string filename) => AudioExtensions.Contains(Path.GetExtension(filename ?? string.Empty));

        public static bool IsImage(string filename) => ImageExtensions.Contains(Path.GetExtension(filename ?? string.Empty));
    }
}
