
import {
    pgTable,
    serial,
    varchar,
    timestamp,
    uniqueIndex,
    text,
    date,
    pgEnum,
} from 'drizzle-orm/pg-core';

// Project status enum
export const projectStatusEnum = pgEnum('project_status', [
    'PLANNED',
    'ACTIVE',
    'COMPLETED',
    'ON_HOLD',
]);

// Users table
export const users = pgTable(
    'users',
    {
        id: serial('id').primaryKey(),

        issuer: varchar('issuer', { length: 500 }).notNull(),

        subject: varchar('subject', { length: 255 }).notNull(),

        name: varchar('name', { length: 255 }).notNull(),

        email: varchar('email', { length: 255 }).notNull(),

        status: varchar('status', { length: 20 })
            .notNull()
            .default('ACTIVE'),

        createdAt: timestamp('created_at')
            .defaultNow()
            .notNull(),

        updatedAt: timestamp('updated_at')
            .defaultNow()
            .notNull(),
    },
    (table) => [
        uniqueIndex('users_issuer_subject_unique')
            .on(table.issuer, table.subject),
    ],
);

// Projects table
export const projects = pgTable('projects', {
    id: serial('id').primaryKey(),

    name: varchar('name', { length: 255 }).notNull(),

    description: text('description'),

    status: projectStatusEnum('status')
        .notNull()
        .default('PLANNED'),

    startDate: date('start_date', { mode: 'string' }),

    endDate: date('end_date', { mode: 'string' }),

    createdAt: timestamp('created_at')
        .defaultNow()
        .notNull(),

    updatedAt: timestamp('updated_at')
        .defaultNow()
        .notNull(),
});
