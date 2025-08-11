import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  fullName: varchar("full_name"),
  nationalId: varchar("national_id"),
  phone: varchar("phone"),
  username: varchar("username").unique(),
  role: varchar("role").notNull().default('user'), // 'admin' or 'user'
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents table
export const documents = pgTable(
  "documents",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    title: text("title").notNull(),
    type: varchar("type").notNull(), // 'license', 'id', 'birth', 'passport', 'other'
    source: text("source"),
    date: timestamp("date"),
    keywords: text("keywords"),
    filePath: text("file_path").notNull(),
    pdfPath: text("pdf_path"),
    ocrText: text("ocr_text"),
    fileSize: integer("file_size"),
    mimeType: varchar("mime_type"),
    createdBy: varchar("created_by").notNull().references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_documents_title").on(table.title),
    index("idx_documents_keywords").on(table.keywords),
    index("idx_documents_ocr_text").on(table.ocrText),
    index("idx_documents_type").on(table.type),
    index("idx_documents_created_by").on(table.createdBy),
  ],
);

// Folders table
export const folders = pgTable("folders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  path: text("path").notNull(),
  isProtected: boolean("is_protected").notNull().default(false),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Document-Folder relationship table
export const documentFolders = pgTable("document_folders", {
  documentId: varchar("document_id").notNull().references(() => documents.id, { onDelete: 'cascade' }),
  folderId: varchar("folder_id").notNull().references(() => folders.id, { onDelete: 'cascade' }),
});

// Audit log table
export const auditLog = pgTable(
  "audit_log",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: varchar("user_id").notNull().references(() => users.id),
    action: varchar("action").notNull(), // 'create', 'update', 'delete', 'view', 'print', 'export'
    targetType: varchar("target_type").notNull(), // 'document', 'user', 'folder', 'settings'
    targetId: varchar("target_id"),
    details: text("details"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_audit_user").on(table.userId),
    index("idx_audit_action").on(table.action),
    index("idx_audit_created_at").on(table.createdAt),
  ],
);

// Schema types for forms
export const upsertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFolderSchema = createInsertSchema(folders).omit({
  id: true,
  createdAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLog).omit({
  id: true,
  createdAt: true,
});

// Inferred types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;
export type Folder = typeof folders.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLog.$inferSelect;
