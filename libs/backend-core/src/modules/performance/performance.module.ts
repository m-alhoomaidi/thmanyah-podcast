import { Global, Module } from "@nestjs/common";
import { PerformanceService } from "./performance.service";
import { CacheModule } from "../../providers/cache/cache.module";
import { PrismaModule } from "../../providers/prisma/prisma.module";

@Global()
@Module({
  imports: [CacheModule, PrismaModule],
  providers: [PerformanceService],
  exports: [PerformanceService],
})
export class PerformanceModule {}
