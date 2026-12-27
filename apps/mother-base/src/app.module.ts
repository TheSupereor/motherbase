import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller.js";
import { EventsModule } from "./modules/events/events.module.js";

@Module({
  imports: [EventsModule],
  controllers: [HealthController],
})
export class AppModule {}
