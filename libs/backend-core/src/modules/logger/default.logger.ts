import { Logger } from "@nestjs/common";
import { isObject } from "lodash";
import { ILogger } from "./interfaces/logger.interface";

export class DefaultLogger extends Logger implements ILogger {
  private defaultMetadata: Record<string, any> = {};

  constructor(context?: string, defaultMetadata?: Record<string, any>) {
    super(context || "DefaultLogger");
    this.defaultMetadata = defaultMetadata || {};
  }

  debug(message: string, metadata?: unknown): void {
    const meta = this.buildMessage(metadata);
    if (meta) {
      return super.debug(message, meta);
    }
    return super.debug(message);
  }

  log(message: string | any, metadata?: unknown): void {
    const meta = this.buildMessage(metadata);
    if (meta) {
      return super.log(message, meta);
    }
    return super.log(message);
  }

  warn(message: string | any, metadata?: unknown): void {
    const meta = this.buildMessage(metadata);
    if (meta) {
      return super.warn(message, meta);
    }
    return super.warn(message);
  }

  error(error: unknown, metadata?: unknown): void {
    const meta = this.buildMessage(metadata);
    if (meta) {
      return super.error(error, meta);
    }
    return super.error(error);
  }

  setMetadata(metadata: Record<string, any>): void {
    this.defaultMetadata = metadata;
  }

  alert(message: string, metadata?: unknown): void {
    const meta = this.buildMessage(metadata);
    const alertMessage = `[ALERT] ${message}`;
    if (meta) {
      return super.error(alertMessage, meta);
    }
    return super.error(alertMessage);
  }

  audit(message: string, metadata?: unknown): void {
    const meta = this.buildMessage(metadata);
    const auditMessage = `[AUDIT] ${message}`;
    if (meta) {
      return super.log(auditMessage, meta);
    }
    return super.log(auditMessage);
  }

  private buildMessage(metadata?: any) {
    try {
      if (!metadata) {
        return Object.keys(this.defaultMetadata).length > 0
          ? this.defaultMetadata
          : undefined;
      }

      if (isObject(metadata)) {
        return { ...this.defaultMetadata, ...metadata };
      }

      // For non-object metadata, wrap it in an object with default metadata
      if (Object.keys(this.defaultMetadata).length > 0) {
        return { ...this.defaultMetadata, data: metadata };
      }

      // For primitive metadata without default metadata, return as-is
      return metadata;
    } catch (error) {
      // Fallback in case of any errors
      return {
        __error: "Failed to build log message",
        __originalError: error instanceof Error ? error.message : String(error),
        __metadata: String(metadata),
      };
    }
  }
}
