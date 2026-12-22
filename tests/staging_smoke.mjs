import assert from "node:assert/strict";

const base = process.env.STAGING_BASE_URL;
const key = process.env.STAGING_TEST_KEY;
const testUserId = process.env.STAGING_TEST_USER_ID;
assert.ok(base && key && testUserId, "Missing staging test environment");

async function request(path, method = "GET", body) {
  let response, raw, data;
  for (let attempt = 0; attempt < 12; attempt++) {
    response = await fetch(new URL(path, base), {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Staging-Test-Key": key,
        "X-Staging-Test-User": testUserId,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
      cache: "no-store",
    });
    raw = await response.text();
    try { data = JSON.parse(raw); } catch { throw new Error(`${path}: non-JSON response ${response.status}: ${raw.slice(0, 300)}`); }
    if (response.status !== 401 || attempt === 11) break;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}: ${JSON.stringify(data)}`);
  return data;
}

async function requestAllowStatus(path, method = "GET", body) {
  const response = await fetch(new URL(path, base), { method, headers: { "Content-Type": "application/json", "X-Staging-Test-Key": key, "X-Staging-Test-User": testUserId }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(60000), cache: "no-store" });
  const raw = await response.text();
  let data; try { data = JSON.parse(raw); } catch { throw new Error(path + ": non-JSON response " + response.status + ": " + raw.slice(0, 300)); }
  return { status: response.status, data };
}

let health, healthError;
for (let attempt = 0; attempt < 12; attempt++) {
  try {
    const healthResponse = await fetch(new URL("/__staging/health", base), {
      headers: { "X-Staging-Test-Key": key, "X-Staging-Test-User": testUserId },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(healthResponse.status, 200, "Staging health endpoint must be available");
    health = await healthResponse.json();
    if (health.testAuthConfigured && health.testKeyHeaderMatches && health.testUserHeaderValid) break;
  } catch (error) {
    healthError = String(error);
  }
  await new Promise((resolve) => setTimeout(resolve, 2000));
}
assert.ok(health, `Staging health endpoint did not respond: ${healthError || "unknown error"}`);
assert.equal(health.environment, "staging");
assert.equal(health.database, "connected");
assert.equal(health.catalogMiners, 5);
assert.equal(health.testAuthConfigured, true, `Staging test secret must be bound: ${JSON.stringify(health)}`);
assert.equal(health.testKeyHeaderMatches, true, `Staging test key must be active: ${JSON.stringify(health)}`);
assert.equal(health.testUserHeaderValid, true, "Synthetic test user ID must pass validation");
assert.equal(health.telegramTestEnvironment, true, "Staging must use Telegram's dedicated test environment");
assert.equal(typeof health.telegramBotConfigured, "boolean", "Staging bot readiness must be exposed only as a boolean");

let profile = await request("/api/me");
console.log("PASS player creation");
assert.equal(Number(profile.coins), 100000, "Staging-only test account should start with 100,000 test Coins");
assert.equal(Number(profile.base.level), 1);

profile = await request("/api/buy", "POST", {
  miner_id: "pixel-miner-1",
  idempotency_key: `staging-pixel-${testUserId}`,
});
console.log("PASS Coins purchase");
let pixel = profile.miners.find((miner) => miner.id === "pixel-miner-1");
assert.equal(pixel.instances.length, 1, "Pixel purchase should create exactly one miner instance");
const instanceId = Number(pixel.instances[0].instance_id);
assert.ok(instanceId > 0);

profile = await request("/api/miner/upgrade", "POST", { instance_id: instanceId });
console.log("PASS miner upgrade");
pixel = profile.miners.find((miner) => miner.id === "pixel-miner-1");
let instance = pixel.instances.find((item) => Number(item.instance_id) === instanceId);
assert.equal(Number(instance.upgrade_level), 1);
assert.ok(Math.abs(Number(instance.incomePerHour) - 7.776) < 0.000001, "L1 Pixel hourly income should use +8% multiplier");

profile = await request("/api/base/upgrade", "POST", {});
console.log("PASS base upgrade");
assert.equal(Number(profile.base.level), 2);
assert.equal(Number(profile.base.incomeMultiplier), 1.12);
assert.equal(Number(profile.base.nextCost), 1000, "L2 to L3 base upgrade should use the 1,000 Coin minimum");
pixel = profile.miners.find((miner) => miner.id === "pixel-miner-1");
instance = pixel.instances.find((item) => Number(item.instance_id) === instanceId);
assert.ok(Math.abs(Number(instance.incomePerHour) - 8.70912) < 0.00001, "L1 Pixel income with L2 base should include both multipliers");
assert.equal(Number(instance.nextUpgradeCost), 75, "L1 Pixel next upgrade must cost 15% of base price");
assert.equal(Number(instance.saleRefund), 150, "Server must return the 30% sale refund");
assert.ok(Number(instance.upgradePaybackHours) > 0, "Server must expose miner upgrade payback");

for (const [level, expectedCost] of [[2,100],[3,125],[4,150]]) {
  profile = await request("/api/miner/upgrade", "POST", { instance_id: instanceId });
  pixel = profile.miners.find((miner) => miner.id === "pixel-miner-1");
  instance = pixel.instances.find((item) => Number(item.instance_id) === instanceId);
  assert.equal(Number(instance.upgrade_level), level);
  assert.equal(Number(instance.nextUpgradeCost), expectedCost, "Next miner upgrade cost must match the next level percentage");
}
assert.equal(Number(instance.upgrade_level), 4, "Miner must reach L4 before final upgrade");
profile = await request("/api/miner/upgrade", "POST", { instance_id: instanceId });
pixel = profile.miners.find((miner) => miner.id === "pixel-miner-1");
instance = pixel.instances.find((item) => Number(item.instance_id) === instanceId);
assert.equal(Number(instance.upgrade_level), 5, "Miner must reach L5");
assert.equal(Number(instance.nextUpgradeCost), 0, "L5 miner must have no next upgrade cost");
assert.ok(Math.abs(Number(instance.incomePerHour) - (7.2 * Math.pow(1.08,5) * 1.12)) < 0.00001, "L5 miner income must include the +8% per-level and L2 base multipliers");

for (const [level, expectedCost] of [[3,2000],[4,4000]]) {
  profile = await request("/api/base/upgrade", "POST", {});
  assert.equal(Number(profile.base.level), level);
  assert.equal(Number(profile.base.nextCost), expectedCost, "Dynamic base upgrade cost must respect the configured minimum");
}
profile = await request("/api/base/upgrade", "POST", {});
assert.equal(Number(profile.base.level), 5, "Base must reach maximum level");
assert.equal(Number(profile.base.incomeMultiplier), 1.75);
assert.equal(Number(profile.base.nextCost), 0, "Maximum base must have no next upgrade cost");
pixel = profile.miners.find((miner) => miner.id === "pixel-miner-1");
instance = pixel.instances.find((item) => Number(item.instance_id) === instanceId);
assert.ok(Math.abs(Number(instance.incomePerHour) - (7.2 * Math.pow(1.08,5) * 1.75)) < 0.00001, "L5 miner on L5 base must use the final combined income multiplier");
assert.ok(Number(profile.base.upgradePaybackHours) >= 0, "Base response must expose an upgrade payback estimate");

const snapshot = await request("/__staging/test/snapshot-cycle", "POST", {});
console.log("PASS active-cycle rate snapshot");
assert.equal(snapshot.claimReady, true);
assert.ok(Math.abs(Number(snapshot.snapshotRate) - Number(snapshot.expectedRate)) < 1e-10, "Active cycle must retain its pre-change rate");
assert.equal(Number(snapshot.claimableCoins), Number(snapshot.expectedReward), "Cycle reward must use the snapshotted rate after the catalog rate changes");

const coinsBeforeSnapshotClaim = Number(profile.coins);
const snapshotClaim = await request("/api/mining/claim", "POST", {});
assert.equal(Number(snapshotClaim.coins) - coinsBeforeSnapshotClaim, Number(snapshot.expectedReward), "Manual claim must pay the snapshotted four-hour reward");
console.log("PASS manual claim at snapshotted rate");

const currentRatePerHour = Number(snapshotClaim.ratePerHour);
assert.ok(currentRatePerHour > 0);
const beforeOverdue = await request("/__staging/test/state", "POST", {});
const expectedOverdueReward = Math.floor(14400 * currentRatePerHour / 3600 + Number(beforeOverdue.remainder));
await request("/__staging/test/advance-cycle", "POST", { overdueHours: 48 });
const overdueClaims = await Promise.allSettled([
  request("/api/mining/claim", "POST", {}),
  request("/api/mining/claim", "POST", {}),
]);
assert.equal(overdueClaims.filter((result) => result.status === "fulfilled").length, 1, "Concurrent duplicate manual claims must credit only once");
assert.equal(overdueClaims.filter((result) => result.status === "rejected").length, 1, "One concurrent duplicate manual claim must be rejected");
const rejectedClaim = overdueClaims.find((result) => result.status === "rejected");
assert.match(String(rejectedClaim.reason), /HTTP 409/, "Duplicate manual claim must return HTTP 409");
const afterOverdue = await request("/__staging/test/state", "POST", {});
assert.equal(Number(afterOverdue.coins) - Number(beforeOverdue.coins), expectedOverdueReward, "A 48-hour overdue cycle must credit exactly one four-hour cycle");
assert.equal(afterOverdue.claimReady, false);
assert.ok(Number(afterOverdue.cycleEndsAt) > Math.floor(Date.now() / 1000), "Manual claim must start the next four-hour cycle");
console.log("PASS 48-hour overdue cycle cap and concurrent claim idempotency");

await request("/__staging/test/enable-auto-claim", "POST", {});
const beforeAuto = await request("/__staging/test/state", "POST", {});
const expectedAutoReward = Math.floor(14400 * currentRatePerHour / 3600 + Number(beforeAuto.remainder));
await request("/__staging/test/advance-cycle", "POST", { overdueHours: 48 });
await Promise.all([
  request("/__staging/test/process-cycle", "POST", {}),
  request("/__staging/test/process-cycle", "POST", {}),
]);
const afterAuto = await request("/__staging/test/state", "POST", {});
assert.equal(afterAuto.autoClaim, true);
assert.equal(Number(afterAuto.coins) - Number(beforeAuto.coins), expectedAutoReward, "Auto-claim must credit exactly one four-hour cycle");
assert.equal(Number(afterAuto.autoClaimTransactions), Number(beforeAuto.autoClaimTransactions) + 1, "Concurrent Auto-claim processing must create exactly one transaction");
assert.equal(afterAuto.claimReady, false, "Auto-claim must not leave a manual claim pending");
assert.ok(Number(afterAuto.cycleEndsAt) > Math.floor(Date.now() / 1000), "Auto-claim must start the next four-hour cycle");
await request("/__staging/test/process-cycle", "POST", {});
const afterAutoRetry = await request("/__staging/test/state", "POST", {});
assert.equal(Number(afterAutoRetry.coins), Number(afterAuto.coins), "Repeated Auto-claim processing must not credit twice");
assert.equal(Number(afterAutoRetry.autoClaimTransactions), Number(afterAuto.autoClaimTransactions));
console.log("PASS Auto-claim, concurrent processing and retry idempotency");

const projection = await request("/__staging/test/drain-outbox", "POST", {});
assert.equal(Number(projection.outboxPending), 0, "All this test user's progress events should be projected");
assert.equal(Number(projection.snapshotMiningClaims), 3, "Snapshot must record the three successful manual/automatic mining claims");
assert.equal(Number(projection.referralContributions), 0, "A user without an inviter must not create referral contribution records");
const projectionRetry = await request("/__staging/test/drain-outbox", "POST", {});
assert.equal(Number(projectionRetry.snapshotMiningClaims), Number(projection.snapshotMiningClaims), "Outbox retry must not duplicate Snapshot events");
assert.equal(Number(projectionRetry.outboxProcessed), Number(projection.outboxProcessed), "Outbox retry must remain idempotent");
console.log("PASS progress outbox, Snapshot projection and retry idempotency");

const sold = await request("/api/miner/sell", "POST", { instance_id: instanceId });
console.log("PASS miner sale");
assert.equal(Number(sold.sale.refund), 150, "Pixel sale should refund 30% of its 500 Coin base price");

const finalProfile = await request("/api/me");
assert.equal(finalProfile.miners.find((miner) => miner.id === "pixel-miner-1").instances.length, 0);
assert.ok(Number(finalProfile.coins) > 0);
const finalProjection = await request("/__staging/test/drain-outbox", "POST", {});
assert.equal(Number(finalProjection.outboxPending), 0, "Sale progress event must also be projected");
assert.equal(Number(finalProjection.snapshotMinerSales), 1, "Snapshot must record the miner sale exactly once");
assert.equal(Number(finalProjection.snapshotMiningClaims), 3, "All three successful mining claims must remain in Snapshot history");
console.log("PASS miner sale Snapshot projection");

const referral = await request("/__staging/test/referral-flow", "POST", {});
assert.deepEqual(referral.contributions, [{ level: 1, count: 2 }, { level: 2, count: 2 }], "Referral contribution history must include two direct and two second-level events");
assert.equal(referral.rewards.length, 2, "Only the inviter and invited user should receive fixed qualification rewards");
assert.deepEqual(referral.rewards.map((reward) => ({ role: reward.role, amount: reward.amount, beneficiaryId: reward.beneficiaryId })).sort((a, b) => a.role.localeCompare(b.role)), [
  { role: "invitee", amount: 500, beneficiaryId: referral.childId },
  { role: "inviter", amount: 500, beneficiaryId: referral.parentId },
]);
assert.equal(referral.rewards.some((reward) => reward.beneficiaryId === referral.grandparentId), false, "Second-level referrals must not receive the fixed 500-token qualification bonus");
assert.equal(referral.snapshotEvents.length, 2, "Qualified referral Snapshot events must be projected for inviter and invitee");
console.log("PASS direct/second-level referral history and fixed 500-token qualification rules");

const starsMock = await request("/__staging/test/stars-mock-flow", "POST", {});
assert.equal(starsMock.success, true, `Mock Stars payment flow must pass: ${JSON.stringify(starsMock)}`);
assert.equal(starsMock.preCheckoutAccepted, true);
assert.equal(starsMock.paymentStatus, "paid");
assert.equal(starsMock.duplicateDeliveryCount, 2);
assert.equal(starsMock.starsPurchaseLedgerEntries, 1, "Duplicate successful_payment delivery must not duplicate the Stars ledger entry");
assert.equal(starsMock.invalidAmountPaymentStatus, "pending", "A payment with an incorrect amount must not be granted");
assert.equal(starsMock.unknownItemRefundStatus, "refunded", "An unknown item must trigger a mock refund");
assert.equal(starsMock.refundLedgerEntries, 1, "Refund must be recorded once");
assert.equal(starsMock.refundApiCalls, 1, "Duplicate delivery must not issue a second refund");
assert.deepEqual(starsMock.telegramApiCalls, ["answerPreCheckoutQuery", "refundStarPayment"], "Mock flow may call only the injected Telegram payment stubs");
console.log("PASS isolated Stars mock E2E: pre-checkout, successful payment, duplicate delivery, invalid amount, unknown-item refund");

const recoveryResponse = await requestAllowStatus("/__staging/test/stars-recovery-audit", "POST", {});
assert.equal(recoveryResponse.status, 200, "Stars recovery route must complete: " + JSON.stringify(recoveryResponse.data));
const starsRecovery = recoveryResponse.data;
assert.equal(starsRecovery.success, true, "Stars recovery after simulated interruption must pass: " + JSON.stringify(starsRecovery));
assert.equal(starsRecovery.firstWebhookStatus, 500);
assert.equal(starsRecovery.interruptedPaymentStatus, "refund_pending");
assert.equal(starsRecovery.interruptedAttempts, 1);
assert.equal(starsRecovery.secondWebhookStatus, 200);
assert.equal(starsRecovery.thirdDuplicateWebhookStatus, 200);
assert.equal(starsRecovery.finalPaymentStatus, "refunded");
assert.equal(starsRecovery.refundAttempts, 2);
assert.equal(starsRecovery.refundLock, null);
assert.equal(starsRecovery.refundLedgerEntries, 1);
assert.equal(starsRecovery.refundLedgerAmount, starsRecovery.expectedRefundAmount);
assert.equal(starsRecovery.refundApiCalls, 2);
assert.deepEqual(starsRecovery.telegramApiCalls, ["refundStarPayment", "refundStarPayment"]);
console.log("PASS Stars refund recovery after simulated interruption and exact ledger reconciliation");

const transientRetryResponse = await requestAllowStatus("/__staging/test/stars-transient-refund-retry-audit", "POST", {});
assert.equal(transientRetryResponse.status, 200, "Stars transient refund retry route must complete: " + JSON.stringify(transientRetryResponse.data));
const transientRetry = transientRetryResponse.data;
assert.equal(transientRetry.success, true, "Stars transient refund failure/retry must pass: " + JSON.stringify(transientRetry));
assert.equal(transientRetry.firstWebhookStatus, 500);
assert.equal(transientRetry.failedPaymentStatus, "refund_pending");
assert.equal(transientRetry.failedAttempts, 1);
assert.equal(transientRetry.leaseReleased, true);
assert.equal(transientRetry.transientErrorRecorded, true);
assert.equal(transientRetry.secondWebhookStatus, 200);
assert.equal(transientRetry.thirdDuplicateWebhookStatus, 200);
assert.equal(transientRetry.finalPaymentStatus, "refunded");
assert.equal(transientRetry.refundAttempts, 2);
assert.equal(transientRetry.refundLock, null);
assert.equal(transientRetry.finalError, null);
assert.equal(transientRetry.refundLedgerEntries, 1);
assert.equal(transientRetry.refundLedgerAmount, transientRetry.expectedRefundAmount);
assert.equal(transientRetry.refundApiCalls, 2);
assert.deepEqual(transientRetry.telegramApiCalls, ["refundStarPayment", "refundStarPayment"]);
console.log("PASS Stars transient refund failure releases lease, retries once and preserves exact ledger");


console.log(JSON.stringify({
  status: "passed",
  environment: "staging",
  testUserId,
  checks: ["health", "player creation", "Coins purchase", "miner upgrade progression L1-L5", "base upgrade progression L1-L5", "server income and payback fields", "active-cycle snapshot", "manual claim at old rate", "48-hour overdue cap", "concurrent manual-claim idempotency", "Auto-claim", "concurrent Auto-claim idempotency", "Auto-claim retry idempotency", "progress outbox projection", "Snapshot idempotency", "referral projection guard", "30% sale refund", "miner sale Snapshot projection", "direct and second-level referral contributions", "fixed 500-token inviter/invitee qualification rewards", "Stars refund recovery after interruption", "transient Stars refund failure and retry", "Stars refund ledger exact-once integrity"],
  finalCoins: Number(finalProfile.coins),
  minerInstanceId: instanceId,
}));
