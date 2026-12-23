import test from "node:test";
import assert from "node:assert/strict";
import { ClientAccessLock } from "../worker.js";

function makeLock() {
  const values = new Map();
  const storage = {
    get: async key => values.get(key),
    put: async (key, value) => values.set(key, value),
    delete: async key => values.delete(key),
    transaction: async callback => callback({
      get: async key => values.get(key),
      put: async (key, value) => values.set(key, value),
      delete: async key => values.delete(key),
      list: async ({ prefix = "", limit = 1000, startAfter } = {}) => new Map(
        [...values.entries()].filter(([key]) =>
          key.startsWith(prefix) && (startAfter === undefined || key > startAfter)
        ).sort(([a],[b]) => a.localeCompare(b)).slice(0,limit)
      )
    })
  };
  return new ClientAccessLock({ storage }, {});
}

async function call(lock, body) {
  const response = await lock.fetch(new Request("https://lock.test/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  }));
  return response.json();
}

const sessionId = "session_fence_test_001";

test("HTP review lease renews only for its live fencing-token owner", async () => {
  const lock = makeLock();
  const first = await call(lock, {
    type: "drawing_review_claim", sessionId, reviewer: "reviewer-old", now: 1000
  });
  assert.equal(first.ok, true);
  assert.equal(first.fencingToken, 1);
  assert.equal(first.leaseUntil, 301000);

  const blocked = await call(lock, {
    type: "drawing_review_claim", sessionId, reviewer: "reviewer-new", now: 2000
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, "review_in_progress");

  const renewed = await call(lock, {
    type: "drawing_review_renew", sessionId, reviewer: "reviewer-old",
    fencingToken: first.fencingToken, now: 2000
  });
  assert.equal(renewed.ok, true);
  assert.equal(renewed.fencingToken, first.fencingToken);
  assert.equal(renewed.leaseUntil, 302000);
});

test("expired HTP review owner is fenced from renewing or releasing a replacement claim", async () => {
  const lock = makeLock();
  const first = await call(lock, {
    type: "drawing_review_claim", sessionId, reviewer: "reviewer-old", now: 1000
  });
  const second = await call(lock, {
    type: "drawing_review_claim", sessionId, reviewer: "reviewer-new", now: 301001
  });
  assert.equal(second.ok, true);
  assert.equal(second.fencingToken, first.fencingToken + 1);

  const staleRenew = await call(lock, {
    type: "drawing_review_renew", sessionId, reviewer: "reviewer-old",
    fencingToken: first.fencingToken, now: 301002
  });
  assert.equal(staleRenew.ok, false);
  assert.equal(staleRenew.reason, "stale_review_lease");

  const staleRelease = await call(lock, {
    type: "drawing_review_release", sessionId, reviewer: "reviewer-old",
    fencingToken: first.fencingToken, now: 301003
  });
  assert.equal(staleRelease.ok, true);

  const currentRenew = await call(lock, {
    type: "drawing_review_renew", sessionId, reviewer: "reviewer-new",
    fencingToken: second.fencingToken, now: 301004
  });
  assert.equal(currentRenew.ok, true);
  assert.equal(currentRenew.fencingToken, second.fencingToken);
});

test("expired HTP review lease cannot be resurrected by its previous owner", async () => {
  const lock = makeLock();
  const claim = await call(lock, {
    type: "drawing_review_claim", sessionId, reviewer: "reviewer-old", now: 1000
  });
  const expiredRenew = await call(lock, {
    type: "drawing_review_renew", sessionId, reviewer: "reviewer-old",
    fencingToken: claim.fencingToken, now: 301000
  });
  assert.equal(expiredRenew.ok, false);
  assert.equal(expiredRenew.reason, "stale_review_lease");
});


test("client deletion blocks active HTP review leases and tombstones future review claims", async () => {
  const lock = makeLock();
  const active = await call(lock, {
    type: "drawing_review_claim", sessionId, reviewer: "reviewer-active", now: 1000
  });
  assert.equal(active.ok, true);

  const blockedDelete = await call(lock, {
    type: "drawing_client_delete_claim", now: 2000
  });
  assert.equal(blockedDelete.ok, false);
  assert.equal(blockedDelete.reason, "review_in_progress");

  const released = await call(lock, {
    type: "drawing_review_release", sessionId, reviewer: "reviewer-active",
    fencingToken: active.fencingToken, now: 3000
  });
  assert.equal(released.ok, true);

  const deletion = await call(lock, {
    type: "drawing_client_delete_claim", now: 4000
  });
  assert.equal(deletion.ok, true);
  assert.equal(deletion.deleted, true);

  const staleClaim = await call(lock, {
    type: "drawing_review_claim", sessionId: "session_fence_test_002",
    reviewer: "reviewer-after-delete", now: 5000
  });
  assert.equal(staleClaim.ok, false);
  assert.equal(staleClaim.reason, "client_deleted");

  const staleRenew = await call(lock, {
    type: "drawing_review_renew", sessionId, reviewer: "reviewer-active",
    fencingToken: active.fencingToken, now: 6000
  });
  assert.equal(staleRenew.ok, false);
  assert.equal(staleRenew.reason, "client_deleted");
});

test("client deletion scans beyond the first 1,000 review lock keys", async () => {
  const lock = makeLock();
  const values = lock.ctx.storage;
  for (let i=0;i<1000;i++) {
    await values.put("drawing:review:session_"+String(i).padStart(4,"0"), {
      status:"complete", leaseUntil:0
    });
  }
  await values.put("drawing:review:session_zzzz_active", {
    status:"processing", leaseUntil:999999
  });
  const blocked = await call(lock, {
    type:"drawing_client_delete_claim", now:1000
  });
  assert.equal(blocked.ok,false);
  assert.equal(blocked.reason,"review_in_progress");
  assert.equal(await values.get("drawing:client_deleted"),undefined);
});

test("client deletion fails closed if review lock pagination cannot advance", async () => {
  const lock = makeLock();
  const storage = lock.ctx.storage;
  await storage.put("drawing:review:session_0001", {
    status:"complete", leaseUntil:0
  });
  const original = storage.transaction;
  storage.transaction = async callback => original(async txn => callback({
    ...txn,
    list: async () => new Map(Array.from({length:1000},(_,i)=>[
      "drawing:review:session_"+String(i).padStart(4,"0"),
      {status:"complete",leaseUntil:0}
    ]))
  }));
  // Force a full page without a usable cursor; deletion must not proceed.
  const blocked = await call(lock, {
    type:"drawing_client_delete_claim", now:1000
  });
  assert.equal(blocked.ok,false);
  assert.equal(blocked.reason,"review_scan_incomplete");
  assert.equal(await storage.get("drawing:client_deleted"),undefined);
});
