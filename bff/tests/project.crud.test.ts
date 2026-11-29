
import { describe, it, expect } from 'vitest';
import request from 'supertest';

import app from '../src/app';

describe('Project CRUD API Integration Tests', () => {
    it('should create, retrieve, update and delete a project', async () => {

        // Safety check: never run against development DB.
        expect(process.env.DATABASE_URL).toContain('nexus_test_db');

        let projectId: number | undefined;

        try {
            // 1. CREATE PROJECT
            const createResponse = await request(app)
                .post('/api/v1/projects')
                .send({
                    name: 'Vitest Test Project',
                    description: 'Project created through integration testing',
                    status: 'ACTIVE',
                    startDate: '2026-11-01',
                    endDate: '2027-06-30',
                });

            expect(createResponse.status).toBe(201);

            const createdProject = createResponse.body.data;

            projectId = createdProject.id;

            expect(projectId).toBeDefined();
            expect(createdProject.name).toBe('Vitest Test Project');
            expect(createdProject.status).toBe('ACTIVE');

            // 2. RETRIEVE PROJECT
            const getResponse = await request(app)
                .get(`/api/v1/projects/${projectId}`);

            expect(getResponse.status).toBe(200);

            const retrievedProject = getResponse.body.data;

            expect(retrievedProject.id).toBe(projectId);
            expect(retrievedProject.name).toBe('Vitest Test Project');

            // 3. UPDATE PROJECT
            const updateResponse = await request(app)
                .patch(`/api/v1/projects/${projectId}`)
                .send({
                    name: 'Updated Vitest Project',
                    status: 'COMPLETED',
                });

            expect(updateResponse.status).toBe(200);

            const updatedProject = updateResponse.body.data;

            expect(updatedProject.name).toBe('Updated Vitest Project');
            expect(updatedProject.status).toBe('COMPLETED');

            // 4. DELETE PROJECT
            const deleteResponse = await request(app)
                .delete(`/api/v1/projects/${projectId}`);

            expect(deleteResponse.status).toBe(200);

            projectId = undefined;

            // 5. VERIFY DELETION
            const verifyResponse = await request(app)
                .get(`/api/v1/projects/${createdProject.id}`);

            expect(verifyResponse.status).toBe(404);

        } finally {
            // Clean up if an earlier assertion fails.
            if (projectId !== undefined) {
                await request(app).delete(`/api/v1/projects/${projectId}`);
            }
        }
    });
});
