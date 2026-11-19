import { describe, it, expect, vi, beforeEach } from 'vitest';

import * as userRepository from '../src/repositories/user.repository';
import * as userService from '../src/services/user.service';

// Mock the repository
vi.mock('../src/repositories/user.repository', () => ({
    findAllUsers: vi.fn(),
    findUserById: vi.fn(),
    findUserByIdentity: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
    deleteUser: vi.fn(),
}));

const mockUser = {
    id: 1,
    issuer: 'https://nexus-test.example.com',
    subject: 'test-user-123',
    name: 'Pratik',
    email: 'pratik@example.com',
    status: 'ACTIVE',
    createdAt: new Date(),
    updatedAt: new Date(),
} as NonNullable<
    Awaited<ReturnType<typeof userRepository.findUserById>>
>;

describe('User Service Unit Tests', () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should return a user when the user exists', async () => {
        vi.mocked(userRepository.findUserById)
            .mockResolvedValue(mockUser);

        const result = await userService.getUserById(1);

        expect(result).toEqual(mockUser);

        expect(userRepository.findUserById)
            .toHaveBeenCalledWith(1);
    });

    it('should throw 404 when the user does not exist', async () => {
        vi.mocked(userRepository.findUserById)
            .mockResolvedValue(null);

        await expect(
            userService.getUserById(999)
        ).rejects.toMatchObject({
            statusCode: 404,
            message: 'User not found',
        });
    });

    it('should reject creating a duplicate user', async () => {
        vi.mocked(userRepository.findUserByIdentity)
            .mockResolvedValue(mockUser);

        await expect(
            userService.createNewUser({
                issuer: mockUser.issuer,
                subject: mockUser.subject,
                name: mockUser.name,
                email: mockUser.email,
            })
        ).rejects.toMatchObject({
            statusCode: 409,
            message: 'User with this identity already exists',
        });

        expect(userRepository.createUser)
            .not.toHaveBeenCalled();
    });

    it('should create a user when the identity is new', async () => {
        vi.mocked(userRepository.findUserByIdentity)
            .mockResolvedValue(null);

        vi.mocked(userRepository.createUser)
            .mockResolvedValue(mockUser);

        const result = await userService.createNewUser({
            issuer: mockUser.issuer,
            subject: mockUser.subject,
            name: mockUser.name,
            email: mockUser.email,
        });

        expect(result).toEqual(mockUser);

        expect(userRepository.createUser)
            .toHaveBeenCalledOnce();
    });

});