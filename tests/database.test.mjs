import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("Postgres keeps drafts private and enforces consent on published snapshots", async t => {
  const db = new PGlite();
  t.after(() => db.close());
  const owner = "00000000-0000-4000-8000-000000000001";
  const other = "00000000-0000-4000-8000-000000000002";
  await db.exec(`
    create schema auth;
    create table auth.users(id uuid primary key);
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    insert into auth.users values ('${owner}'), ('${other}');
  `);
  const schema = await readFile(new URL("../supabase/schema.sql", import.meta.url), "utf8");
  await db.exec(schema);
  await db.exec(schema);
  await db.exec("set role service_role");
  await db.query("insert into student_profiles(owner) values ($1), ($2)", [owner, other]);
  const initial = await db.query("select consent, published, verified from student_profiles where owner=$1", [owner]);
  assert.deepEqual(initial.rows[0], { consent: false, published: null, verified: false });

  const publish = `update student_profiles set slug='fictional-student', published='{"name":"Avery"}', published_at=now() where owner=$1`;
  await assert.rejects(db.query(publish, [owner]), error => error.code === "23514");
  await db.query("update student_profiles set consent=true, revision=1 where owner=$1", [owner]);
  await db.query(publish, [owner]);
  const stale = await db.query("update student_profiles set draft='{}' where owner=$1 and revision=0 returning owner", [owner]);
  assert.equal(stale.rows.length, 0);
  const peer = await db.query("select consent, published from student_profiles where owner=$1", [other]);
  assert.deepEqual(peer.rows[0], { consent: false, published: null });
  await assert.rejects(db.query("update student_profiles set consent=false where owner=$1", [owner]), error => error.code === "23514");
  await db.query("update student_profiles set consent=false, published=null, published_at=null where owner=$1", [owner]);
  const publicRows = await db.query("select slug from student_profiles where consent and published is not null");
  assert.deepEqual(publicRows.rows, []);

  for (const role of ["anon", "authenticated"]) {
    await db.exec(`set role ${role}`);
    await assert.rejects(db.query("select draft from student_profiles"), error => error.code === "42501");
    await assert.rejects(db.query("update student_profiles set verified=true"), error => error.code === "42501");
  }
});
