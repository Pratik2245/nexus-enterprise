
import {
    pgTable,
    serial,
    varchar,
    timestamp,
    uniqueIndex,
    text,
    integer,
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
export const auditActionEnum = pgEnum('audit_action', [
    'CREATE',
    'UPDATE',
    'DELETE',
]);
export const approvalStatusEnum = pgEnum('approval_status', [
    'PENDING',
    'APPROVED',
    'REJECTED',
]);

// Task status
export const taskStatusEnum = pgEnum('task_status', [
    'TODO',
    'IN_PROGRESS',
    'IN_REVIEW',
    'COMPLETED',
    'CANCELLED',
]);

// Task priority
export const taskPriorityEnum = pgEnum('task_priority', [
    'LOW',
    'MEDIUM',
    'HIGH',
    'URGENT',
]);
export const employeeStatusEnum = pgEnum('employee_status', [
    'ACTIVE',
    'INACTIVE',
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

export const tasks = pgTable('tasks', {
    id: serial('id').primaryKey(),

    projectId: integer('project_id')
        .notNull()
        .references(() => projects.id, { onDelete: 'cascade' }),

    title: varchar('title', { length: 255 }).notNull(),

    description: text('description'),

    status: taskStatusEnum('status')
        .notNull()
        .default('TODO'),

    priority: taskPriorityEnum('priority')
        .notNull()
        .default('MEDIUM'),

    dueDate: date('due_date', { mode: 'string' }),

    createdAt: timestamp('created_at')
        .defaultNow()
        .notNull(),

    updatedAt: timestamp('updated_at')
        .defaultNow()
        .notNull(),
});


export const employees = pgTable('employees', {
    id: serial('id').primaryKey(),

    employeeCode: varchar('employee_code', {
        length: 50,
    }).notNull().unique(),

    firstName: varchar('first_name', {
        length: 100,
    }).notNull(),

    lastName: varchar('last_name', {
        length: 100,
    }).notNull(),

    email: varchar('email', {
        length: 255,
    }).notNull().unique(),

    department: varchar('department', {
        length: 100,
    }).notNull(),

    designation: varchar('designation', {
        length: 100,
    }).notNull(),

    status: employeeStatusEnum('status')
        .notNull()
        .default('ACTIVE'),

    createdAt: timestamp('created_at')
        .defaultNow()
        .notNull(),

    updatedAt: timestamp('updated_at')
        .defaultNow()
        .notNull(),
});


export const approvals = pgTable('approvals', {
    id: serial('id').primaryKey(),

    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),

    requestedBy: integer('requested_by')
        .notNull()
        .references(() => employees.id),

    assignedTo: integer('assigned_to')
        .notNull()
        .references(() => employees.id),

    status: approvalStatusEnum('status')
        .notNull()
        .default('PENDING'),

    comments: text('comments'),
    reviewedAt: timestamp('reviewed_at'),

    createdAt: timestamp('created_at')
        .defaultNow()
        .notNull(),

    updatedAt: timestamp('updated_at')
        .defaultNow()
        .notNull(),
});

export const auditLogs = pgTable('audit_logs', {
    id: serial('id').primaryKey(),

    userId: integer('user_id')
        .references(() => employees.id, { onDelete: 'set null' }),

    action: auditActionEnum('action').notNull(),

    entity: varchar('entity', { length: 100 }).notNull(),

    entityId: integer('entity_id'),

    description: text('description').notNull(),

    ipAddress: varchar('ip_address', { length: 45 }),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});