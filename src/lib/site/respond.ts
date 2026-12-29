export const html = (body: string | undefined) => body
  ? new Response(body, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } })
  : new Response('<!DOCTYPE html><html lang="hi-Latn"><meta name="viewport" content="width=device-width"><title>Page nahi mila</title><body style="background:#0a3a3a;color:#f5f1e6;font:18px system-ui;text-align:center;padding:20vh 20px"><p>Ye page nahi mila.</p><p><a href="/" style="color:#e8f06a">Home par jaayein</a></p>', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
