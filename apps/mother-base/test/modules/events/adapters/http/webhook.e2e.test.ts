import { createHmac } from "node:crypto";
import { describe, beforeAll, afterAll, it, expect } from "vitest";
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { Test } from "@nestjs/testing";

import { AppModule } from "../../../../../src/app.module.js";
import { GITHUB_WEBHOOK_SECRET } from "../../../../../src/modules/events/adapters/http/webhookSecret.token.js";

const testSecret = "test-secret-not-real";
const testJson = '{"hello": "world.",\n "id": 1 }';
const testHmac =
  "sha256=" + createHmac("sha256", testSecret).update(testJson).digest("hex");

describe("POST /webhooks/github", () => {
  let app: NestFastifyApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(GITHUB_WEBHOOK_SECRET)
      .useValue(testSecret)
      .compile();
    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment -- Rule does not need to apply here
      { rawBody: true },
    );
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("base test - 202 response", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/webhooks/github",
      headers: {
        "content-type": "application/json",
        "x-hub-signature-256": testHmac,
      },
      payload: testJson,
    });

    expect(response.statusCode).toBe(202);
    expect(response.body).toEqual("");
  });

  it("no header - 401 response", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/webhooks/github",
      headers: {
        "content-type": "application/json",
      },
      payload: testJson,
    });

    expect(response.statusCode).toBe(401);
  });

  it("wrong signature - 401 response", async () => {
    const testJson_401 = '{"brown": "fox.",\n "id": 1 }';
    const testHmac_401 =
      "sha256=" +
      createHmac("sha256", testSecret).update(testJson_401).digest("hex");
    const response = await app.inject({
      method: "POST",
      url: "/webhooks/github",
      headers: {
        "content-type": "application/json",
        "x-hub-signature-256": testHmac_401,
      },
      payload: testJson,
    });

    expect(response.statusCode).toBe(401);
  });

  it("malformed signature - 401 response", async () => {
    const testHmac_malformed =
      "sha1=" + createHmac("sha256", testSecret).update(testJson).digest("hex");
    const response = await app.inject({
      method: "POST",
      url: "/webhooks/github",
      headers: {
        "content-type": "application/json",
        "x-hub-signature-256": testHmac_malformed,
      },
      payload: testJson,
    });

    expect(response.statusCode).toBe(401);
  });
});
