import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsString,
  IsEnum,
  IsBoolean,
} from "class-validator";
import { SortOrder } from "../enums/common.enums";

/**
 * Common DTOs used across CMS and Discovery services
 */

export class PaginationQueryDto {
  @ApiPropertyOptional({
    description: "Page number",
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: "Number of items per page",
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

export class PaginationResponseDto {
  @ApiProperty({
    description: "Current page number",
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: "Number of items per page",
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: "Total number of items",
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: "Total number of pages",
    example: 10,
  })
  totalPages: number;
}

export class PaginatedResponseDto<T> extends PaginationResponseDto {
  @ApiProperty({
    description: "Array of items",
    type: "array",
  })
  data: T[];
}

export class SortQueryDto {
  @ApiPropertyOptional({
    description: "Field to sort by",
    example: "createdAt",
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    description: "Sort order",
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.DESC;
}

export class SearchQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: "Search query",
    example: "technology podcast",
  })
  @IsOptional()
  @IsString()
  q?: string;
}

export class FilterQueryDto {
  @ApiPropertyOptional({
    description: "Include soft deleted items",
    example: false,
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === "true" || value === true)
  @IsBoolean()
  includeDeleted?: boolean = false;
}

export class IdParamDto {
  @ApiProperty({
    description: "Unique identifier",
    example: "clxxxxx",
  })
  @IsString()
  id: string;
}

export class SlugParamDto {
  @ApiProperty({
    description: "URL-friendly identifier",
    example: "episode-about-technology",
  })
  @IsString()
  slug: string;
}

export class ApiSuccessResponseDto<T> {
  @ApiProperty({
    description: "Success status",
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: "Response data",
  })
  data: T;

  @ApiPropertyOptional({
    description: "Optional message",
    example: "Operation completed successfully",
  })
  message?: string;
}

export class ApiErrorResponseDto {
  @ApiProperty({
    description: "Success status",
    example: false,
  })
  success: boolean;

  @ApiProperty({
    description: "Error information",
    example: {
      code: "VALIDATION_ERROR",
      message: "Invalid input data",
      details: {},
    },
  })
  error: {
    code: string;
    message: string;
    details?: any;
  };

  @ApiProperty({
    description: "Error timestamp",
    example: "2024-01-15T10:00:00.000Z",
  })
  timestamp: string;
}
