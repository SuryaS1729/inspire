// Extract YouTube video ID from URL
export function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  
  return null;
}

// Get YouTube thumbnail URL
export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

// Extract Spotify content info from URL
export function getSpotifyInfo(url: string): { type: string; id: string } | null {
  const match = url.match(/spotify\.com\/(track|album|playlist|episode)\/([^?]+)/);
  if (match) {
    return { type: match[1], id: match[2] };
  }
  return null;
}

// Get Spotify embed URL
export function getSpotifyEmbedUrl(type: string, id: string): string {
  return `https://open.spotify.com/embed/${type}/${id}`;
}

// Check if URL is a YouTube link
export function isYouTubeUrl(url: string): boolean {
  return /(?:youtube\.com|youtu\.be)/.test(url);
}

// Check if URL is a Spotify link
export function isSpotifyUrl(url: string): boolean {
  return /spotify\.com/.test(url);
}

// Get inspiration type from URL
export function getInspirationTypeFromUrl(url: string): 'youtube' | 'spotify' | 'article' {
  if (isYouTubeUrl(url)) return 'youtube';
  if (isSpotifyUrl(url)) return 'spotify';
  return 'article';
}

// Format timestamp to relative time
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now() / 1000;
  const diff = now - timestamp;
  
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
