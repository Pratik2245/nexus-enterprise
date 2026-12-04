
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app';

describe('Employee CRUD Integration Tests', () => {
    const uniqueId = randomUUID().slice(0, 8);

    const employeeData = {
        employeeCode: `EMP-${uniqueId}`,
        firstName: 'Test',
        lastName: 'Employee',
        email: `test.employee.${uniqueId}@example.com`,
        department: 'Engineering',
        designation: 'Software Engineer',
        status: 'ACTIVE',
    };

    let employeeId: number;

    beforeAll(async () => {
        const response = await request(app)
            .post('/api/v1/employees')
            .send(employeeData);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);

        employeeId = response.body.data.id;
    });

    afterAll(async () => {
        if (employeeId) {
            await request(app).delete(`/api/v1/employees/${employeeId}`);
        }
    });

    it('should create an employee', async () => {
        expect(employeeId).toBeDefined();
    });

    it('should fetch all employees', async () => {
        const response = await request(app)
            .get('/api/v1/employees');

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should search employees by employee code', async () => {
        const response = await request(app)
            .get('/api/v1/employees')
            .query({ search: employeeData.employeeCode });

        expect(response.status).toBe(200);

        expect(
            response.body.data.some(
                (employee: { id: number }) => employee.id === employeeId,
            ),
        ).toBe(true);
    });

    it('should fetch an employee by ID', async () => {
        const response = await request(app)
            .get(`/api/v1/employees/${employeeId}`);

        expect(response.status).toBe(200);
        expect(response.body.data.id).toBe(employeeId);
        expect(response.body.data.email).toBe(employeeData.email);
    });

    it('should update an employee', async () => {
        const response = await request(app)
            .patch(`/api/v1/employees/${employeeId}`)
            .send({
                designation: 'Senior Software Engineer',
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.designation).toBe(
            'Senior Software Engineer',
        );
    });

    it('should delete an employee', async () => {
        const response = await request(app)
            .delete(`/api/v1/employees/${employeeId}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        employeeId = 0;
    });

    it('should return 404 after deleting the employee', async () => {
        const response = await request(app)
            .get(`/api/v1/employees/${employeeId || 0}`);

        expect(response.status).toBe(404);
    });
});
