import { DynamicModule, Global, Module, Scope } from '@nestjs/common';
import { LoggerModuleOptions } from './interfaces/logger-options.interface';
import { LoggerProvider } from './logger.provider';

@Global()
@Module({})
export class LoggerModule {
  static forRoot(options?: LoggerModuleOptions): DynamicModule {
    return {
      module: LoggerModule,
      global: true,
      providers: [
        {
          provide: LoggerProvider,
          useClass: LoggerProvider,
          scope: Scope.TRANSIENT, // Each injection creates a new instance with correct context
        },
      ],
      exports: [LoggerProvider],
    };
  }

  static forRootAsync(options: {
    useFactory: (...args: any[]) => Promise<LoggerModuleOptions> | LoggerModuleOptions;
    inject?: any[];
  }): DynamicModule {
    return {
      module: LoggerModule,
      global: true,
      providers: [
        {
          provide: 'LOGGER_OPTIONS',
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        {
          provide: LoggerProvider,
          useClass: LoggerProvider,
          scope: Scope.TRANSIENT,
        },
      ],
      exports: [LoggerProvider],
    };
  }
}
