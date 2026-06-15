import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import config from './config';
import { errorHandler } from './presentation/middleware/errorHandler';
import { requestLogger } from './presentation/middleware/requestLogger';
import { rateLimitMiddleware } from './presentation/middleware/rateLimitMiddleware';
import { swaggerSpec } from './presentation/swagger/swagger';

import { UserRepository } from './infrastructure/database/repositories/UserRepository';
import { PaymentRepository } from './infrastructure/database/repositories/PaymentRepository';
import { MerchantRepository } from './infrastructure/database/repositories/MerchantRepository';
import { RefundRepository } from './infrastructure/database/repositories/RefundRepository';
import { DisputeRepository } from './infrastructure/database/repositories/DisputeRepository';
import { WebhookEventRepository } from './infrastructure/database/repositories/WebhookEventRepository';
import { ApiKeyRepository } from './infrastructure/database/repositories/ApiKeyRepository';
import { SessionRepository } from './infrastructure/database/repositories/SessionRepository';
import { AuditLogRepository } from './infrastructure/database/repositories/AuditLogRepository';
import { RedisIdempotencyService } from './infrastructure/redis/IdempotencyService';
import { StripeService } from './infrastructure/stripe/StripeService';
import { RegisterUserUseCase } from './application/use-cases/auth/RegisterUserUseCase';
import { LoginUseCase } from './application/use-cases/auth/LoginUseCase';
import { RefreshTokenUseCase } from './application/use-cases/auth/RefreshTokenUseCase';
import { LogoutUseCase } from './application/use-cases/auth/LogoutUseCase';
import { CreatePaymentUseCase } from './application/use-cases/payments/CreatePaymentUseCase';
import { CapturePaymentUseCase } from './application/use-cases/payments/CapturePaymentUseCase';
import { CancelPaymentUseCase } from './application/use-cases/payments/CancelPaymentUseCase';
import { RefundPaymentUseCase } from './application/use-cases/payments/RefundPaymentUseCase';
import { CreateMerchantUseCase } from './application/use-cases/merchants/CreateMerchantUseCase';
import { GetMerchantMetricsUseCase } from './application/use-cases/merchants/GetMerchantMetricsUseCase';
import { GenerateApiKeyUseCase } from './application/use-cases/merchants/GenerateApiKeyUseCase';
import { ProcessStripeWebhookUseCase } from './application/use-cases/webhooks/ProcessStripeWebhookUseCase';
import { SubmitDisputeEvidenceUseCase } from './application/use-cases/disputes/SubmitDisputeEvidenceUseCase';
import { ResolveDisputeUseCase } from './application/use-cases/disputes/ResolveDisputeUseCase';
import { AuthController } from './presentation/controllers/AuthController';
import { PaymentController } from './presentation/controllers/PaymentController';
import { MerchantController } from './presentation/controllers/MerchantController';
import { WebhookController } from './presentation/controllers/WebhookController';
import { DisputeController } from './presentation/controllers/DisputeController';
import { HealthController } from './presentation/controllers/HealthController';
import { createRoutes } from './presentation/routes';

const app = express();

app.use(helmet());
app.use(cors({
  origin: config.cors.origins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'Idempotency-Key', 'Stripe-Signature'],
}));
app.use(compression());
app.use(cookieParser());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Payment Gateway API Documentation',
}));

app.get('/api-docs.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.use(requestLogger);

app.use('/webhooks/stripe', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(rateLimitMiddleware);

const userRepository = new UserRepository();
const paymentRepository = new PaymentRepository();
const merchantRepository = new MerchantRepository();
const refundRepository = new RefundRepository();
const disputeRepository = new DisputeRepository();
const webhookEventRepository = new WebhookEventRepository();
const apiKeyRepository = new ApiKeyRepository();
const sessionRepository = new SessionRepository();
const auditLogRepository = new AuditLogRepository();

const idempotencyService = new RedisIdempotencyService();
const stripeService = new StripeService();

const registerUserUseCase = new RegisterUserUseCase(userRepository, merchantRepository);
const loginUseCase = new LoginUseCase(userRepository, sessionRepository, auditLogRepository);
const refreshTokenUseCase = new RefreshTokenUseCase(sessionRepository, userRepository);
const logoutUseCase = new LogoutUseCase(sessionRepository, auditLogRepository);

const createPaymentUseCase = new CreatePaymentUseCase(paymentRepository, stripeService, idempotencyService, auditLogRepository);
const capturePaymentUseCase = new CapturePaymentUseCase(paymentRepository, stripeService, auditLogRepository);
const cancelPaymentUseCase = new CancelPaymentUseCase(paymentRepository, stripeService, auditLogRepository);
const refundPaymentUseCase = new RefundPaymentUseCase(paymentRepository, refundRepository, stripeService, auditLogRepository);

const createMerchantUseCase = new CreateMerchantUseCase(merchantRepository, userRepository);
const getMerchantMetricsUseCase = new GetMerchantMetricsUseCase(merchantRepository, paymentRepository);
const generateApiKeyUseCase = new GenerateApiKeyUseCase(apiKeyRepository, merchantRepository, auditLogRepository);

const processStripeWebhookUseCase = new ProcessStripeWebhookUseCase(
  stripeService, webhookEventRepository, paymentRepository, merchantRepository, disputeRepository, auditLogRepository
);

const submitDisputeEvidenceUseCase = new SubmitDisputeEvidenceUseCase(disputeRepository);
const resolveDisputeUseCase = new ResolveDisputeUseCase(disputeRepository, auditLogRepository);

const authController = new AuthController(registerUserUseCase, loginUseCase, refreshTokenUseCase, logoutUseCase);
const paymentController = new PaymentController(createPaymentUseCase, capturePaymentUseCase, cancelPaymentUseCase, refundPaymentUseCase, paymentRepository);
const merchantController = new MerchantController(createMerchantUseCase, getMerchantMetricsUseCase, generateApiKeyUseCase, merchantRepository, apiKeyRepository);
const webhookController = new WebhookController(processStripeWebhookUseCase, webhookEventRepository);
const disputeController = new DisputeController(submitDisputeEvidenceUseCase, resolveDisputeUseCase, disputeRepository);
const healthController = new HealthController();

const apiRoutes = createRoutes(authController, paymentController, merchantController, webhookController, disputeController, healthController, idempotencyService);

app.use(config.apiPrefix, apiRoutes);

app.use(errorHandler);

export default app;
