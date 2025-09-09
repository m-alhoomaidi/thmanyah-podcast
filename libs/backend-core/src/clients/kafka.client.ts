import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import { Kafka, Producer, Consumer, EachMessagePayload } from "kafkajs";
import {
  KafkaConfig,
  KafkaProducerMessage,
  KafkaConsumerConfig,
} from "../interfaces";

@Injectable()
export class KafkaClient implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaClient.name);
  private kafka: Kafka;
  private producer: Producer;
  private consumers: Map<string, Consumer> = new Map();

  constructor(private readonly config: KafkaConfig) {
    this.kafka = new Kafka(this.config);
    this.producer = this.kafka.producer();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  /**
   * Initialize and connect the producer
   */
  async connect(): Promise<void> {
    try {
      await this.producer.connect();
      this.logger.log("Kafka producer connected successfully");
    } catch (error) {
      this.logger.error("Failed to connect Kafka producer", error);
      throw error;
    }
  }

  /**
   * Disconnect producer and all consumers
   */
  async disconnect(): Promise<void> {
    try {
      // Disconnect all consumers
      for (const [groupId, consumer] of this.consumers) {
        await consumer.disconnect();
        this.logger.log(`Kafka consumer for group ${groupId} disconnected`);
      }
      this.consumers.clear();

      // Disconnect producer
      await this.producer.disconnect();
      this.logger.log("Kafka producer disconnected successfully");
    } catch (error) {
      this.logger.error("Failed to disconnect Kafka client", error);
      throw error;
    }
  }

  /**
   * Send a single message to Kafka
   */
  async sendMessage(message: KafkaProducerMessage): Promise<void> {
    try {
      await this.producer.send({
        topic: message.topic,
        messages: [
          {
            key: message.key,
            value: message.value,
            partition: message.partition,
            headers: message.headers,
            timestamp: message.timestamp,
          },
        ],
      });
      this.logger.debug(`Message sent to topic: ${message.topic}`);
    } catch (error) {
      this.logger.error(
        `Failed to send message to topic ${message.topic}`,
        error
      );
      throw error;
    }
  }

  /**
   * Send multiple messages to Kafka
   */
  async sendMessages(messages: KafkaProducerMessage[]): Promise<void> {
    try {
      const messagesByTopic = new Map<string, any[]>();

      // Group messages by topic
      messages.forEach((message) => {
        if (!messagesByTopic.has(message.topic)) {
          messagesByTopic.set(message.topic, []);
        }
        messagesByTopic.get(message.topic)!.push({
          key: message.key,
          value: message.value,
          partition: message.partition,
          headers: message.headers,
          timestamp: message.timestamp,
        });
      });

      // Send messages for each topic
      for (const [topic, topicMessages] of messagesByTopic) {
        await this.producer.send({
          topic,
          messages: topicMessages,
        });
        this.logger.debug(
          `${topicMessages.length} messages sent to topic: ${topic}`
        );
      }
    } catch (error) {
      this.logger.error("Failed to send batch messages", error);
      throw error;
    }
  }

  /**
   * Create and start a consumer
   */
  async createConsumer(
    config: KafkaConsumerConfig,
    messageHandler: (payload: EachMessagePayload) => Promise<void>
  ): Promise<void> {
    try {
      const consumer = this.kafka.consumer({ groupId: config.groupId });

      await consumer.connect();
      await consumer.subscribe({
        topics: config.topics,
        fromBeginning: config.fromBeginning || false,
      });

      await consumer.run({
        autoCommit: config.autoCommit !== false,
        autoCommitInterval: config.autoCommitInterval,
        eachMessage: async (payload) => {
          try {
            await messageHandler(payload);
            this.logger.debug(
              `Message processed from topic: ${payload.topic}, partition: ${payload.partition}, offset: ${payload.message.offset}`
            );
          } catch (error) {
            this.logger.error(
              `Failed to process message from topic: ${payload.topic}`,
              error
            );
            throw error;
          }
        },
      });

      this.consumers.set(config.groupId, consumer);
      this.logger.log(`Kafka consumer created for group: ${config.groupId}`);
    } catch (error) {
      this.logger.error(
        `Failed to create consumer for group ${config.groupId}`,
        error
      );
      throw error;
    }
  }

  /**
   * Stop a specific consumer
   */
  async stopConsumer(groupId: string): Promise<void> {
    const consumer = this.consumers.get(groupId);
    if (consumer) {
      await consumer.disconnect();
      this.consumers.delete(groupId);
      this.logger.log(`Consumer for group ${groupId} stopped`);
    }
  }

  /**
   * Get admin client for topic management
   */
  getAdmin() {
    return this.kafka.admin();
  }

  /**
   * Create topics
   */
  async createTopics(
    topics: Array<{
      topic: string;
      numPartitions?: number;
      replicationFactor?: number;
    }>
  ): Promise<void> {
    const admin = this.getAdmin();
    try {
      await admin.connect();
      await admin.createTopics({
        topics: topics.map((t) => ({
          topic: t.topic,
          numPartitions: t.numPartitions || 1,
          replicationFactor: t.replicationFactor || 1,
        })),
      });
      this.logger.log(
        `Topics created: ${topics.map((t) => t.topic).join(", ")}`
      );
    } catch (error) {
      this.logger.error("Failed to create topics", error);
      throw error;
    } finally {
      await admin.disconnect();
    }
  }

  /**
   * List all topics
   */
  async listTopics(): Promise<string[]> {
    const admin = this.getAdmin();
    try {
      await admin.connect();
      const metadata = await admin.fetchTopicMetadata();
      return metadata.topics.map((topic) => topic.name);
    } catch (error) {
      this.logger.error("Failed to list topics", error);
      throw error;
    } finally {
      await admin.disconnect();
    }
  }
}
