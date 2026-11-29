
import { describe, it, expect, vi, beforeEach } from 'vitest';

import * as projectRepository from '../src/repositories/project.repository';
import * as projectService from '../src/services/project.service';

vi.mock('../src/repositories/project.repository', () => ({
    createProject: vi.fn(),
    findAllProjects: vi.fn(),
    findProjectById: vi.fn(),
    updateProject: vi.fn(),
    deleteProject: vi.fn(),
}));

describe('Project Service Unit Tests', () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should return paginated projects', async () => {
        vi.mocked(projectRepository.findAllProjects).mockResolvedValue({
            data: [
                {
                    id: 1,
                    name: 'NEXUS',
                    description: 'Enterprise platform',
                    status: 'ACTIVE',
                    startDate: '2026-11-01',
                    endDate: '2027-06-30',
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
            ],
            total: 1,
        });

        const result = await projectService.getAllProjects(1, 10);

        expect(result.data).toHaveLength(1);
        expect(result.pagination.total).toBe(1);
        expect(result.pagination.totalPages).toBe(1);

        expect(projectRepository.findAllProjects)
            .toHaveBeenCalledWith(10, 0, undefined, undefined, 'createdAt', 'desc');
    });

    it('should throw 404 when project does not exist', async () => {
        vi.mocked(projectRepository.findProjectById)
            .mockResolvedValue(undefined as never);

        await expect(
            projectService.getProjectById(999),
        ).rejects.toMatchObject({
            statusCode: 404,
            message: 'Project not found',
        });
    });

    it('should reject an invalid project date range', async () => {
        await expect(
            projectService.createNewProject({
                name: 'Invalid Project',
                startDate: '2027-06-30',
                endDate: '2027-01-01',
            }),
        ).rejects.toMatchObject({
            statusCode: 400,
        });

        expect(projectRepository.createProject).not.toHaveBeenCalled();
    });

    it('should create a valid project', async () => {
        vi.mocked(projectRepository.createProject).mockResolvedValue({
            id: 1,
            name: 'NEXUS',
            description: 'Enterprise platform',
            status: 'ACTIVE',
            startDate: '2026-11-01',
            endDate: '2027-06-30',
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        const result = await projectService.createNewProject({
            name: 'NEXUS',
            description: 'Enterprise platform',
            status: 'ACTIVE',
            startDate: '2026-11-01',
            endDate: '2027-06-30',
        });

        expect(result.name).toBe('NEXUS');

        expect(projectRepository.createProject)
            .toHaveBeenCalledOnce();
    });
});
