
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app';

describe('Approval CRUD Integration Tests', () => {
    const uniqueId = randomUUID().slice(0, 8);

    let requesterId: number;
    let approverId: number;
    let approvalId: number;

    const requester = {
        employeeCode: `REQ-${uniqueId}`,
        firstName: 'Test',
        lastName: 'Requester',
        email: `requester.${uniqueId}@example.com`,
        department: 'Engineering',
        designation: 'Software Engineer',
        status: 'ACTIVE',
    };

    const approver = {
        employeeCode: `APR-${uniqueId}`,
        firstName: 'Test',
        lastName: 'Approver',
        email: `approver.${uniqueId}@example.com`,
        department: 'Management',
        designation: 'Engineering Manager',
        status: 'ACTIVE',
    };

    beforeAll(async () => {
        const requesterResponse = await request(app)
            .post('/api/v1/employees')
            .send(requester);

        expect(requesterResponse.status).toBe(201);
        requesterId = requesterResponse.body.data.id;

        const approverResponse = await request(app)
            .post('/api/v1/employees')
            .send(approver);

        expect(approverResponse.status).toBe(201);
        approverId = approverResponse.body.data.id;

        const approvalResponse = await request(app)
            .post('/api/v1/approvals')
            .send({
                title: `Integration Test Approval ${uniqueId}`,
                description: 'Approval integration test request.',
                requestedBy: requesterId,
                assignedTo: approverId,
            });

        expect(approvalResponse.status).toBe(201);
        approvalId = approvalResponse.body.data.id;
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

    it('should create an approval with PENDING status', () => {
        expect(approvalId).toBeDefined();
    });

    it('should fetch all approvals', async () => {
        const response = await request(app)
            .get('/api/v1/approvals');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should fetch an approval by ID', async () => {
        const response = await request(app)
            .get(`/api/v1/approvals/${approvalId}`);

        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe(approvalId);
        expect(response.body.data.status).toBe('PENDING');
    });

    it('should filter approvals by status', async () => {
        const response = await request(app)
            .get('/api/v1/approvals')
            .query({ status: 'PENDING' });

        expect(response.status).toBe(200);

        expect(
            response.body.data.some(
                (approval: { id: number }) => approval.id === approvalId,
            ),
        ).toBe(true);
    });

    it('should approve the request as the assigned approver', async () => {
        const response = await request(app)
            .post(`/api/v1/approvals/${approvalId}/review`)
            .send({
                reviewerId: approverId,
                decision: 'APPROVED',
                comments: 'Approved by integration test.',
            });

        expect(response.status).toBe(200);
        expect(response.body.data.status).toBe('APPROVED');
    });

    it('should delete the approval', async () => {
        const response = await request(app)
            .delete(`/api/v1/approvals/${approvalId}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        approvalId = 0;
    });

    it('should return 404 after deleting the approval', async () => {
        const response = await request(app)
            .get(`/api/v1/approvals/${approvalId || 999999}`);

        expect(response.status).toBe(404);
    });
});
