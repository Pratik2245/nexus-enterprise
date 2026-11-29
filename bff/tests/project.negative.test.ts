
import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app';

describe('Project API Negative Tests', () => {

    it('should reject a project without a name', async () => {
        const response = await request(app)
            .post('/api/v1/projects')
            .send({
                description: 'Project without a name',
                status: 'ACTIVE',
            });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid project status', async () => {
        const response = await request(app)
            .post('/api/v1/projects')
            .send({
                name: 'Invalid Status Project',
                status: 'INVALID',
            });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid date range', async () => {
        const response = await request(app)
            .post('/api/v1/projects')
            .send({
                name: 'Invalid Date Project',
                startDate: '2027-06-30',
                endDate: '2027-01-01',
            });

        expect(response.status).toBe(400);
    });

    it('should reject an empty project update', async () => {
        // Use an existing ID so the request reaches body validation.
        const response = await request(app)
            .patch('/api/v1/projects/1')
            .send({});

        expect(response.status).toBe(400);
    });

    it('should return 404 for a nonexistent project', async () => {
        const response = await request(app)
            .get('/api/v1/projects/99999999');

        expect(response.status).toBe(404);
    });

    it('should reject invalid pagination parameters', async () => {
        const response = await request(app)
            .get('/api/v1/projects?page=-1&limit=500');

        expect(response.status).toBe(400);
    });

    it('should reject invalid sorting parameters', async () => {
        const response = await request(app)
            .get('/api/v1/projects?sortBy=invalid');

        expect(response.status).toBe(400);
    });

});
