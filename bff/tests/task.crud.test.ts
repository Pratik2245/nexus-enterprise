
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('Task CRUD API', () => {
    let projectId: number;
    let taskId: number;

    beforeAll(async () => {
        // Create a project for our tasks.
        const response = await request(app)
            .post('/api/v1/projects')
            .send({
                name: 'Task Integration Test Project',
                description: 'Project for task integration tests',
                status: 'ACTIVE',
            });

        expect(response.status).toBe(201);
        projectId = response.body.data.id;
    });

    afterAll(async () => {
        // Deleting the project also deletes its tasks
        // because of the database cascade constraint.
        if (projectId) {
            await request(app).delete(`/api/v1/projects/${projectId}`);
        }
    });

    it('should create a task', async () => {
        const response = await request(app)
            .post('/api/v1/tasks')
            .send({
                projectId,
                title: 'Build Angular Dashboard',
                description: 'Develop the main dashboard',
                status: 'TODO',
                priority: 'HIGH',
                dueDate: '2026-12-15',
            });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe('Build Angular Dashboard');

        taskId = response.body.data.id;
    });

    it('should fetch all tasks', async () => {
        const response = await request(app)
            .get(`/api/v1/tasks?projectId=${projectId}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should fetch a task by ID', async () => {
        const response = await request(app)
            .get(`/api/v1/tasks/${taskId}`);

        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe(taskId);
    });

    it('should update a task', async () => {
        const response = await request(app)
            .patch(`/api/v1/tasks/${taskId}`)
            .send({
                status: 'IN_PROGRESS',
                priority: 'URGENT',
            });

        expect(response.status).toBe(200);
        expect(response.body.data.status).toBe('IN_PROGRESS');
        expect(response.body.data.priority).toBe('URGENT');
    });

    it('should delete a task', async () => {
        const response = await request(app)
            .delete(`/api/v1/tasks/${taskId}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    });

    it('should return 404 for a deleted task', async () => {
        const response = await request(app)
            .get(`/api/v1/tasks/${taskId}`);

        expect(response.status).toBe(404);
    });
});
