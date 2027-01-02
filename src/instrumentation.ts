// Runs once when the server starts: prepares the photo copies, then writes the public pages for nginx.
// The pages already on the disk stay open until the new copies are ready, so no visitor waits for a photo.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NODE_ENV === 'production') {
    const { publish } = await import('./lib/site/publish');
    const fs = await import('node:fs'), path = await import('node:path');
    const { WWW_DIR } = await import('./lib/paths');
    if (!fs.existsSync(path.join(WWW_DIR, 'index.html'))) return publish();
    const { warmImages } = await import('./lib/images');
    const { getSettings } = await import('./lib/settings');
    void warmImages(getSettings()).catch((e) => console.error('photo copies', e)).finally(publish);
  }
}
