// Netlify Edge Function: прокси к Telegram Bot API.
// Проксируются только пути Telegram: /bot<token>/... и /file/bot<token>/...
// Всё остальное (например, главная страница) отдаётся как обычный сайт.

export default async (request) => {
  const url = new URL(request.url);
  const target = "https://api.telegram.org" + url.pathname + url.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  try {
    return await fetch(target, init);
  } catch (e) {
    return new Response("relay error: " + (e && e.message ? e.message : e), {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
};

export const config = { path: ["/bot/*", "/file/*"] };
