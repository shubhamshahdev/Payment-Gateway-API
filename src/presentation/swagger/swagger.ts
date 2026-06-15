import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Payment Gateway API',
      version: '1.0.0',
      description: 'Enterprise Payment Gateway API with Stripe Integration, Clean Architecture, and Comprehensive Security Features',
      contact: {
        name: 'Payment Gateway Support',
        email: 'support@paymentgateway.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token',
        },
        apiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: 'API key for merchant authentication',
        },
        idempotencyKey: {
          type: 'apiKey',
          in: 'header',
          name: 'Idempotency-Key',
          description: 'Idempotency key for duplicate request protection',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                details: { type: 'object' },
              },
            },
          },
        },
        PaymentIntent: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            clientSecret: { type: 'string' },
            amount: { type: 'number' },
            currency: { type: 'string' },
            status: { type: 'string' },
          },
        },
        CreatePaymentRequest: {
          type: 'object',
          required: ['amount'],
          properties: {
            amount: { type: 'number', example: 99.99 },
            currency: { type: 'string', enum: ['USD', 'EUR', 'GBP'], example: 'USD' },
            description: { type: 'string' },
            customerEmail: { type: 'string' },
            idempotencyKey: { type: 'string', format: 'uuid' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
            expiresIn: { type: 'number' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                email: { type: 'string' },
                firstName: { type: 'string' },
                lastName: { type: 'string' },
                role: { type: 'string' },
                merchantId: { type: 'string', nullable: true },
              },
            },
          },
        },
      },
    },
    paths: {
      '/auth/register': {
        post: {
          tags: ['Authentication'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password', 'firstName', 'lastName'],
                  properties: {
                    email: { type: 'string' },
                    password: { type: 'string', minLength: 8 },
                    firstName: { type: 'string' },
                    lastName: { type: 'string' },
                    companyName: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'User registered successfully' },
            '409': { description: 'User already exists' },
          },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Authentication'],
          summary: 'Login with email and password',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string' },
                    password: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Login successful' },
            '401': { description: 'Invalid credentials' },
          },
        },
      },
      '/auth/refresh': {
        post: {
          tags: ['Authentication'],
          summary: 'Refresh access token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['refreshToken'],
                  properties: {
                    refreshToken: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Token refreshed' },
            '401': { description: 'Invalid refresh token' },
          },
        },
      },
      '/auth/logout': {
        post: {
          tags: ['Authentication'],
          summary: 'Logout and revoke refresh token',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['refreshToken'],
                  properties: {
                    refreshToken: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Logged out' },
          },
        },
      },
      '/payments/intents': {
        post: {
          tags: ['Payments'],
          summary: 'Create a payment intent',
          security: [{ bearerAuth: [] }, { idempotencyKey: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreatePaymentRequest' },
              },
            },
          },
          responses: {
            '201': { description: 'Payment intent created' },
            '402': { description: 'Payment error' },
          },
        },
      },
      '/payments/{paymentId}/capture': {
        post: {
          tags: ['Payments'],
          summary: 'Capture a payment',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'paymentId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': { description: 'Payment captured' },
          },
        },
      },
      '/payments/{paymentId}/cancel': {
        post: {
          tags: ['Payments'],
          summary: 'Cancel a payment',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'paymentId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': { description: 'Payment cancelled' },
          },
        },
      },
      '/payments/{paymentId}/refund': {
        post: {
          tags: ['Payments'],
          summary: 'Refund a payment',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'paymentId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    amount: { type: 'number' },
                    reason: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Refund processed' },
          },
        },
      },
      '/payments': {
        get: {
          tags: ['Payments'],
          summary: 'List payments',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          ],
          responses: {
            '200': { description: 'List of payments' },
          },
        },
      },
      '/payments/{paymentId}': {
        get: {
          tags: ['Payments'],
          summary: 'Get payment by ID',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'paymentId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': { description: 'Payment details' },
          },
        },
      },
      '/merchants': {
        post: {
          tags: ['Merchants'],
          summary: 'Create a new merchant',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['companyName', 'businessEmail', 'country'],
                  properties: {
                    companyName: { type: 'string' },
                    businessEmail: { type: 'string' },
                    country: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'Merchant created' },
          },
        },
      },
      '/merchants/profile': {
        get: {
          tags: ['Merchants'],
          summary: 'Get merchant profile',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'Merchant profile' },
          },
        },
      },
      '/merchants/metrics': {
        get: {
          tags: ['Merchants'],
          summary: 'Get merchant metrics',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'Merchant metrics' },
          },
        },
      },
      '/merchants/api-keys': {
        post: {
          tags: ['Merchants'],
          summary: 'Generate API key',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name'],
                  properties: {
                    name: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'API key generated' },
          },
        },
        get: {
          tags: ['Merchants'],
          summary: 'List API keys',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'List of API keys' },
          },
        },
      },
      '/webhooks/stripe': {
        post: {
          tags: ['Webhooks'],
          summary: 'Handle Stripe webhook events',
          responses: {
            '200': { description: 'Webhook processed' },
          },
        },
      },
      '/webhooks/events': {
        get: {
          tags: ['Webhooks'],
          summary: 'List webhook events',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'List of webhook events' },
          },
        },
      },
      '/disputes': {
        get: {
          tags: ['Disputes'],
          summary: 'List disputes',
          security: [{ bearerAuth: [] }],
          responses: {
            '200': { description: 'List of disputes' },
          },
        },
      },
      '/disputes/{disputeId}': {
        get: {
          tags: ['Disputes'],
          summary: 'Get dispute by ID',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'disputeId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': { description: 'Dispute details' },
          },
        },
      },
      '/disputes/{disputeId}/resolve': {
        post: {
          tags: ['Disputes'],
          summary: 'Resolve a dispute (Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'disputeId', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['status', 'resolvedBy'],
                  properties: {
                    status: { type: 'string', enum: ['NEEDS_RESPONSE', 'UNDER_REVIEW', 'WON', 'LOST', 'CLOSED'] },
                    resolvedBy: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Dispute resolved' },
          },
        },
      },
      '/health': {
        get: {
          tags: ['Monitoring'],
          summary: 'Health check',
          responses: {
            '200': { description: 'Service is healthy' },
          },
        },
      },
      '/ready': {
        get: {
          tags: ['Monitoring'],
          summary: 'Readiness check',
          responses: {
            '200': { description: 'Service is ready' },
            '503': { description: 'Service is not ready' },
          },
        },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
