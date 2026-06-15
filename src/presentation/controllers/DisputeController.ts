import { Request, Response, NextFunction } from 'express';
import { SubmitDisputeEvidenceUseCase } from '../../application/use-cases/disputes/SubmitDisputeEvidenceUseCase';
import { ResolveDisputeUseCase } from '../../application/use-cases/disputes/ResolveDisputeUseCase';
import { IDisputeRepository } from '../../domain/repositories/IDisputeRepository';
import { ApiResponse, RequestWithUser } from '../../shared/types';

export class DisputeController {
  constructor(
    private submitDisputeEvidenceUseCase: SubmitDisputeEvidenceUseCase,
    private resolveDisputeUseCase: ResolveDisputeUseCase,
    private disputeRepository: IDisputeRepository
  ) {}

  listDisputes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await this.disputeRepository.findByMerchantId(user.merchantId || '', page, limit);
      const response: ApiResponse = {
        success: true,
        data: result.data,
        meta: {
          page,
          limit,
          total: result.total,
          totalPages: Math.ceil(result.total / limit),
        },
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getDispute = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const dispute = await this.disputeRepository.findById(req.params.disputeId);
      if (!dispute || dispute.merchantId !== user.merchantId) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Dispute not found' } });
        return;
      }
      const response: ApiResponse = { success: true, data: dispute };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  submitEvidence = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const file = (req as any).file;
      if (!file) {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'File is required' } });
        return;
      }
      const result = await this.submitDisputeEvidenceUseCase.execute({
        disputeId: req.params.disputeId,
        merchantId: user.merchantId || '',
        fileBuffer: file.buffer,
        fileName: file.originalname,
        contentType: file.mimetype,
      });
      const response: ApiResponse = { success: true, data: result };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  resolveDispute = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const result = await this.resolveDisputeUseCase.execute({
        disputeId: req.params.disputeId,
        status: req.body.status,
        resolvedBy: req.body.resolvedBy,
        userId: user.userId,
        userRole: user.role,
      });
      const response: ApiResponse = { success: true, data: result };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}
