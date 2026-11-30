
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('Task Negative Tests', () => {
    let projectId: number;

    beforeAll(async () => {
        const response = await request(app)
            .post('/api/v1/projects')
            .send({
                name: 'Task Negative Test Project',
                description: 'Project for negative testing',
                status: 'ACTIVE',
            });

        projectId = response.body.data.id;
    });

    afterAll(async () => {
        if (projectId) {
            await request(app).delete(`/api/v1/projects/${projectId}`);
        }
    });

    it('should reject a task without a title', async () => {
        const response = await request(app)
            .post('/api/v1/tasks')
            .send({ projectId });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid task status', async () => {
        const response = await request(app)
            .post('/api/v1/tasks')
            .send({
                projectId,
                title: 'Test Task',
                status: 'STARTED',
            });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid priority', async () => {
        const response = await request(app)
            .post('/api/v1/tasks')
            .send({
                projectId,
                title: 'Test Task',
                priority: 'CRITICAL',
            });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid due date', async () => {
        const response = await request(app)
            .post('/api/v1/tasks')
            .send({
                projectId,
                title: 'Test Task',
                dueDate: '15-12-2026',
            });

        expect(response.status).toBe(400);
    });

    it('should reject a nonexistent project ID', async () => {
        const response = await request(app)
            .post('/api/v1/tasks')
            .send({
                projectId: 999999999,
                title: 'Test Task',
            });

        expect(response.status).toBe(404);
    });

    it('should reject an empty update request', async () => {
        const response = await request(app)
            .patch('/api/v1/tasks/1')
            .send({});

        expect(response.status).toBe(400);
    });

    it('should return 404 for a nonexistent task', async () => {
        const response = await request(app)
            .get('/api/v1/tasks/999999999');

        expect(response.status).toBe(404);
    });

    it('should reject an invalid pagination limit', async () => {
        const response = await request(app)
            .get('/api/v1/tasks?limit=500');

        expect(response.status).toBe(400);
    });

    it('should reject an invalid sorting field', async () => {
        const response = await request(app)
            .get('/api/v1/tasks?sortBy=invalid');

        expect(response.status).toBe(400);
    });
});
