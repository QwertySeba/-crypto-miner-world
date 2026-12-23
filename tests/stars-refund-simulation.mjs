import assert from "node:assert/strict";
import { copyFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

const source = new URL("../worker.js", import.meta.url);
const isolatedModule = join(tmpdir(), `cmw-worker-refund-${process.pid}.mjs`);
await copyFile(source, isolatedModule);
const { refundStarPaymentOnce, handleTelegramUpdate } = await import(pathToFileURL(isolatedModule).href);

const USER_ID = "987654321";
const PAYLOAD = "miner:simulation-item";
const CHARGE = "telegram-charge-simulation-001";
const BOT_TOKEN = "simulation-bot-token-never-real";
const SECRET = createHash("sha256").update(BOT_TOKEN).digest("hex");

class FakeD1 {
  constructor(status = "pending", lockUntil = null) {
    this.payment = {
      id: 1, payload: PAYLOAD, telegram_id: USER_ID, amount: 250,
      currency: "XTR", status, charge_id: status === "refund_pending" ? CHARGE : null,
      refund_attempts: 0, refund_locked_until: lockUntil,
      refund_last_error: null, refunded_at: null
    };
    this.ledger = [];
  }
  prepare(sql) {
    const db = this;
    return {
      sql, values: [],
      bind(...values) { this.values = values; return this; },
      async first() {
        if (this.sql.includes("SELECT id,telegram_id,amount,currency,status FROM star_payments")) {
          return db.payment.payload === this.values[0] ? { ...db.payment } : null;
        }
        if (this.sql.includes("SELECT status,refund_locked_until FROM star_payments")) {
          return db.payment.payload === this.values[0] && db.payment.telegram_id === this.values[1]
            ? { status: db.payment.status, refund_locked_until: db.payment.refund_locked_until }
            : null;
        }
        throw new Error("Unexpected FakeD1.first SQL: " + this.sql);
      },
      async run(previousChanges = 0) {
        return db.execute(this.sql, this.values, previousChanges);
      }
    };
  }
  async execute(sql, v, previousChanges = 0) {
    if (sql.startsWith("UPDATE star_payments SET status='refund_pending'")) {
      const [charge, lease, payload, id, now] = v;
      const eligible = this.payment.payload === payload && this.payment.telegram_id === id &&
        (this.payment.status === "pending" ||
          (this.payment.status === "refund_pending" && Number(this.payment.refund_locked_until || 0) <= now));
      if (!eligible) return { meta: { changes: 0 } };
      this.payment.status = "refund_pending";
      this.payment.charge_id = charge;
      this.payment.refund_attempts += 1;
      this.payment.refund_locked_until = lease;
      this.payment.refund_last_error = null;
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payments SET status='refunded'")) {
      const [payload, id, charge, lease] = v;
      const eligible = this.payment.payload === payload && this.payment.telegram_id === id &&
        this.payment.status === "refund_pending" && this.payment.charge_id === charge &&
        this.payment.refund_locked_until === lease;
      if (!eligible) return { meta: { changes: 0 } };
      this.payment.status = "refunded";
      this.payment.refunded_at ??= "2026-12-23 00:00:00";
      this.payment.refund_locked_until = null;
      this.payment.refund_last_error = null;
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payments SET refund_locked_until=NULL")) {
      const [message, payload, id, charge, lease] = v;
      const eligible = this.payment.payload === payload && this.payment.telegram_id === id &&
        this.payment.status === "refund_pending" && this.payment.charge_id === charge &&
        this.payment.refund_locked_until === lease;
      if (!eligible) return { meta: { changes: 0 } };
      this.payment.refund_locked_until = null;
      this.payment.refund_last_error = message;
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("INSERT INTO transactions")) {
      if (previousChanges > 0 && this.payment.status === "refunded" && this.payment.refunded_at) {
        this.ledger.push({ telegram_id: v[0], type: "refund", asset: "stars", amount: this.payment.amount, reference: v[1] });
        return { meta: { changes: 1 } };
      }
      return { meta: { changes: 0 } };
    }
    throw new Error("Unexpected FakeD1 SQL: " + sql);
  }
  async batch(statements) {
    let previousChanges = 0;
    const results = [];
    for (const statement of statements) {
      const result = await this.execute(statement.sql, statement.values, previousChanges);
      previousChanges = result.meta?.changes || 0;
      results.push(result);
    }
    return results;
  }
}

function fakeTelegram({ outcomes = ["ok"], delayMs = 0 } = {}) {
  let calls = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    if (!String(url).includes("/refundStarPayment")) throw new Error("Unexpected external request in test: " + url);
    calls += 1;
    if (delayMs) await new Promise(resolve => setTimeout(resolve, delayMs));
    const outcome = outcomes[Math.min(calls - 1, outcomes.length - 1)];
    if (outcome === "already_refunded") {
      return new Response(JSON.stringify({ ok: false, error_code: 400, description: "Bad Request: CHARGE_ALREADY_REFUNDED" }), { status: 400 });
    }
    if (outcome === "transient_error") {
      return new Response(JSON.stringify({ ok: false, error_code: 500, description: "simulated Telegram temporary failure" }), { status: 200 });
    }
    return new Response(JSON.stringify({ ok: true, result: true }), { status: 200 });
  };
  return { get calls() { return calls; }, restore() { globalThis.fetch = originalFetch; } };
}

