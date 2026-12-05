
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app';

describe('Approval Negative Tests', () => {
    const uniqueId = randomUUID().slice(0, 8);

    let requesterId: number;
    let approverId: number;
    let approvalId: number;

    beforeAll(async () => {
        const requester = await request(app)
            .post('/api/v1/employees')
            .send({
                employeeCode: `NEG-REQ-${uniqueId}`,
                firstName: 'Negative',
                lastName: 'Requester',
                email: `neg.requester.${uniqueId}@example.com`,
                department: 'Engineering',
                designation: 'Developer',
                status: 'ACTIVE',
            });

        expect(requester.status).toBe(201);
        requesterId = requester.body.data.id;

        const approver = await request(app)
            .post('/api/v1/employees')
            .send({
                employeeCode: `NEG-APR-${uniqueId}`,
                firstName: 'Negative',
                lastName: 'Approver',
                email: `neg.approver.${uniqueId}@example.com`,
                department: 'Management',
                designation: 'Manager',
                status: 'ACTIVE',
            });

        expect(approver.status).toBe(201);
        approverId = approver.body.data.id;

        const approval = await request(app)
            .post('/api/v1/approvals')
            .send({
                title: 'Negative Test Approval',
                requestedBy: requesterId,
                assignedTo: approverId,
            });

        expect(approval.status).toBe(201);
        approvalId = approval.body.data.id;
    });

    afterAll(async () => {
        if (approvalId) {
            await request(app).delete(`/api/v1/approvals/${approvalId}`);
        }

        if (requesterId) {
            await request(app).delete(`/api/v1/employees/${requesterId}`);
        }

        if (approverId) {
            await request(app).delete(`/api/v1/employees/${approverId}`);
        }
    });

    it('should reject an approval with missing required fields', async () => {
        const response = await request(app)
            .post('/api/v1/approvals')
            .send({ title: 'Incomplete Request' });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid approval decision', async () => {
        const response = await request(app)
            .post(`/api/v1/approvals/${approvalId}/review`)
            .send({
                reviewerId: approverId,
                decision: 'PENDING',
            });

        expect(response.status).toBe(400);
    });

    it('should reject a request where requester and approver are the same', async () => {
        const response = await request(app)
            .post('/api/v1/approvals')
            .send({
                title: 'Self Approval Test',
                requestedBy: requesterId,
                assignedTo: requesterId,
            });

        expect(response.status).toBe(400);
    });

    it('should reject an approval for a non-existent employee', async () => {
        const response = await request(app)
            .post('/api/v1/approvals')
            .send({
                title: 'Invalid Employee Test',
                requestedBy: requesterId,
                assignedTo: 999999,
            });

        expect(response.status).toBe(404);
    });

    it('should reject an unauthorized reviewer', async () => {
        const response = await request(app)
            .post(`/api/v1/approvals/${approvalId}/review`)
            .send({
                reviewerId: requesterId,
                decision: 'APPROVED',
            });

        expect(response.status).toBe(403);
    });

    it('should reject a review of an already reviewed approval', async () => {
        const firstReview = await request(app)
            .post(`/api/v1/approvals/${approvalId}/review`)
            .send({
                reviewerId: approverId,
                decision: 'APPROVED',
                comments: 'Approved for negative test.',
            });

        expect(firstReview.status).toBe(200);

        const secondReview = await request(app)
            .post(`/api/v1/approvals/${approvalId}/review`)
            .send({
                reviewerId: approverId,
                decision: 'REJECTED',
            });

        expect(secondReview.status).toBe(400);
    });

    it('should return 404 for a non-existent approval', async () => {
        const response = await request(app)
            .get('/api/v1/approvals/999999');

        expect(response.status).toBe(404);
    });

    it('should reject an invalid status filter', async () => {
        const response = await request(app)
            .get('/api/v1/approvals')
            .query({ status: 'WAITING' });

        expect(response.status).toBe(400);
    });
});
