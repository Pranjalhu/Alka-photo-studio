import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Alka Photo Studio', short_name: 'Alka', start_url: '/', display: 'standalone', background_color: '#0a3a3a', theme_color: '#0a3a3a',
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }],
  };
}
