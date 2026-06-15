import config from '../../config';
import { Readable } from 'stream';

export class S3Storage {
  private enabled: boolean;

  constructor() {
    this.enabled = !!(config.aws.accessKeyId && config.aws.s3Bucket);
  }

  async uploadFile(key: string, body: Buffer | Readable, contentType: string): Promise<string> {
    if (!this.enabled) {
      return `https://fake-s3.example.com/${key}`;
    }

    try {
      // @ts-ignore - AWS SDK may not be installed
      const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
      const client = new S3Client({
        region: config.aws.region,
        credentials: {
          accessKeyId: config.aws.accessKeyId,
          secretAccessKey: config.aws.secretAccessKey,
        },
      });

      await client.send(
        new PutObjectCommand({
          Bucket: config.aws.s3Bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
        })
      );

      return `https://${config.aws.s3Bucket}.s3.${config.aws.region}.amazonaws.com/${key}`;
    } catch (error) {
      console.error('S3 upload error:', error);
      throw new Error('Failed to upload file to S3');
    }
  }

  async deleteFile(key: string): Promise<void> {
    if (!this.enabled) return;

    try {
      // @ts-ignore - AWS SDK may not be installed
      const { S3Client, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
      const client = new S3Client({
        region: config.aws.region,
        credentials: {
          accessKeyId: config.aws.accessKeyId,
          secretAccessKey: config.aws.secretAccessKey,
        },
      });

      await client.send(
        new DeleteObjectCommand({
          Bucket: config.aws.s3Bucket,
          Key: key,
        })
      );
    } catch (error) {
      console.error('S3 delete error:', error);
    }
  }
}

export const s3Storage = new S3Storage();
