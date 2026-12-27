import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

function withNoStore(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store, max-age=0");
  if (!headers.has("X-Request-Id")) {
    headers.set("X-Request-Id", crypto.randomUUID());
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function unconfiguredResponse() {
  return NextResponse.json(
    {
      error:
        "Authentication is not configured yet. Set DATABASE_URL and BETTER_AUTH_SECRET in .env.local.",
    },
    {
      status: 503,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Request-Id": crypto.randomUUID(),
      },
    }
  );
}

export async function GET(request: Request) {
  const auth = getAuth();
  if (!auth) {
    return unconfiguredResponse();
  }

  return withNoStore(await toNextJsHandler(auth).GET(request));
}

export async function POST(request: Request) {
  const auth = getAuth();
  if (!auth) {
    return unconfiguredResponse();
  }

  return withNoStore(await toNextJsHandler(auth).POST(request));
}
