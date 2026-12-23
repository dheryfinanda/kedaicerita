const ACCOUNT_PREFIX = "professional-account:";
const ITERATIONS = 310000;

function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}
function validUsername(value) {
  return /^[a-z0-9][a-z0-9._-]{2,59}$/.test(value);
}
function validPassword(value) {
  return typeof value === "string" && value.length >= 10 && value.length <= 128 &&
    /[A-Za-z]/.test(value) && /\d/.test(value);
}
function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}
async function derivePasswordHash(password, saltHex, iterations = ITERATIONS) {
  const salt = Uint8Array.from(saltHex.match(/.{2}/g) || [], part => parseInt(part, 16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return toHex(bits);
}
function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function accountKey(username, sha256Hex) {
  return ACCOUNT_PREFIX + await sha256Hex(normalizeUsername(username));
}
function clean(value, max = 160) {
  return String(value == null ? "" : value).trim().replace(/[<>\u0000-\u001f]/g, "").slice(0, max);
}

export async function verifyProfessionalCredentials(env, usernameInput, password) {
  const username = normalizeUsername(usernameInput);
  if (!validUsername(username) || typeof password !== "string" || !env.ASESMEN_KV) return null;
  const key = await accountKey(username, async value => {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return toHex(digest);
  });
  let account;
  try { account = JSON.parse(await env.ASESMEN_KV.get(key) || "null"); } catch (_) { return null; }
  if (!account || account.active !== true || !Number.isInteger(account.iterations) ||
      account.iterations < 100000 || account.iterations > 1000000 ||
      !/^[a-f0-9]{32,128}$/i.test(account.salt || "") ||
      !/^[a-f0-9]{64}$/i.test(account.passwordHash || "")) return null;
  const candidate = await derivePasswordHash(password, account.salt, account.iterations);
  if (!constantTimeEqual(candidate, account.passwordHash)) return null;
  return {
    user: account.username,
    name: account.name,
    email: account.email || "",
    profession: account.profession,
    role: account.role,
    authVersion: Number(account.authVersion || 1)
  };
}

export function createProfessionalAccountsApi({ jsonResponse, readJson, authenticateCounselor, sha256Hex }) {
  async function handle(request, url, env) {
    if (!url.pathname.startsWith("/api/admin/professionals")) return null;
    const actor = await authenticateCounselor(request, env);
    if (!actor || actor.role !== "counselor") {
      return jsonResponse({ ok: false, message: "Hanya Owner/Peer Counselor yang dapat mengelola akun profesional." }, 403);
    }
    if (!env.ASESMEN_KV) return jsonResponse({ ok: false, message: "Penyimpanan akun belum dikonfigurasi." }, 503);

    if (url.pathname === "/api/admin/professionals" && request.method === "GET") {
      try {
        const accounts = [];
        const seenCursors = new Set();
        let cursor;
        do {
          const listed = await env.ASESMEN_KV.list({ prefix: ACCOUNT_PREFIX, limit: 1000, cursor });
          if (!listed || !Array.isArray(listed.keys)) throw new Error("PROFESSIONAL_ACCOUNT_LIST_INVALID");
          for (const item of listed.keys) {
            if (!item || typeof item.name !== "string" || !item.name.startsWith(ACCOUNT_PREFIX)) {
              throw new Error("PROFESSIONAL_ACCOUNT_KEY_INVALID");
            }
            const raw = await env.ASESMEN_KV.get(item.name);
            if (raw === null || raw === undefined) continue;
            let account;
            try { account = JSON.parse(raw); }
            catch (_) { throw new Error("PROFESSIONAL_ACCOUNT_UNREADABLE"); }
            if (!account || typeof account !== "object" || Array.isArray(account)) {
              throw new Error("PROFESSIONAL_ACCOUNT_INVALID");
            }
            accounts.push({
              username: account.username, name: account.name, email: account.email || "",
              profession: account.profession, active: account.active === true,
              createdAt: account.createdAt, updatedAt: account.updatedAt
            });
          }
          if (listed.list_complete === true) cursor = undefined;
          else {
            const nextCursor = listed.cursor;
            if (typeof nextCursor !== "string" || !nextCursor || seenCursors.has(nextCursor)) {
              throw new Error("PROFESSIONAL_ACCOUNT_CURSOR_INVALID");
            }
            seenCursors.add(nextCursor);
            cursor = nextCursor;
          }
        } while (cursor);
        accounts.sort((a, b) => String(a.name).localeCompare(String(b.name), "id"));
        return jsonResponse({ ok: true, accounts });
      } catch (_) {
        return jsonResponse({ ok: false, message: "Daftar akun profesional belum dapat dimuat lengkap dari penyimpanan." }, 503);
      }
    }

    if (url.pathname === "/api/admin/professionals" && request.method === "POST") {
      const parsed = await readJson(request, 8192);
      if (parsed.error) return jsonResponse({ ok: false, message: parsed.error }, 400);
      const body = parsed.body || {};
      const username = normalizeUsername(body.username);
      const name = clean(body.name, 120);
      const email = clean(body.email, 160).toLowerCase();
      const profession = clean(body.profession, 40);
      const password = String(body.temporaryPassword || "");
      if (username === normalizeUsername(env.COUNSELOR_USERNAME)) return jsonResponse({ ok: false, message: "Username tersebut sudah digunakan oleh akun Owner." }, 409);
      const role = profession === "Psikolog Klinis" ? "psychologist" :
        profession === "Psikiater" ? "psychiatrist" : "";
      if (!validUsername(username)) return jsonResponse({ ok: false, message: "Username 3–60 karakter; gunakan huruf, angka, titik, garis bawah, atau tanda hubung." }, 400);
      if (name.length < 2) return jsonResponse({ ok: false, message: "Nama lengkap profesional wajib diisi." }, 400);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonResponse({ ok: false, message: "Alamat email tidak valid." }, 400);
      if (!role) return jsonResponse({ ok: false, message: "Pilih Psikolog Klinis atau Psikiater." }, 400);
      if (!validPassword(password)) return jsonResponse({ ok: false, message: "Kata sandi sementara minimal 10 karakter dan harus memuat huruf serta angka." }, 400);
      const key = ACCOUNT_PREFIX + await sha256Hex(username);
      if (await env.ASESMEN_KV.get(key)) return jsonResponse({ ok: false, message: "Username sudah digunakan." }, 409);
      const saltBytes = crypto.getRandomValues(new Uint8Array(16));
      const salt = toHex(saltBytes);
      const passwordHash = await derivePasswordHash(password, salt, ITERATIONS);
      const now = new Date().toISOString();
      const account = {
        schemaVersion: 1, username, name, email, profession, role, active: true,
        salt, passwordHash, iterations: ITERATIONS, authVersion: 1,
        createdAt: now, updatedAt: now, createdBy: clean(actor.user || "owner", 150)
      };
      try {
        await env.ASESMEN_KV.put(key, JSON.stringify(account));
        await env.ASESMEN_KV.put("audit:professional-account:" + await sha256Hex(username) + ":" + Date.now(),
          JSON.stringify({ action: "create", username, role, actor: clean(actor.user || "owner", 150), at: now }));
        return jsonResponse({ ok: true, account: {
          username, name, email, profession, active: true, createdAt: now
        } }, 201);
      } catch (_) {
        return jsonResponse({ ok: false, message: "Akun belum berhasil disimpan. Silakan coba kembali." }, 503);
      }
    }

    const match = url.pathname.match(/^\/api\/admin\/professionals\/([a-z0-9][a-z0-9._-]{2,59})$/i);
    if (match && request.method === "PATCH") {
      const username = normalizeUsername(decodeURIComponent(match[1]));
      const key = ACCOUNT_PREFIX + await sha256Hex(username);
      let account;
      try { account = JSON.parse(await env.ASESMEN_KV.get(key) || "null"); } catch (_) {}
      if (!account) return jsonResponse({ ok: false, message: "Akun profesional tidak ditemukan." }, 404);
      const parsed = await readJson(request, 4096);
      if (parsed.error) return jsonResponse({ ok: false, message: parsed.error }, 400);
      const body = parsed.body || {};
      if (typeof body.active === "boolean") account.active = body.active;
      if (body.newPassword !== undefined) {
        const password = String(body.newPassword || "");
        if (!validPassword(password)) return jsonResponse({ ok: false, message: "Kata sandi baru minimal 10 karakter dan harus memuat huruf serta angka." }, 400);
        account.salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
        account.passwordHash = await derivePasswordHash(password, account.salt, ITERATIONS);
        account.authVersion = Number(account.authVersion || 1) + 1;
      }
      account.updatedAt = new Date().toISOString();
      try {
        await env.ASESMEN_KV.put(key, JSON.stringify(account));
        await env.ASESMEN_KV.put("audit:professional-account:" + await sha256Hex(username) + ":" + Date.now(),
          JSON.stringify({ action: typeof body.active === "boolean" ? (body.active ? "activate" : "deactivate") : "reset_password",
            username, actor: clean(actor.user || "owner", 150), at: account.updatedAt }));
        return jsonResponse({ ok: true, account: {
          username: account.username, name: account.name, email: account.email || "",
          profession: account.profession, active: account.active, updatedAt: account.updatedAt
        } });
      } catch (_) {
        return jsonResponse({ ok: false, message: "Perubahan akun belum berhasil disimpan." }, 503);
      }
    }
    return jsonResponse({ ok: false, message: "Metode atau endpoint manajemen akun tidak didukung." }, 405);
  }
  return { handle };
}
