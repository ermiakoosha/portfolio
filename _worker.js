// Pages serves files whole. Browsers (iPhone above all) ask for video in pieces, so answer those here. Runs for /video/* only.
export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname === "/img/book-en.webp") return new Response("Gone", { status: 410, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } }); // old picture, taken down
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("Range") || "");
    const h = new Headers(req.headers);
    h.delete("Range");
    if (range) { h.delete("If-None-Match"); h.delete("If-Modified-Since"); }
    const res = await env.ASSETS.fetch(new Request(req.url, { method: req.method, headers: h }));
    const out = new Headers(res.headers);
    out.set("Accept-Ranges", "bytes");
    out.set("X-Robots-Tag", "noindex");
    if (!range || res.status !== 200 || req.method !== "GET" || (!range[1] && !range[2])) return new Response(res.body, { status: res.status, headers: out });
    const buf = await res.arrayBuffer(), n = buf.byteLength;
    let a = range[1] === "" ? Math.max(0, n - +range[2]) : +range[1];
    let b = range[1] === "" || range[2] === "" ? n - 1 : Math.min(+range[2], n - 1);
    if (a > b || a >= n) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${n}` } });
    out.set("Content-Range", `bytes ${a}-${b}/${n}`);
    out.set("Content-Length", String(b - a + 1));
    out.delete("Content-Encoding");
    return new Response(buf.slice(a, b + 1), { status: 206, headers: out });
  },
};
