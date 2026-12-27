// Frontend addresses allowed to call the API and open a live connection.
export const allowedOrigins = () =>
  (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((url) => url.trim().replace(/\/$/, ''));
