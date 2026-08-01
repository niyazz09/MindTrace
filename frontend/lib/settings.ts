/**
 * Ping backend `/health` endpoint to assess service connectivity status.
 */
export async function pingBackendHealth(): Promise<'Connected' | 'Offline'> {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const url = `${API_BASE_URL}/health`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000); // 3-second timeout

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    if (response.ok) {
      return 'Connected';
    }
    return 'Offline';
  } catch (err) {
    clearTimeout(timeoutId);
    return 'Offline';
  }
}
