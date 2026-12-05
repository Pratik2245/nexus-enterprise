
import { Router } from 'express';
import * as approvalController from '../../controllers/approval.controller';
import { validate } from '../../middleware/validate';
import {
    createApprovalSchema,
    reviewApprovalSchema,
    approvalIdSchema,
} from '../../validators/approval.validator';
import { approvalQuerySchema } from '../../validators/approval-query.validator';

const router = Router();

router.get(
    '/',
    validate(approvalQuerySchema, 'query'),
    approvalController.getAllApprovals,
);

router.post(
    '/',
    validate(createApprovalSchema),
    approvalController.createApproval,
);

router.get(
    '/:id',
    validate(approvalIdSchema, 'params'),
    approvalController.getApprovalById,
);

router.post(
    '/:id/review',
    validate(approvalIdSchema, 'params'),
    validate(reviewApprovalSchema),
    approvalController.reviewApproval,
);

router.delete(
    '/:id',
    validate(approvalIdSchema, 'params'),
    approvalController.deleteApproval,
);

export default router;
