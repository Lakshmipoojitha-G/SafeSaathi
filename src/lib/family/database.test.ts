import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { messages } from "@/i18n";

// Runs the real SQL file in a small Postgres, with stand-ins for what Supabase provides.
const supabaseBasics = `
  create role anon; create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key, email varchar);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
`;
const sql = ["family_alerts", "delete_account"].map((name) =>
  readFileSync(`supabase/${name}.sql`, "utf8"),
);

const ravi = "00000000-0000-4000-8000-000000000001";
const sita = "00000000-0000-4000-8000-000000000002";
const stranger = "00000000-0000-4000-8000-000000000009";

let db: PGlite;

// Starting Postgres takes a few seconds, so all tests share one and empty it in between.
beforeAll(async () => {
  db = new PGlite();
  await db.exec(supabaseBasics);
  for (const file of sql) await db.exec(file);
}, 60_000);

beforeEach(async () => {
  await db.exec("truncate auth.users cascade");
  await db.query("insert into auth.users values ($1, 'ravi@example.com'), ($2, 'sita@example.com')", [ravi, sita]);
});

/** Runs a query as a signed-in person, or as a visitor when `user` is null. */
async function as<T = Record<string, unknown>>(user: string | null, query: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    return (await tx.query<T>(query, params)).rows;
  });
}

const call = async (user: string | null, fn: string, ...params: unknown[]) =>
  (await as<{ value: string | number | boolean | null }>(
    user,
    `select public.${fn}(${params.map((_, i) => `$${i + 1}`)}) as value`,
    params,
  ))[0].value;

const invite = (user: string) => call(user, "create_invite", "mother");
const join = async (user: string, device: unknown = null) =>
  call(null, "accept_invite", await invite(user), device);
const linkOf = async (user: string) =>
  (await as<{ id: string }>(user, "select id from family_links"))[0].id;

test("parent agrees, then only the right person sees the alert", async () => {
  const secret = await invite(ravi);
  expect(await call(null, "invite_sender", secret)).toBe("ravi@example.com");
  const device = await call(null, "accept_invite", secret, null);
  expect(await call(null, "record_alert", device, "scam", "upi")).toBe(1);

  expect(await as(ravi, "select verdict, scam_type from alerts")).toEqual([
    { verdict: "scam", scam_type: "upi" },
  ]);
  expect(await as(sita, "select * from alerts")).toEqual([]);
  expect(await as(sita, "select id from family_links")).toEqual([]);
});

test("nothing is shared before the parent agrees", async () => {
  const secret = await invite(ravi);
  expect(await call(null, "record_alert", secret, "scam", null)).toBe(0);
  expect(await as(ravi, "select agreed_at from family_links")).toEqual([{ agreed_at: null }]);
});

test("an invite works once", async () => {
  const secret = await invite(ravi);
  expect(await call(null, "accept_invite", secret, null)).not.toBeNull();
  expect(await call(null, "accept_invite", secret, null)).toBeNull();
  expect(await call(null, "invite_sender", secret)).toBeNull();
});

test("an old invite doesn't work", async () => {
  const secret = await invite(ravi);
  await db.exec("update family_links set invite_expires_at = now() - interval '1 minute'");
  expect(await call(null, "invite_sender", secret)).toBeNull();
  expect(await call(null, "accept_invite", secret, null)).toBeNull();
});

test("one device can tell two people, once each", async () => {
  const device = await join(ravi);
  expect(await join(sita, device)).toBe(device);
  expect(await join(ravi, device)).toBe(device);
  expect(await call(null, "record_alert", device, "suspicious", null)).toBe(2);
  expect(await as(ravi, "select id from alerts")).toHaveLength(1);
});

test("a made-up device secret is never accepted", async () => {
  expect(await join(ravi, stranger)).not.toBe(stranger);
  expect(await call(null, "record_alert", stranger, "scam", null)).toBe(0);
  expect(await as(null, "select * from sharing_with($1)", [stranger])).toEqual([]);
});

test("stopping deletes the alerts, and the other person can see it stopped", async () => {
  const device = await join(ravi);
  await call(null, "record_alert", device, "scam", null);
  const link = await linkOf(ravi);

  expect(await call(null, "stop_sharing", stranger, link)).toBe(false);
  expect(await call(null, "stop_sharing", device, link)).toBe(true);
  expect(await as(ravi, "select * from alerts")).toEqual([]);
  expect((await as(ravi, "select ended_at from family_links"))[0].ended_at).not.toBeNull();
  expect(await call(null, "record_alert", device, "scam", null)).toBe(0);
});

test("only the owner can remove a link, and its alerts go too", async () => {
  const device = await join(ravi);
  await call(null, "record_alert", device, "scam", null);
  const link = await linkOf(ravi);
  await as(sita, "delete from family_links where id = $1", [link]);
  expect(await as(ravi, "select id from family_links")).toHaveLength(1);
  await as(ravi, "delete from family_links where id = $1", [link]);
  expect((await db.query("select * from alerts")).rows).toEqual([]);
  expect(await call(null, "record_alert", device, "scam", null)).toBe(0);
});

test.each([
  ["a visitor reads alerts", null, "select * from alerts"],
  ["a visitor reads links", null, "select id from family_links"],
  ["a visitor makes an invite", null, "select create_invite('mother')"],
  ["someone reads secret fingerprints", ravi, "select device_hash from family_links"],
  ["someone writes an alert directly", ravi, "insert into alerts (link_id, verdict) values (gen_random_uuid(), 'scam')"],
  ["someone changes a link directly", ravi, "update family_links set agreed_at = now()"],
  ["someone adds a link directly", ravi, `insert into family_links (owner_id, relation) values ('${sita}', 'mother')`],
])("blocked: %s", async (_, user, query) => {
  await expect(as(user, query)).rejects.toThrow(/permission denied/);
});

test("an alert can't carry message text", async () => {
  const device = await join(ravi);
  await expect(call(null, "record_alert", device, "scam", "Send me your OTP")).rejects.toThrow(/check constraint/);
});

test("the database accepts every scam type the app has", async () => {
  const device = await join(ravi);
  for (const type of Object.keys(messages.en.scamTypes)) {
    expect(await call(null, "record_alert", device, "scam", type)).toBe(1);
  }
});

test("deleting an account removes only that person's data", async () => {
  const device = await join(ravi);
  await join(sita, device);
  await call(null, "record_alert", device, "scam", null);
  await as(ravi, "select delete_account()");

  expect((await db.query("select email from auth.users")).rows).toEqual([{ email: "sita@example.com" }]);
  expect(await as(sita, "select id from alerts")).toHaveLength(1);
  expect((await db.query("select id from alerts")).rows).toHaveLength(1);
  expect(await call(null, "record_alert", device, "scam", null)).toBe(1);
  await expect(as(null, "select delete_account()")).rejects.toThrow(/permission denied/);
});

test("one person can't make endless invites", async () => {
  for (let i = 0; i < 10; i++) await invite(ravi);
  await expect(invite(ravi)).rejects.toThrow(/too many links/);
});
