
import { describe, it, expect } from 'vitest';
import {
    createUser,
    findUserById,
    findUserByIdentity,
    deleteUser,
} from '../src/repositories/user.repository';

describe('User Repository', () => {
    const testUser = {
        issuer: 'https://nexus-test.example.com',
        subject: `repo-test-${Date.now()}`,
        name: 'Repository Test User',
        email: `repo-test-${Date.now()}@example.com`,
    };

    let createdUserId: number | undefined;

    it('should create a user in the database', async () => {
        const user = await createUser(testUser);

        createdUserId = user.id;

        expect(user).toBeDefined();
        expect(user.id).toBeTypeOf('number');
        expect(user.name).toBe(testUser.name);
        expect(user.email).toBe(testUser.email);
    });

    it('should find a user by ID', async () => {
        const user = await createUser({
            ...testUser,
            subject: `${testUser.subject}-find-id`,
            email: `find-id-${testUser.subject}@example.com`,
        });

        createdUserId = user.id;

        const foundUser = await findUserById(user.id);

        expect(foundUser).toBeDefined();
        expect(foundUser?.id).toBe(user.id);
        expect(foundUser?.name).toBe(user.name);
    });

    it('should find a user using issuer and subject', async () => {
        const user = await createUser({
            ...testUser,
            subject: `${testUser.subject}-identity`,
            email: `identity-${testUser.subject}@example.com`,
        });

        createdUserId = user.id;

        const foundUser = await findUserByIdentity(
            user.issuer,
            user.subject,
        );

        expect(foundUser).toBeDefined();
        expect(foundUser?.id).toBe(user.id);
        expect(foundUser?.issuer).toBe(user.issuer);
        expect(foundUser?.subject).toBe(user.subject);
    });

    it('should delete a user from the database', async () => {
        const user = await createUser({
            ...testUser,
            subject: `${testUser.subject}-delete`,
            email: `delete-${testUser.subject}@example.com`,
        });

        createdUserId = user.id;

        await deleteUser(user.id);

        const foundUser = await findUserById(user.id);

        expect(foundUser).toBeNull();
    });
});

