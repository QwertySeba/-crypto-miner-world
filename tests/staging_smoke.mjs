import assert from "node:assert/strict";

const base = process.env.STAGING_BASE_URL;
const key = process.env.STAGING_TEST_KEY;
const testUserId = process.env.STAGING_TEST_USER_ID;
assert.ok(base && key && testUserId, "Missing staging test environment");

async function request(path, method = "GET", body) {
  const response = await fetch(new URL(path, base), {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Staging-Test-Key": key,
      "X-Staging-Test-User": testUserId,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { throw new Error(`${path}: non-JSON response ${response.status}: ${raw.slice(0, 300)}`); }
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}: ${JSON.stringify(data)}`);
  return data;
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
assert.equal(health.testKeyHeaderPresent, true, "Test key header must reach the Worker");
assert.equal(health.testKeyHeaderMatches, true, `Test key header must match secret binding: ${JSON.stringify(health)}`);
assert.equal(health.testSecretFingerprint, health.testHeaderFingerprint, `Secret/header fingerprints differ: ${JSON.stringify(health)}`);
assert.equal(health.testUserHeaderValid, true, "Synthetic test user ID must pass validation");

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

await request("/__staging/test/advance-cycle", "POST", {});
const coinsBeforeClaim = Number(profile.coins);
const claimedProfile = await request("/api/mining/claim", "POST", {});
console.log("PASS four-hour manual claim");
assert.ok(Number(claimedProfile.coins) > coinsBeforeClaim, "Manual four-hour claim should credit a positive reward");

const sold = await request("/api/miner/sell", "POST", { instance_id: instanceId });
console.log("PASS miner sale");
assert.equal(Number(sold.sale.refund), 150, "Pixel sale should refund 30% of its 500 Coin base price");

const finalProfile = await request("/api/me");
assert.equal(finalProfile.miners.find((miner) => miner.id === "pixel-miner-1").instances.length, 0);
assert.ok(Number(finalProfile.coins) > 0);

console.log(JSON.stringify({
  status: "passed",
  environment: "staging",
  testUserId,
  checks: ["health", "player creation", "Coins purchase", "miner upgrade", "base upgrade", "four-hour claim", "30% sale refund"],
  finalCoins: Number(finalProfile.coins),
  minerInstanceId: instanceId,
}));
