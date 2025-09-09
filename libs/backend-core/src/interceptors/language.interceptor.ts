import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class LanguageInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const isBackOffice = request.headers['x-back-office'] === 'true';
    const language =
      request.headers['accept-language']?.split(',')[0] === 'ar' ? 'ar' : 'en';

    return next
      .handle()
      .pipe(
        map((data) => this.transformResponse(data, language, isBackOffice)),
      );
  }

  private transformResponse(
    data: any,
    language: string,
    isBackOffice: boolean,
  ): any {
    let result = data;
    if (Array.isArray(data)) {
      result = data.map((item) =>
        this.extractLanguageBasedObject(item, language, isBackOffice),
      );
    }
    if (typeof data === 'object' && data !== null) {
      result = this.extractLanguageBasedObject(data, language, isBackOffice);
    }
    return result;
  }
  private extractLanguageBasedObject(
    data: any,
    lang: string,
    isBackOffice: boolean = false,
  ): any {
    // if (isBackOffice) {
    //   return data;
    // }
    if (typeof data !== 'object' || data === null || data instanceof Date)
      return data;
    if (
      typeof data === 'string' ||
      typeof data === 'number' ||
      typeof data === 'boolean'
    ) {
      return data;
    }

    if (typeof data === 'object' && !Array.isArray(data) && isBackOffice) {
      const result: Record<string, any> = {};
      for (const key in data) {
        result[key] = data[key];
        if (data[key]?.hasOwnProperty(lang)) {
          result[`current${key.charAt(0).toUpperCase() + key.slice(1)}`] =
            data[key][lang];
        }
      }
      return result;
    }
    if (data.hasOwnProperty(lang) && !!!isBackOffice) {
      return data[lang];
    }

    if (typeof data === 'object' && !Array.isArray(data) && !isBackOffice) {
      const result: Record<string, any> = {};
      for (const key in data) {
        result[key] = this.extractLanguageBasedObject(
          data[key],
          lang,
          isBackOffice,
        );
      }
      return result;
    }
    if (Array.isArray(data)) {
      return data.map((item: any) =>
        this.extractLanguageBasedObject(item, lang, isBackOffice),
      );
    }

    return data;
  }
}