const envFor = DB => ({ DB, BOT_TOKEN });

async function testSuccessfulRefundAndDuplicate() {
  const DB = new FakeD1();
  const tg = fakeTelegram();
  try {
    const first = await refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE);
    assert.equal(first.status, "refunded");
    assert.equal(DB.payment.status, "refunded");
    assert.equal(DB.payment.refund_attempts, 1);
    assert.equal(DB.payment.refund_locked_until, null);
    assert.equal(DB.ledger.length, 1);
    const duplicate = await refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE);
    assert.equal(duplicate.status, "refunded");
    assert.equal(duplicate.claimed, false);
    assert.equal(tg.calls, 1, "duplicate delivery must not call Telegram again");
    assert.equal(DB.ledger.length, 1, "duplicate delivery must not duplicate the ledger entry");
  } finally { tg.restore(); }
}

async function testTransientFailureCanRetry() {
  const DB = new FakeD1();
  const tg = fakeTelegram({ outcomes: ["transient_error", "ok"] });
  try {
    await assert.rejects(
      refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE),
      /simulated Telegram temporary failure/
    );
    assert.equal(DB.payment.status, "refund_pending");
    assert.equal(DB.payment.refund_locked_until, null, "failed attempt must release its lease");
    assert.match(DB.payment.refund_last_error, /temporary failure/);
    assert.equal(DB.ledger.length, 0);
    const retry = await refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE);
    assert.equal(retry.status, "refunded");
    assert.equal(DB.payment.refund_attempts, 2);
    assert.equal(DB.ledger.length, 1);
    assert.equal(tg.calls, 2);
  } finally { tg.restore(); }
}

async function testAlreadyRefundedReconciliation() {
  const DB = new FakeD1();
  const tg = fakeTelegram({ outcomes: ["already_refunded"] });
  try {
    const result = await refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE);
    assert.equal(result.status, "refunded");
    assert.equal(result.alreadyRefunded, true);
    assert.equal(DB.payment.status, "refunded");
    assert.ok(DB.payment.refunded_at);
    assert.equal(DB.payment.refund_locked_until, null);
    assert.equal(DB.ledger.length, 1, "reconciliation writes one refund ledger record");
    const duplicate = await refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE);
    assert.equal(duplicate.claimed, false);
    assert.equal(DB.ledger.length, 1);
    assert.equal(tg.calls, 1);
  } finally { tg.restore(); }
}

async function testConcurrentDeliveriesUseSingleLease() {
  const DB = new FakeD1();
  const tg = fakeTelegram({ delayMs: 30 });
  try {
    const results = await Promise.all([
      refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE),
      refundStarPaymentOnce(envFor(DB), PAYLOAD, USER_ID, CHARGE)
    ]);
    assert.equal(tg.calls, 1, "only one concurrent delivery may call Telegram");
    assert.equal(DB.ledger.length, 1);
    assert.ok(results.some(x => x.claimed === true));
    assert.ok(results.some(x => x.claimed === false));
  } finally { tg.restore(); }
}

async function testWebhookRetryAndDuplicateDelivery() {
  const DB = new FakeD1("refund_pending", 1);
  const tg = fakeTelegram();
  const update = {
    update_id: 700001,
    message: {
      from: { id: Number(USER_ID) },
      successful_payment: {
        currency: "XTR", total_amount: 250,
        invoice_payload: PAYLOAD,
        telegram_payment_charge_id: CHARGE
      }
    }
  };
  const makeRequest = secret => new Request("https://worker.test/telegram/webhook", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Telegram-Bot-Api-Secret-Token": secret },
    body: JSON.stringify(update)
  });
  try {
    const response = await handleTelegramUpdate(makeRequest(SECRET), envFor(DB));
    assert.equal(response.status, 200);
    assert.equal(DB.payment.status, "refunded");
    assert.equal(DB.ledger.length, 1);
    const duplicate = await handleTelegramUpdate(makeRequest(SECRET), envFor(DB));
    assert.equal(duplicate.status, 200);
    assert.equal(tg.calls, 1);
    assert.equal(DB.ledger.length, 1);
    const denied = await handleTelegramUpdate(makeRequest("wrong-secret"), envFor(DB));
    assert.equal(denied.status, 403);
    assert.equal(tg.calls, 1);
  } finally { tg.restore(); }
}

const tests = [
  ["successful refund and duplicate delivery", testSuccessfulRefundAndDuplicate],
  ["transient failure and retry", testTransientFailureCanRetry],
  ["CHARGE_ALREADY_REFUNDED reconciliation", testAlreadyRefundedReconciliation],
  ["concurrent deliveries share one lease", testConcurrentDeliveriesUseSingleLease],
  ["webhook retry, duplicate delivery, and secret guard", testWebhookRetryAndDuplicateDelivery]
];

let failed = 0;
for (const [name, run] of tests) {
  try {
    await run();
    console.log("PASS " + name);
  } catch (error) {
    failed += 1;
    console.error("FAIL " + name + ": " + (error?.stack || error));
  }
}
await rm(isolatedModule, { force: true });
console.log(`Stars refund simulation: ${tests.length - failed}/${tests.length} passed.`);
if (failed) process.exitCode = 1;
