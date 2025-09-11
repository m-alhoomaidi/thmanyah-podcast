import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export interface MultilingualContent {
  ar: string;
  en: string;
}

export interface OptionalMultilingualContent {
  ar?: string;
  en?: string;
}

export class MultilingualContentDto implements MultilingualContent {
  @ApiProperty({
    description: "Content in Arabic",
    example: "المحتوى باللغة العربية",
  })
  @IsString()
  ar: string;

  @ApiProperty({
    description: "Content in English",
    example: "Content in English",
  })
  @IsString()
  en: string;
}

export class OptionalMultilingualContentDto {
  @ApiProperty({
    description: "Content in Arabic (optional)",
    example: "المحتوى باللغة العربية",
    required: false,
  })
  @IsOptional()
  @IsString()
  ar?: string;

  @ApiProperty({
    description: "Content in English (optional)",
    example: "Content in English",
    required: false,
  })
  @IsOptional()
  @IsString()
  en?: string;
}

export function validateMultilingualContent(content: any): boolean {
  if (!content || typeof content !== "object") {
    return false;
  }
  return !!(content.ar || content.en);
}

export function createMultilingualContent(
  ar?: string,
  en?: string,
  fallback?: string
): MultilingualContent | null {
  if (!ar && !en && !fallback) {
    return null;
  }

  return {
    ar: ar || fallback || "",
    en: en || fallback || "",
  };
}


export function getMultilingualContent(
  content: MultilingualContent | OptionalMultilingualContent | null,
  language: string = "en",
  fallbackLanguage: string = "ar"
): string | null {
  if (!content) return null;

  if (language === "ar" && content.ar) return content.ar;
  if (language === "en" && content.en) return content.en;

  // Fallback
  if (fallbackLanguage === "ar" && content.ar) return content.ar;
  if (fallbackLanguage === "en" && content.en) return content.en;

  return null;
}
