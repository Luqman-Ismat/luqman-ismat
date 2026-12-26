// Films only (/assets/film/*). Static files answer a Range request with the whole file,
// and Safari will not play video without a partial answer (206). The bytes are passed on
// as they arrive, so a 4K film is never held in memory. The file store does not say how
// long a file is, so dist.mjs writes the lengths to sizes.json.
import sizes from "./sizes.json";

export default {
  async fetch(request, env) {
    const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: without(request.headers, "Range") }));
    const size = sizes[new URL(request.url).pathname], m = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get("Range") || "").trim());
    const headers = new Headers(res.headers);
    if (res.status === 200) headers.set("Accept-Ranges", "bytes");
    if (res.status !== 200 || request.method !== "GET" || !size || !m || (!m[1] && !m[2])) return new Response(res.body, { status: res.status, headers });

    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])), end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start >= size || start > end) {
      await res.body.cancel(); headers.delete("Content-Length"); headers.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    const length = end - start + 1; headers.set("Content-Range", `bytes ${start}-${end}/${size}`); headers.set("Content-Length", String(length));
    return new Response(length === size ? res.body : cut(res.body, start, length), { status: 206, headers });
  },
};

function without(headers, name) { const h = new Headers(headers); h.delete(name); return h; }

function cut(body, skip, left) {
  const reader = body.getReader();
  const part = new ReadableStream({
    async pull(c) {
      for (;;) {
        const { done, value } = await reader.read(); if (done) return c.close();
        if (skip >= value.length) { skip -= value.length; continue; }
        const piece = value.subarray(skip, skip + left); skip = 0; left -= piece.length; c.enqueue(piece);
        if (!left) { c.close(); reader.cancel().catch(() => {}); }
        return;
      }
    },
    cancel(why) { return reader.cancel(why); },
  });
  return typeof FixedLengthStream === "undefined" ? part : part.pipeThrough(new FixedLengthStream(left));
}
