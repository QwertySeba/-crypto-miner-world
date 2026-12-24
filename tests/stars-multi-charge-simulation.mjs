import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { copyFile, rm } from "node:fs/promises";

const source = new URL("../worker.js", import.meta.url);
const isolatedModule = join(tmpdir(), "cmw-stars-multi-charge-" + process.pid + ".mjs");
await copyFile(source, isolatedModule);
const { handleTelegramUpdate } = await import(pathToFileURL(isolatedModule).href);

const USER_ID = "987654321";
const PAYLOAD = "autoclaim:" + USER_ID + ":reusable-invoice";
const BOT_TOKEN = "simulation-bot-token-never-real";
const SECRET = createHash("sha256").update(BOT_TOKEN).digest("hex");

class FakeD1 {
  constructor() {
    this.payment = {
      id: 1, telegram_id: USER_ID, payload: PAYLOAD, amount: 250,
      currency: "XTR", status: "pending", charge_id: null, paid_at: null,
      terms_version: "2026-12-24-v1", terms_accepted_at: "2026-12-24 08:00:00"
    };
    this.player = { telegram_id: USER_ID, auto_claim: 0 };
    this.charges = new Map();
    this.transactions = [];
  }
  prepare(sql) {
    const db = this;
    return {
      sql, values: [],
      bind(...values) { this.values = values; return this; },
      async first() { return db.first(this.sql, this.values); },
      async run() { return db.execute(this.sql, this.values, 0); }
    };
  }
  async first(sql, v) {
    if (sql.includes("FROM star_payments WHERE payload=?")) {
      return this.payment.payload === v[0] ? { ...this.payment } : null;
    }
    if (sql.includes("FROM star_payment_charges WHERE charge_id=?")) {
      const row = this.charges.get(v[0]);
      return row ? { ...row } : null;
    }
    throw new Error("Unexpected FakeD1.first SQL: " + sql);
  }
  async execute(sql, v, previousChanges = 0) {
    if (sql.startsWith("INSERT OR IGNORE INTO star_payment_charges")) {
      const [paymentId, payload, id, charge, amount, currency] = v;
      if (this.charges.has(charge)) return { meta: { changes: 0 } };
      this.charges.set(charge, {
        payment_id: paymentId, payload, telegram_id: id, charge_id: charge,
        amount, currency, status: "received", refund_attempts: 0,
        refund_locked_until: null, refund_last_error: null, refunded_at: null
      });
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE players SET auto_claim=1")) {
      const [id, paymentId, payerId, charge] = v;
      const row = this.charges.get(charge);
      const ok = id === USER_ID && payerId === USER_ID && paymentId === this.payment.id &&
        this.player.auto_claim === 0 && this.payment.status === "pending" &&
        row?.status === "received";
      if (!ok) return { meta: { changes: 0 } };
      this.player.auto_claim = 1;
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payment_charges SET status='granted'")) {
      const row = this.charges.get(v[0]);
      if (!previousChanges || !row || row.status !== "received") return { meta: { changes: 0 } };
      row.status = "granted";
      row.paid_at = "2026-12-24 00:00:00";
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payments SET status='paid'")) {
      const [charge, paymentId, chargeAgain] = v;
      const row = this.charges.get(chargeAgain);
      if (paymentId !== this.payment.id || this.payment.status !== "pending" || row?.status !== "granted") {
        return { meta: { changes: 0 } };
      }
      this.payment.status = "paid";
      this.payment.charge_id ??= charge;
      this.payment.paid_at = "2026-12-24 00:00:00";
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("INSERT INTO transactions") && sql.includes("'purchase'")) {
      const [id, reference, charge] = v;
      const row = this.charges.get(charge);
      if (!row || row.status !== "granted" || this.transactions.some(t => t.reference === reference)) {
        return { meta: { changes: 0 } };
      }
      this.transactions.push({ telegram_id: id, type: "purchase", asset: "stars", amount: -250, reference });
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payment_charges SET status='refund_pending'")) {
      const [lease, charge, payload, id, now] = v;
      const row = this.charges.get(charge);
      const eligible = row && row.payload === payload && row.telegram_id === id &&
        (row.status === "received" || (row.status === "refund_pending" && Number(row.refund_locked_until || 0) <= now));
      if (!eligible) return { meta: { changes: 0 } };
      row.status = "refund_pending";
      row.refund_attempts += 1;
      row.refund_locked_until = lease;
      row.refund_last_error = null;
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payment_charges SET status='refunded'")) {
      const [charge, lease] = v;
      const row = this.charges.get(charge);
      if (!row || row.status !== "refund_pending" || row.refund_locked_until !== lease) {
        return { meta: { changes: 0 } };
      }
      row.status = "refunded";
      row.refunded_at ??= "2026-12-24 00:00:00";
      row.refund_locked_until = null;
      row.refund_last_error = null;
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("INSERT INTO transactions") && sql.includes("'refund'")) {
      const [charge, chargeAgain] = v;
      const row = this.charges.get(charge);
      const reference = "stars-refund:" + chargeAgain;
      if (!previousChanges || !row || row.status !== "refunded" ||
          this.transactions.some(t => t.reference === reference)) return { meta: { changes: 0 } };
      this.transactions.push({ telegram_id: row.telegram_id, type: "refund", asset: "stars", amount: row.amount, reference });
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payments SET status='refunded'")) {
      const [paymentId, notNull, paymentIdAgain] = v;
      const hasGranted = [...this.charges.values()].some(c => c.payment_id === paymentIdAgain && c.status === "granted");
      if (paymentId !== this.payment.id || notNull === null || this.payment.status !== "pending" || hasGranted) {
        return { meta: { changes: 0 } };
      }
      this.payment.status = "refunded";
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE star_payment_charges SET refund_locked_until=NULL")) {
      const [message, charge, lease] = v;
      const row = this.charges.get(charge);
      if (!row || row.status !== "refund_pending" || row.refund_locked_until !== lease) return { meta: { changes: 0 } };
      row.refund_locked_until = null;
      row.refund_last_error = message;
      return { meta: { changes: 1 } };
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

const DB = new FakeD1();
let refundCalls = 0;
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url) => {
  if (!String(url).includes("/refundStarPayment")) throw new Error("Unexpected request: " + url);
  refundCalls += 1;
  return new Response(JSON.stringify({ ok: true, result: true }), { status: 200 });
};
const env = { DB, BOT_TOKEN };
const makeUpdate = charge => ({
  update_id: 700001,
  message: {
    from: { id: Number(USER_ID) },
    successful_payment: {
      currency: "XTR", total_amount: 250,
      invoice_payload: PAYLOAD,
      telegram_payment_charge_id: charge
    }
  }
});
const request = charge => new Request("https://worker.test/telegram/webhook", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Telegram-Bot-Api-Secret-Token": SECRET },
  body: JSON.stringify(makeUpdate(charge))
});

try {
  const first = await handleTelegramUpdate(request("charge-first"), env);
  assert.equal(first.status, 200);
  assert.equal(DB.player.auto_claim, 1);
  assert.equal(DB.payment.status, "paid");
  assert.equal(DB.charges.get("charge-first").status, "granted");

  const second = await handleTelegramUpdate(request("charge-second"), env);
  assert.equal(second.status, 200);
  assert.equal(DB.charges.get("charge-second").status, "refunded");
  assert.equal(refundCalls, 1);

  const duplicate = await handleTelegramUpdate(request("charge-second"), env);
  assert.equal(duplicate.status, 200);
  assert.equal(refundCalls, 1, "duplicate webhook must not refund the same charge twice");

  assert.equal(DB.transactions.filter(t => t.type === "purchase").length, 1);
  assert.equal(DB.transactions.filter(t => t.type === "refund").length, 1);
  console.log("PASS reusable invoice: one charge grants once, second charge refunded, duplicate webhook idempotent.");
} finally {
  globalThis.fetch = originalFetch;
  await rm(isolatedModule, { force: true });
}
