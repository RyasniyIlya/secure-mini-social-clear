import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { prisma } from "./prisma";

type AppModule = typeof import("./index");

type TestClient = {
  request: (path: string, init?: RequestInit) => Promise<Response>;
  getCookie: (name: string) => string | undefined;
  username: string;
};

process.env.NODE_ENV = "test";
process.env.CLIENT_URL ??= "https://your-frontend.example.com";

let appModule: AppModule;
let server: Server;
let baseUrl: string;
const createdUsernames: string[] = [];

before(async () => {
  appModule = await import("./index");
  server = appModule.app.listen(0);

  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}/api`;
});

after(async () => {
  await prisma.user.deleteMany({
    where: {
      username: {
        in: createdUsernames,
      },
    },
  });

  await prisma.$disconnect();

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
});

test("password hashing verifies correct passwords only", async () => {
  const hash = await appModule.hashPassword("strong-password");

  assert.equal(await appModule.verifyPassword("strong-password", hash), true);
  assert.equal(await appModule.verifyPassword("wrong-password", hash), false);
  assert.notEqual(hash, "strong-password");
});

test("unsafe requests without CSRF token are rejected", async () => {
  const response = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "No Csrf",
      username: uniqueUsername("nocsrf"),
      password: "demo-password-123",
    }),
  });

  assert.equal(response.status, 403);
});

test("hosted frontend uses cross-site cookie attributes", () => {
  const previousClientUrl = process.env.CLIENT_URL;

  process.env.CLIENT_URL = "https://your-frontend.example.com";

  assert.equal(
    appModule.getCookieSecurityAttributes(),
    "SameSite=None; Secure"
  );

  if (previousClientUrl) {
    process.env.CLIENT_URL = previousClientUrl;
  } else {
    delete process.env.CLIENT_URL;
  }
});

test("csrf endpoint sets cross-site cookie attributes for https origins", async () => {
  const response = await fetch(`${baseUrl}/auth/csrf`, {
    headers: {
      Origin: "https://your-frontend.example.com",
    },
  });
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const setCookie = headers.getSetCookie?.()[0] ?? headers.get("set-cookie");

  assert.equal(response.status, 200);
  assert.ok(setCookie);
  assert.match(setCookie, /SameSite=None/);
  assert.match(setCookie, /Secure/);
});

test("registration creates a protected session cookie", async () => {
  const client = createClient("secure");
  const registerResponse = await client.request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Secure User",
      username: client.username,
      password: "demo-password-123",
    }),
  });

  assert.equal(registerResponse.status, 201);

  const meResponse = await client.request("/auth/me");
  const meBody = (await meResponse.json()) as {
    user: {
      username: string;
    };
  };

  assert.equal(meResponse.status, 200);
  assert.equal(meBody.user.username, client.username);

  const user = await prisma.user.findUnique({
    where: {
      username: client.username,
    },
    include: {
      sessions: true,
    },
  });

  assert.ok(user);
  assert.equal(user.sessions.length, 1);
  assert.notEqual(user.sessions[0].tokenHash, client.getCookie("sms_session"));
  assert.match(user.sessions[0].tokenHash, /^[a-f0-9]{64}$/);
});

test("users cannot delete posts owned by another account", async () => {
  const owner = createClient("owner");
  const intruder = createClient("intruder");

  await owner.request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Owner User",
      username: owner.username,
      password: "demo-password-123",
    }),
  });

  await intruder.request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Intruder User",
      username: intruder.username,
      password: "demo-password-123",
    }),
  });

  const postResponse = await owner.request("/posts", {
    method: "POST",
    body: JSON.stringify({
      type: "text",
      content: "Ownership test post",
    }),
  });
  const post = (await postResponse.json()) as { id: string };

  assert.equal(postResponse.status, 201);

  const deleteResponse = await intruder.request(`/posts/${post.id}`, {
    method: "DELETE",
  });

  assert.equal(deleteResponse.status, 403);
});

function createClient(prefix: string): TestClient {
  const cookieJar = new Map<string, string>();
  let csrfToken: string | null = null;
  const username = uniqueUsername(prefix);

  createdUsernames.push(username);

  async function request(path: string, init: RequestInit = {}) {
    const method = init.method?.toUpperCase() ?? "GET";
    const headers = new Headers(init.headers);

    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      csrfToken ??= await fetchCsrfToken();
      headers.set("X-CSRF-Token", csrfToken);
    }

    const cookieHeader = serializeCookies(cookieJar);

    if (cookieHeader) {
      headers.set("Cookie", cookieHeader);
    }

    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers,
    });

    storeSetCookies(response, cookieJar);

    return response;
  }

  async function fetchCsrfToken() {
    const response = await fetch(`${baseUrl}/auth/csrf`, {
      headers: {
        Cookie: serializeCookies(cookieJar),
      },
    });
    const body = (await response.json()) as { csrfToken: string };

    storeSetCookies(response, cookieJar);

    return body.csrfToken;
  }

  return {
    getCookie(name: string) {
      return cookieJar.get(name);
    },
    request,
    username,
  };
}

function storeSetCookies(response: Response, cookieJar: Map<string, string>) {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const setCookies: string[] =
    headers.getSetCookie?.() ??
    ([headers.get("set-cookie")].filter(Boolean) as string[]);

  for (const setCookie of setCookies) {
    const [cookiePair] = setCookie.split(";");
    const [name, value] = cookiePair.split("=");

    cookieJar.set(name, value);
  }
}

function serializeCookies(cookieJar: Map<string, string>) {
  return Array.from(cookieJar.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}

function uniqueUsername(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
