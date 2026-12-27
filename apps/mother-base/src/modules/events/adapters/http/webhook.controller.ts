import {
  Controller,
  Headers,
  HttpCode,
  Inject,
  Logger,
  Post,
  RawBody,
  UnauthorizedException,
} from "@nestjs/common";
import { GITHUB_WEBHOOK_SECRET } from "./webhookSecret.token.js";
import verifySignature from "../github/verifySignature.js";

@Controller("webhooks")
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(
    @Inject(GITHUB_WEBHOOK_SECRET)
    private readonly webhookSecret: string,
  ) {}

  @Post("/github")
  @HttpCode(202)
  githubWebhook(
    @RawBody() payload: Buffer | undefined,
    @Headers("x-hub-signature-256") signature: string | undefined,
    @Headers("x-github-delivery") deliveryId: string | undefined,
  ): void {
    if (
      payload === undefined ||
      !verifySignature(this.webhookSecret, signature, payload)
    ) {
      this.logger.warn(`Rejected delivery ${deliveryId ?? "without an ID"}`);
      throw new UnauthorizedException();
    }
  }
}
