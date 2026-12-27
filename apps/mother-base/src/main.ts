import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { AppModule } from "./app.module.js";
import { eventType } from "@motherbase/codec";
import { Logger } from "@nestjs/common";

const app = await NestFactory.create<NestFastifyApplication>(
  AppModule,
  new FastifyAdapter(),
  // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment -- Rule does not need to apply here
  { rawBody: true },
);
await app.listen(Number(process.env.PORT ?? 3000), "0.0.0.0");

new Logger("Bootstrap").log(
  `Codec bridge OK: ${eventType("github", "push", 1)}`,
);
