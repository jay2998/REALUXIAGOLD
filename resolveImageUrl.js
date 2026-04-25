import apiClient from '../../../apiClient'; // Adjust path if apiClient is elsewhere

export function resolveImageUrl(path) {
  if (!path) return 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1000&auto=format&fit=crop'; // Default placeholder
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path; // Already an absolute URL
  }
  // Get the base URL from apiClient and remove the /api suffix
  const root = apiClient.defaults.baseURL?.replace('/api', '') || '';
  // Ensure there's a single slash between root and path
  return `${root}${path.startsWith('/') ? '' : '/'}${path}`;
}