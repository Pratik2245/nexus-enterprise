
import { describe, it, expect, vi, beforeEach } from 'vitest';

import * as taskRepository from '../src/repositories/task.repository';
import * as projectRepository from '../src/repositories/project.repository';
import * as taskService from '../src/services/task.service';

vi.mock('../src/repositories/task.repository', () => ({
    createTask: vi.fn(),
    findAllTasks: vi.fn(),
    findTaskById: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
}));

vi.mock('../src/repositories/project.repository', () => ({
    findProjectById: vi.fn(),
}));

describe('Task Service Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should calculate pagination correctly', async () => {
        vi.mocked(taskRepository.findAllTasks).mockResolvedValue({
            data: [],
            total: 25,
        });

        const result = await taskService.getAllTasks(2, 10);

        expect(result.pagination.page).toBe(2);
        expect(result.pagination.limit).toBe(10);
        expect(result.pagination.total).toBe(25);
        expect(result.pagination.totalPages).toBe(3);

        expect(taskRepository.findAllTasks)
            .toHaveBeenCalledWith(
                10, 10, undefined, undefined,
                undefined, undefined, 'createdAt', 'desc'
            );
    });

    it('should throw 404 when task does not exist', async () => {
        vi.mocked(taskRepository.findTaskById)
            .mockResolvedValue(undefined);

        await expect(
            taskService.getTaskById(999)
        ).rejects.toThrow('Task not found');
    });

    it('should throw 404 when project does not exist', async () => {
        vi.mocked(projectRepository.findProjectById)
            .mockResolvedValue(undefined);

        await expect(
            taskService.createNewTask({
                projectId: 999,
                title: 'Test Task',
            })
        ).rejects.toThrow('Project not found');

        expect(taskRepository.createTask).not.toHaveBeenCalled();
    });

    it('should create a task when project exists', async () => {
        const mockProject = {
            id: 1,
        } as Awaited<ReturnType<typeof projectRepository.findProjectById>>;

        const mockTask = {
            id: 1,
            projectId: 1,
            title: 'Build Dashboard',
        } as Awaited<ReturnType<typeof taskRepository.createTask>>;

        vi.mocked(projectRepository.findProjectById)
            .mockResolvedValue(mockProject);

        vi.mocked(taskRepository.createTask)
            .mockResolvedValue(mockTask);

        const result = await taskService.createNewTask({
            projectId: 1,
            title: 'Build Dashboard',
        });

        expect(result).toEqual(mockTask);
        expect(taskRepository.createTask).toHaveBeenCalled();
    });

    it('should update an existing task', async () => {
        const mockTask = {
            id: 1,
            projectId: 1,
            title: 'Old Title',
        } as Awaited<ReturnType<typeof taskRepository.findTaskById>>;

        const updatedTask = {
            ...mockTask,
            title: 'New Title',
        } as Awaited<ReturnType<typeof taskRepository.updateTask>>;

        vi.mocked(taskRepository.findTaskById)
            .mockResolvedValue(mockTask);

        vi.mocked(taskRepository.updateTask)
            .mockResolvedValue(updatedTask);

        const result = await taskService.updateExistingTask(1, {
            title: 'New Title',
        });

        expect(result.title).toBe('New Title');
    });

    it('should delete an existing task', async () => {
        const mockTask = {
            id: 1,
            projectId: 1,
            title: 'Test Task',
        } as Awaited<ReturnType<typeof taskRepository.findTaskById>>;

        vi.mocked(taskRepository.findTaskById)
            .mockResolvedValue(mockTask);

        vi.mocked(taskRepository.deleteTask)
            .mockResolvedValue(mockTask);

        const result = await taskService.removeTask(1);

        expect(result).toEqual(mockTask);
        expect(taskRepository.deleteTask).toHaveBeenCalledWith(1);
    });
});
