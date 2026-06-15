import config from '../../config';

interface SNSMessage {
  type: string;
  payload: Record<string, unknown>;
  timestamp: string;
}

export class SNSClient {
  private enabled: boolean;

  constructor() {
    this.enabled = !!(config.aws.accessKeyId && config.aws.snsTopicArn);
  }

  async publish(event: string, payload: Record<string, unknown>): Promise<void> {
    if (!this.enabled) return;

    try {
      const message: SNSMessage = {
        type: event,
        payload,
        timestamp: new Date().toISOString(),
      };

      // @ts-ignore - AWS SDK may not be installed
      const { SNSClient: AWSSNSClient, PublishCommand } = await import('@aws-sdk/client-sns');
      const client = new AWSSNSClient({
        region: config.aws.region,
        credentials: {
          accessKeyId: config.aws.accessKeyId,
          secretAccessKey: config.aws.secretAccessKey,
        },
      });

      await client.send(
        new PublishCommand({
          TopicArn: config.aws.snsTopicArn,
          Message: JSON.stringify(message),
          MessageAttributes: {
            eventType: {
              DataType: 'String',
              StringValue: event,
            },
          },
        })
      );
    } catch (error) {
      console.error('SNS publish error:', error);
    }
  }
}

export const snsClient = new SNSClient();
