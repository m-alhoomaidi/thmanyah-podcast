import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";

@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const className = context.getClass().name;
    const methodName = context.getHandler().name;

    return next.handle().pipe(
      tap(() => {
        const executionTime = Date.now() - startTime;

        // Track method execution time
        if (global.performanceService) {
          global.performanceService.recordQueryTime(executionTime);
        }

        // Log slow methods in development
        if (process.env.NODE_ENV === "development" && executionTime > 1000) {
          console.warn(
            `Slow method detected: ${className}.${methodName} took ${executionTime}ms`
          );
        }
      })
    );
  }
}
