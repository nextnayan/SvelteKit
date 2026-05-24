import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// 'users' নামে একটি টেবিল ডিক্লেয়ার করছি
export const users = sqliteTable('users', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	email: text('email').notNull().unique()
});
