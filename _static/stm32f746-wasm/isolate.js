self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    if (!url.href.startsWith(self.registration.scope)) {
        return;
    }
    event.respondWith((async () => {
        const response = await fetch(event.request);
        if (!response.ok || response.type === 'opaque') {
            return response;
        }
        const headers = new Headers(response.headers);
        headers.set('Cross-Origin-Opener-Policy', 'same-origin');
        headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
        if (url.pathname.endsWith('.wasm')) {
            headers.set('Content-Type', 'application/wasm');
        }
        return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers
        });
    })());
});
