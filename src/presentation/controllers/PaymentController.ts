import { Request, Response, NextFunction } from 'express';
import { CreatePaymentUseCase } from '../../application/use-cases/payments/CreatePaymentUseCase';
import { CapturePaymentUseCase } from '../../application/use-cases/payments/CapturePaymentUseCase';
import { CancelPaymentUseCase } from '../../application/use-cases/payments/CancelPaymentUseCase';
import { RefundPaymentUseCase } from '../../application/use-cases/payments/RefundPaymentUseCase';
import { IPaymentRepository } from '../../domain/repositories/IPaymentRepository';
import { ApiResponse, RequestWithUser } from '../../shared/types';

export class PaymentController {
  constructor(
    private createPaymentUseCase: CreatePaymentUseCase,
    private capturePaymentUseCase: CapturePaymentUseCase,
    private cancelPaymentUseCase: CancelPaymentUseCase,
    private refundPaymentUseCase: RefundPaymentUseCase,
    private paymentRepository: IPaymentRepository
  ) {}

  createPaymentIntent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const result = await this.createPaymentUseCase.execute({
        ...req.body,
        merchantId: user.merchantId || '',
        userId: user.userId,
        ipAddress: req.ip,
      });
      const response: ApiResponse = { success: true, data: result };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  capturePayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const result = await this.capturePaymentUseCase.execute({
        paymentId: req.params.paymentId,
        merchantId: user.merchantId || '',
        userId: user.userId,
        ipAddress: req.ip,
      });
      const response: ApiResponse = { success: true, data: result };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  cancelPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const result = await this.cancelPaymentUseCase.execute({
        paymentId: req.params.paymentId,
        merchantId: user.merchantId || '',
        userId: user.userId,
        ipAddress: req.ip,
      });
      const response: ApiResponse = { success: true, data: result };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  refundPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const result = await this.refundPaymentUseCase.execute({
        paymentId: req.params.paymentId,
        amount: req.body.amount,
        reason: req.body.reason,
        merchantId: user.merchantId || '',
        userId: user.userId,
        ipAddress: req.ip,
      });
      const response: ApiResponse = { success: true, data: result };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const payment = await this.paymentRepository.findById(req.params.paymentId);
      if (!payment || payment.merchantId !== user.merchantId) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Payment not found' } });
        return;
      }
      const response: ApiResponse = { success: true, data: payment };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  listPayments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = (req as RequestWithUser).user!;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await this.paymentRepository.findByMerchantId(user.merchantId || '', page, limit);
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
