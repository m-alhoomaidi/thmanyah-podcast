import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { CmsConfig } from "../interfaces";

export interface CmsEpisode {
  id: string;
  title: Record<string, string>;
  summary: Record<string, string>;
  description: Record<string, string>;
  slug: string;
  status: string;
  publishAt: Date;
  duration: number;
  audioUrl?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  podcastId: string;
  seasonId?: string;
  people: Array<{
    id: string;
    name: Record<string, string>;
    role: string;
  }>;
  tags: Array<{
    id: string;
    name: Record<string, string>;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CmsPodcast {
  id: string;
  title: Record<string, string>;
  description: Record<string, string>;
  slug: string;
  status: string;
  language: string;
  category: string;
  thumbnailUrl?: string;
  bannerUrl?: string;
  seasons: Array<{
    id: string;
    title: Record<string, string>;
    number: number;
    description: Record<string, string>;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CmsSearchResult {
  episodes: CmsEpisode[];
  podcasts: CmsPodcast[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CmsBatchEpisodesResponse {
  episodes: CmsEpisode[];
}

export interface CmsBatchPodcastsResponse {
  podcasts: CmsPodcast[];
}

export interface CmsHealthResponse {
  status: string;
  timestamp: string;
}

export interface CmsSearchEpisodesParams {
  q?: string;
  lang?: string;
  page?: number;
  limit?: number;
  status?: string;
  podcastId?: string;
}

export interface CmsSearchPodcastsParams {
  q?: string;
  lang?: string;
  page?: number;
  limit?: number;
  category?: string;
  language?: string;
}

export interface CmsSearchMultilingualParams {
  q: string;
  preferredLang?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class CmsClient implements OnModuleDestroy {
  private readonly logger = new Logger(CmsClient.name);
  private httpClient: AxiosInstance;

  constructor(private readonly config: CmsConfig) {
    this.httpClient = axios.create({
      baseURL: this.config.baseUrl,
      timeout: this.config.timeout || 10000,
      headers: {
        "Content-Type": "application/json",
        ...this.config.headers,
      },
    });

    this.setupInterceptors();
  }

  async onModuleDestroy() {
    // Cleanup if needed
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.httpClient.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        this.logger.debug(
          `Making request to ${config.method?.toUpperCase()} ${config.url}`
        );
        return config;
      },
      (error: Error) => {
        this.logger.error("Request interceptor error", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.httpClient.interceptors.response.use(
      (response: AxiosResponse) => {
        this.logger.debug(
          `Response received: ${response.status} ${response.config.url}`
        );
        return response;
      },
      (error: Error) => {
        this.logger.error(`Request failed: ${error.message}`, {
          url: (error as any).config?.url,
          method: (error as any).config?.method,
          status: (error as any).response?.status,
          data: (error as any).response?.data,
        });
        return Promise.reject(error);
      }
    );
  }

  private async makeRequest<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const maxRetries = this.config.retries || 3;
    const retryDelay = this.config.retryDelay || 1000;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response: AxiosResponse<T> = await this.httpClient.request({
          method,
          url,
          data,
          ...config,
        });

        return response.data;
      } catch (error) {
        const isLastAttempt = attempt === maxRetries;
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";

        if (isLastAttempt) {
          this.logger.error(`Request failed after ${maxRetries} attempts`, {
            url,
            method,
            error: errorMessage,
          });
          throw error;
        }

        this.logger.warn(
          `Request attempt ${attempt} failed, retrying in ${retryDelay}ms`,
          {
            url,
            method,
            error: errorMessage,
          }
        );

        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    }

    // This should never be reached due to the loop structure, but TypeScript needs it
    throw new Error("Request failed after all retry attempts");
  }

  /**
   * Get episode by ID
   */
  async getEpisode(id: string): Promise<CmsEpisode> {
    try {
      return await this.makeRequest<CmsEpisode>(
        "GET",
        `/api/v1/episodes/internal-api/${id}`
      );
    } catch (error) {
      this.logger.error(
        `Failed to get episode ${id}`,
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
  }

  /**
   * Get podcast by ID
   */
  async getPodcast(id: string): Promise<CmsPodcast> {
    try {
      return await this.makeRequest<CmsPodcast>(
        "GET",
        `/api/v1//podcasts/internal-api/${id}`
      );
    } catch (error) {
      this.logger.error(
        `Failed to get podcast ${id}`,
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
  }

  /**
   * Get multiple episodes by IDs
   */
  async getEpisodes(ids: string[]): Promise<CmsEpisode[]> {
    try {
      if (ids.length === 0) return [];

      const response = await this.makeRequest<CmsBatchEpisodesResponse>(
        "POST",
        "/api/v1//episodes/internal-api/batch",
        { ids }
      );

      return response.episodes;
    } catch (error) {
      this.logger.error(
        `Failed to get episodes ${ids.join(", ")}`,
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
  }

  /**
   * Get multiple podcasts by IDs
   */
  async getPodcasts(ids: string[]): Promise<CmsPodcast[]> {
    try {
      if (ids.length === 0) return [];

      const response = await this.makeRequest<CmsBatchPodcastsResponse>(
        "POST",
        "/api/v1//podcasts/internal-api/batch",
        { ids }
      );

      return response.podcasts;
    } catch (error) {
      this.logger.error(
        `Failed to get podcasts ${ids.join(", ")}`,
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<CmsHealthResponse> {
    try {
      return await this.makeRequest<CmsHealthResponse>("GET", "/health");
    } catch (error) {
      this.logger.error(
        "CMS health check failed",
        error instanceof Error ? error : new Error(String(error))
      );
      throw error;
    }
  }

  /**
   * Get client instance for advanced usage
   */
  getClient(): AxiosInstance {
    return this.httpClient;
  }
}
