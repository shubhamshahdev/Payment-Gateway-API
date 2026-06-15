import { z } from 'zod';

const disputeStatusEnum = z.enum(['NEEDS_RESPONSE', 'UNDER_REVIEW', 'WON', 'LOST', 'CLOSED']);

export const resolveDisputeSchema = z.object({
  status: disputeStatusEnum,
  resolvedBy: z.string().min(1, 'Resolver name is required').max(255),
});
