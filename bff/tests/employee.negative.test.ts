
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app';

describe('Employee Negative Tests', () => {
    it('should reject an employee with missing required fields', async () => {
        const response = await request(app)
            .post('/api/v1/employees')
            .send({
                firstName: 'Test',
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it('should reject an invalid email', async () => {
        const response = await request(app)
            .post('/api/v1/employees')
            .send({
                employeeCode: 'EMP-INVALID-EMAIL',
                firstName: 'Test',
                lastName: 'Employee',
                email: 'invalid-email',
                department: 'Engineering',
                designation: 'Developer',
                status: 'ACTIVE',
            });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid employee status', async () => {
        const response = await request(app)
            .post('/api/v1/employees')
            .send({
                employeeCode: 'EMP-INVALID-STATUS',
                firstName: 'Test',
                lastName: 'Employee',
                email: 'invalid.status@example.com',
                department: 'Engineering',
                designation: 'Developer',
                status: 'PENDING',
            });

        expect(response.status).toBe(400);
    });

    it('should reject an empty update request', async () => {
        const response = await request(app)
            .patch('/api/v1/employees/1')
            .send({});

        expect(response.status).toBe(400);
    });

    it('should return 404 for a non-existent employee', async () => {
        const response = await request(app)
            .get('/api/v1/employees/999999');

        expect(response.status).toBe(404);
    });

    it('should reject an invalid pagination limit', async () => {
        const response = await request(app)
            .get('/api/v1/employees')
            .query({ limit: 0 });

        expect(response.status).toBe(400);
    });

    it('should reject an invalid sorting field', async () => {
        const response = await request(app)
            .get('/api/v1/employees')
            .query({ sortBy: 'password' });

        expect(response.status).toBe(400);
    });
});
