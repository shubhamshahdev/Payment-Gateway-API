import { IDisputeRepository } from '../../../domain/repositories/IDisputeRepository';
import { NotFoundError } from '../../../shared/errors/AppError';
import { s3Storage } from '../../../infrastructure/storage/S3Storage';
import { v4 as uuidv4 } from 'uuid';

export interface SubmitEvidenceRequest {
  disputeId: string;
  merchantId: string;
  fileBuffer: Buffer;
  fileName: string;
  contentType: string;
}

export class SubmitDisputeEvidenceUseCase {
  constructor(
    private disputeRepository: IDisputeRepository
  ) {}

  async execute(request: SubmitEvidenceRequest): Promise<{ evidenceUrl: string }> {
    const dispute = await this.disputeRepository.findById(request.disputeId);
    if (!dispute) {
      throw new NotFoundError('Dispute not found');
    }

    if (dispute.merchantId !== request.merchantId) {
      throw new Error('Dispute does not belong to this merchant');
    }

    const key = `disputes/${request.disputeId}/${uuidv4()}-${request.fileName}`;
    const url = await s3Storage.uploadFile(key, request.fileBuffer, request.contentType);

    await this.disputeRepository.update(request.disputeId, {
      evidenceUrl: url,
      evidenceSubmittedAt: new Date(),
    } as any);

    return { evidenceUrl: url };
  }
}
