import { describe, expect, it } from "vitest";
import verifySignature from "../../../../../src/modules/events/adapters/github/verifySignature.ts";
import { createHmac } from "node:crypto";

const test_github_sec = "It's a Secret to Everybody";
const test_payload = "Hello, World!";
const test_header =
  "sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17";

describe("GitHub webhook", () => {
  it("should be true on test payload", () => {
    expect(
      verifySignature(test_github_sec, test_header, Buffer.from(test_payload)),
    ).toBe(true);
  });

  it("should be false if secret is wrong", () => {
    expect(
      verifySignature(
        "Lovely Day Outside",
        test_header,
        Buffer.from(test_payload),
      ),
    ).toBe(false);
  });

  it("should be false if body is wrong", () => {
    expect(
      verifySignature(
        test_github_sec,
        test_header,
        Buffer.from("Hello World!"),
      ),
    ).toBe(false);
  });

  it("should be false if there is no header", () => {
    expect(
      verifySignature(test_github_sec, undefined, Buffer.from(test_payload)),
    ).toBe(false);
  });

  it("should be false if header is wrong", () => {
    expect(
      verifySignature(
        test_github_sec,
        "757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17",
        Buffer.from(test_payload),
      ),
    ).toBe(false);
  });

  it("should be false if header has different size", () => {
    expect(
      verifySignature(
        test_github_sec,
        test_header + "123",
        Buffer.from(test_payload),
      ),
    ).toBe(false);
  });

  it("should be false if it changes json", () => {
    const raw = '{"hello": "world.",\n "id": 1 }';
    const hmac = createHmac("sha256", test_github_sec)
      .update(raw)
      .digest("hex");

    expect(
      verifySignature(test_github_sec, "sha256=" + hmac, Buffer.from(raw)),
    ).toBe(true);
    const reparsed = JSON.stringify(JSON.parse(raw));
    expect(
      verifySignature(test_github_sec, "sha256=" + hmac, Buffer.from(reparsed)),
    ).toBe(false);
  });
});
