import { Module } from "@nestjs/common";
import { WebhookController } from "./adapters/http/webhook.controller.js";
import { GITHUB_WEBHOOK_SECRET } from "./adapters/http/webhookSecret.token.js";

@Module({
  controllers: [WebhookController],
  providers: [
    {
      provide: GITHUB_WEBHOOK_SECRET,
      useFactory: (): string => {
        const secret = process.env.GITHUB_WEBHOOK_SECRET;
        if (!secret) {
          throw new Error("GITHUB_WEBHOOK_SECRET not configured");
        }
        return secret;
      },
    },
  ],
})
export class EventsModule {}
