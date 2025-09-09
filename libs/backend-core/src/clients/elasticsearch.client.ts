import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import { Client } from "@elastic/elasticsearch";
import {
  ElasticsearchConfig,
  ElasticsearchIndexConfig,
  ElasticsearchSearchConfig,
} from "../interfaces";

@Injectable()
export class ElasticsearchClient implements OnModuleDestroy {
  private readonly logger = new Logger(ElasticsearchClient.name);
  private client: Client;

  constructor(private readonly config: ElasticsearchConfig) {
    this.client = new Client({
      node: this.config.node,
      auth: this.config.auth,
      tls: this.config.tls,
      requestTimeout: this.config.requestTimeout || 30000,
      pingTimeout: this.config.pingTimeout || 3000,
      sniffOnStart: this.config.sniffOnStart || false,
      sniffInterval: this.config.sniffInterval,
      maxRetries: this.config.maxRetries || 3,
    });
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  /**
   * Get Elasticsearch client instance
   */
  getClient(): Client {
    return this.client;
  }

  /**
   * Test connection to Elasticsearch
   */
  async ping(): Promise<boolean> {
    try {
      const response = await this.client.ping();
      this.logger.log("Elasticsearch ping successful");
      return true;
    } catch (error) {
      this.logger.error("Elasticsearch ping failed", error);
      return false;
    }
  }

  /**
   * Disconnect from Elasticsearch
   */
  async disconnect(): Promise<void> {
    try {
      await this.client.close();
      this.logger.log("Elasticsearch client disconnected successfully");
    } catch (error) {
      this.logger.error("Failed to disconnect from Elasticsearch", error);
    }
  }

  // Index operations
  /**
   * Create an index
   */
  async createIndex(
    name: string,
    mappings?: any,
    settings?: any
  ): Promise<void> {
    try {
      const body: any = {};
      if (mappings) body.mappings = mappings;
      if (settings) body.settings = settings;

      await this.client.indices.create({
        index: name,
        body: Object.keys(body).length > 0 ? body : undefined,
      });
      this.logger.log(`Index created: ${name}`);
    } catch (error) {
      this.logger.error(`Failed to create index: ${name}`, error);
      throw error;
    }
  }

  /**
   * Delete an index
   */
  async deleteIndex(name: string): Promise<void> {
    try {
      await this.client.indices.delete({ index: name });
      this.logger.log(`Index deleted: ${name}`);
    } catch (error) {
      this.logger.error(`Failed to delete index: ${name}`, error);
      throw error;
    }
  }

  /**
   * Check if index exists
   */
  async indexExists(name: string): Promise<boolean> {
    try {
      const response = await this.client.indices.exists({ index: name });
      return true;
    } catch (error) {
      this.logger.error(`Failed to check index existence: ${name}`, error);
      return false;
    }
  }

  /**
   * Get index mapping
   */
  async getMapping(index: string): Promise<any> {
    try {
      const response = await this.client.indices.getMapping({ index });
      return response;
    } catch (error) {
      this.logger.error(`Failed to get mapping for index: ${index}`, error);
      throw error;
    }
  }

  /**
   * Update index mapping
   */
  async updateMapping(index: string, mappings: any): Promise<void> {
    try {
      await this.client.indices.putMapping({
        index,
        body: mappings,
      });
      this.logger.log(`Mapping updated for index: ${index}`);
    } catch (error) {
      this.logger.error(`Failed to update mapping for index: ${index}`, error);
      throw error;
    }
  }

  // Document operations
  /**
   * Index a document
   */
  async indexDocument(
    config: ElasticsearchIndexConfig & { id?: string }
  ): Promise<any> {
    try {
      const response = await this.client.index({
        index: config.index,
        id: config.id,
        body: config.body,
        refresh: config.refresh,
        timeout: config.timeout,
      });
      this.logger.debug(
        `Document indexed in ${config.index}${
          config.id ? ` with id: ${config.id}` : ""
        }`
      );
      return response;
    } catch (error) {
      this.logger.error(`Failed to index document in ${config.index}`, error);
      throw error;
    }
  }

  /**
   * Get a document by ID
   */
  async getDocument(index: string, id: string): Promise<any> {
    try {
      const response = await this.client.get({
        index,
        id,
      });
      return response;
    } catch (error) {
      this.logger.error(
        `Failed to get document from ${index} with id: ${id}`,
        error
      );
      throw error;
    }
  }

  /**
   * Update a document
   */
  async updateDocument(
    index: string,
    id: string,
    body: any,
    refresh?: boolean
  ): Promise<any> {
    try {
      const response = await this.client.update({
        index,
        id,
        body: { doc: body },
        refresh,
      });
      this.logger.debug(`Document updated in ${index} with id: ${id}`);
      return response;
    } catch (error) {
      this.logger.error(
        `Failed to update document in ${index} with id: ${id}`,
        error
      );
      throw error;
    }
  }

  /**
   * Delete a document
   */
  async deleteDocument(
    index: string,
    id: string,
    refresh?: boolean
  ): Promise<any> {
    try {
      const response = await this.client.delete({
        index,
        id,
        refresh,
      });
      this.logger.debug(`Document deleted from ${index} with id: ${id}`);
      return response;
    } catch (error) {
      this.logger.error(
        `Failed to delete document from ${index} with id: ${id}`,
        error
      );
      throw error;
    }
  }

  /**
   * Check if document exists
   */
  async documentExists(index: string, id: string): Promise<boolean> {
    try {
      const response = await this.client.exists({ index, id });
      return true;
    } catch (error) {
      this.logger.error(
        `Failed to check document existence in ${index} with id: ${id}`,
        error
      );
      return false;
    }
  }

  // Search operations
  /**
   * Search documents
   */
  async search(config: ElasticsearchSearchConfig): Promise<any> {
    try {
      const response = await this.client.search({
        index: config.index,
        body: config.body,
        size: config.size,
        from: config.from,
        sort: config.sort,
        timeout: config.timeout,
      });
      this.logger.debug(`Search performed on index: ${config.index}`);
      return response;
    } catch (error) {
      this.logger.error(`Failed to search in index: ${config.index}`, error);
      throw error;
    }
  }

  /**
   * Search with query string
   */
  async searchByQuery(
    index: string,
    query: string,
    size?: number,
    from?: number
  ): Promise<any> {
    return this.search({
      index,
      body: {
        query: {
          query_string: {
            query,
          },
        },
      },
      size,
      from,
    });
  }

  /**
   * Search with match query
   */
  async searchByMatch(
    index: string,
    field: string,
    value: any,
    size?: number,
    from?: number
  ): Promise<any> {
    return this.search({
      index,
      body: {
        query: {
          match: {
            [field]: value,
          },
        },
      },
      size,
      from,
    });
  }

  /**
   * Search with term query (exact match)
   */
  async searchByTerm(
    index: string,
    field: string,
    value: any,
    size?: number,
    from?: number
  ): Promise<any> {
    return this.search({
      index,
      body: {
        query: {
          term: {
            [field]: value,
          },
        },
      },
      size,
      from,
    });
  }

  /**
   * Search with range query
   */
  async searchByRange(
    index: string,
    field: string,
    range: { gte?: any; lte?: any; gt?: any; lt?: any },
    size?: number,
    from?: number
  ): Promise<any> {
    return this.search({
      index,
      body: {
        query: {
          range: {
            [field]: range,
          },
        },
      },
      size,
      from,
    });
  }

  /**
   * Multi-search
   */
  async multiSearch(
    searches: Array<{ index: string; body: any }>
  ): Promise<any> {
    try {
      const body = searches.flatMap((search) => [
        { index: search.index },
        search.body,
      ]);

      const response = await this.client.msearch({ body });
      this.logger.debug(`Multi-search performed on ${searches.length} queries`);
      return response;
    } catch (error) {
      this.logger.error("Failed to perform multi-search", error);
      throw error;
    }
  }

  // Bulk operations
  /**
   * Bulk operations
   */
  async bulk(operations: any[]): Promise<any> {
    try {
      const response = await this.client.bulk({
        body: operations,
        refresh: "wait_for",
      });
      this.logger.debug(
        `Bulk operation performed with ${operations.length / 2} operations`
      );
      return response;
    } catch (error) {
      this.logger.error("Failed to perform bulk operation", error);
      throw error;
    }
  }

  /**
   * Bulk index documents
   */
  async bulkIndex(
    index: string,
    documents: Array<{ id?: string; body: any }>
  ): Promise<any> {
    const operations = documents.flatMap((doc) => [
      { index: { _index: index, _id: doc.id } },
      doc.body,
    ]);
    return this.bulk(operations);
  }

  /**
   * Bulk update documents
   */
  async bulkUpdate(
    index: string,
    documents: Array<{ id: string; body: any }>
  ): Promise<any> {
    const operations = documents.flatMap((doc) => [
      { update: { _index: index, _id: doc.id } },
      { doc: doc.body },
    ]);
    return this.bulk(operations);
  }

  /**
   * Bulk delete documents
   */
  async bulkDelete(index: string, ids: string[]): Promise<any> {
    const operations = ids.map((id) => ({
      delete: { _index: index, _id: id },
    }));
    return this.bulk(operations);
  }

  // Aggregation operations
  /**
   * Perform aggregation
   */
  async aggregate(index: string, aggregations: any): Promise<any> {
    return this.search({
      index,
      body: {
        size: 0,
        aggs: aggregations,
      },
    });
  }

  // Utility operations
  /**
   * Get cluster health
   */
  async getClusterHealth(): Promise<any> {
    try {
      const response = await this.client.cluster.health();
      return response;
    } catch (error) {
      this.logger.error("Failed to get cluster health", error);
      throw error;
    }
  }

  /**
   * Get cluster info
   */
  async getClusterInfo(): Promise<any> {
    try {
      const response = await this.client.info();
      return response;
    } catch (error) {
      this.logger.error("Failed to get cluster info", error);
      throw error;
    }
  }

  /**
   * Refresh an index
   */
  async refreshIndex(index: string): Promise<void> {
    try {
      await this.client.indices.refresh({ index });
      this.logger.debug(`Index refreshed: ${index}`);
    } catch (error) {
      this.logger.error(`Failed to refresh index: ${index}`, error);
      throw error;
    }
  }
}
