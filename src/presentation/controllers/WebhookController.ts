import { Request, Response, NextFunction } from 'express';
import { ProcessStripeWebhookUseCase } from '../../application/use-cases/webhooks/ProcessStripeWebhookUseCase';
import { IWebhookEventRepository } from '../../domain/repositories/IWebhookEventRepository';
import { ApiResponse, RequestWithUser } from '../../shared/types';
import config from '../../config';

export class WebhookController {
  constructor(
    private processStripeWebhookUseCase: ProcessStripeWebhookUseCase,
    private webhookEventRepository: IWebhookEventRepository
  ) {}

  handleStripeWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const signature = req.headers['stripe-signature'] as string;
      const payload = req.body.toString();

      const result = await this.processStripeWebhookUseCase.execute(payload, signature);
      res.status(200).json(result);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'WEBHOOK_ERROR', message: error instanceof Error ? error.message : 'Webhook processing failed' },
      };
      res.status(400).json(response);
    }
  };

  listWebhookEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await this.webhookEventRepository.findByMerchantId(user.merchantId || '', page, limit);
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
}
