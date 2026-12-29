// Runs once when the server starts: writes the public pages for nginx and prepares the photo copies.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NODE_ENV === 'production') {
    const { publish } = await import('./lib/site/publish');
    publish();
  }
}
