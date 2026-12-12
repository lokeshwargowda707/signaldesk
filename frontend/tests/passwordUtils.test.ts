import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  evaluatePasswordStrength,
  generateSixDigitOtp,
  generateStrongPassword,
} from "../src/utils/passwordUtils.ts";

describe("passwordUtils", () => {
  it("flags weak passwords and accepts strong complex passwords", () => {
    const weak = evaluatePasswordStrength("abc123");
    assert.equal(weak.isAcceptable, false);
    assert.ok(weak.score <= 2);

    const strong = evaluatePasswordStrength("SignalDesk@2026");
    assert.equal(strong.isAcceptable, true);
    assert.equal(strong.score, 4);
    assert.equal(strong.label, "Very Strong");
  });

  it("generates strong 14-character passwords passing all complexity checks", () => {
    const pwd = generateStrongPassword(14);
    assert.equal(pwd.length, 14);
    const res = evaluatePasswordStrength(pwd);
    assert.equal(res.isAcceptable, true);
    assert.equal(res.score, 4);
  });

  it("generates 6-digit numeric OTP codes", () => {
    const otp = generateSixDigitOtp();
    assert.match(otp, /^\d{6}$/);
  });
});
