import {
  users,
  documents,
  folders,
  documentFolders,
  auditLog,
  type User,
  type UpsertUser,
  type Document,
  type InsertDocument,
  type Folder,
  type InsertFolder,
  type AuditLog,
  type InsertAuditLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, like, desc, sql, ilike } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  
  // Document operations
  createDocument(document: InsertDocument): Promise<Document>;
  getDocumentById(id: string): Promise<Document | undefined>;
  getDocuments(userId?: string, limit?: number): Promise<Document[]>;
  searchDocuments(query: {
    textQuery?: string;
    type?: string;
    dateFrom?: Date;
    dateTo?: Date;
    source?: string;
    keywords?: string;
    folderId?: string;
    includeOCRText?: boolean;
  }): Promise<Document[]>;
  updateDocument(id: string, updates: Partial<InsertDocument>): Promise<Document>;
  deleteDocument(id: string): Promise<void>;
  
  // Folder operations
  createFolder(folder: InsertFolder): Promise<Folder>;
  getFolders(userId?: string): Promise<Folder[]>;
  updateFolder(id: string, updates: Partial<InsertFolder>): Promise<Folder>;
  deleteFolder(id: string): Promise<void>;
  
  // Document-Folder relationship
  addDocumentToFolder(documentId: string, folderId: string): Promise<void>;
  removeDocumentFromFolder(documentId: string, folderId: string): Promise<void>;
  
  // Audit operations
  logActivity(activity: InsertAuditLog): Promise<AuditLog>;
  getAuditLog(limit?: number): Promise<AuditLog[]>;
  
  // Statistics
  getStatistics(): Promise<{
    totalDocuments: number;
    todayScanned: number;
    ocrProcessed: number;
    activeUsers: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  // Document operations
  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDocument] = await db
      .insert(documents)
      .values(document)
      .returning();
    return newDocument;
  }

  async getDocumentById(id: string): Promise<Document | undefined> {
    const [document] = await db.select().from(documents).where(eq(documents.id, id));
    return document;
  }

  async getDocuments(userId?: string, limit = 50): Promise<Document[]> {
    if (userId) {
      return await db.select()
        .from(documents)
        .where(eq(documents.createdBy, userId))
        .orderBy(desc(documents.createdAt))
        .limit(limit);
    }
    
    return await db.select()
      .from(documents)
      .orderBy(desc(documents.createdAt))
      .limit(limit);
  }

  async searchDocuments(searchQuery: {
    textQuery?: string;
    type?: string;
    dateFrom?: Date;
    dateTo?: Date;
    source?: string;
    keywords?: string;
    folderId?: string;
    includeOCRText?: boolean;
  }): Promise<Document[]> {
    const conditions = [];

    if (searchQuery.textQuery) {
      const textConditions = [
        ilike(documents.title, `%${searchQuery.textQuery}%`)
      ];
      
      if (searchQuery.includeOCRText) {
        textConditions.push(ilike(documents.ocrText, `%${searchQuery.textQuery}%`));
      }
      
      conditions.push(or(...textConditions));
    }

    if (searchQuery.type) {
      conditions.push(eq(documents.type, searchQuery.type));
    }

    if (searchQuery.dateFrom) {
      conditions.push(sql`${documents.date} >= ${searchQuery.dateFrom}`);
    }

    if (searchQuery.dateTo) {
      conditions.push(sql`${documents.date} <= ${searchQuery.dateTo}`);
    }

    if (searchQuery.source) {
      conditions.push(ilike(documents.source, `%${searchQuery.source}%`));
    }

    if (searchQuery.keywords) {
      conditions.push(ilike(documents.keywords, `%${searchQuery.keywords}%`));
    }

    if (conditions.length > 0) {
      return await db.select()
        .from(documents)
        .where(and(...conditions))
        .orderBy(desc(documents.createdAt));
    }

    return await db.select()
      .from(documents)
      .orderBy(desc(documents.createdAt));
  }

  async updateDocument(id: string, updates: Partial<InsertDocument>): Promise<Document> {
    const [updated] = await db
      .update(documents)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(documents.id, id))
      .returning();
    return updated;
  }

  async deleteDocument(id: string): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // Folder operations
  async createFolder(folder: InsertFolder): Promise<Folder> {
    const [newFolder] = await db
      .insert(folders)
      .values(folder)
      .returning();
    return newFolder;
  }

  async getFolders(userId?: string): Promise<Folder[]> {
    if (userId) {
      return await db.select()
        .from(folders)
        .where(eq(folders.createdBy, userId))
        .orderBy(folders.name);
    }
    
    return await db.select()
      .from(folders)
      .orderBy(folders.name);
  }

  async updateFolder(id: string, updates: Partial<InsertFolder>): Promise<Folder> {
    const [updated] = await db
      .update(folders)
      .set(updates)
      .where(eq(folders.id, id))
      .returning();
    return updated;
  }

  async deleteFolder(id: string): Promise<void> {
    await db.delete(folders).where(eq(folders.id, id));
  }

  // Document-Folder relationship
  async addDocumentToFolder(documentId: string, folderId: string): Promise<void> {
    await db.insert(documentFolders).values({ documentId, folderId });
  }

  async removeDocumentFromFolder(documentId: string, folderId: string): Promise<void> {
    await db.delete(documentFolders)
      .where(and(
        eq(documentFolders.documentId, documentId),
        eq(documentFolders.folderId, folderId)
      ));
  }

  // Audit operations
  async logActivity(activity: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db
      .insert(auditLog)
      .values(activity)
      .returning();
    return log;
  }

  async getAuditLog(limit = 100): Promise<AuditLog[]> {
    return await db.select()
      .from(auditLog)
      .orderBy(desc(auditLog.createdAt))
      .limit(limit);
  }

  // Statistics
  async getStatistics(): Promise<{
    totalDocuments: number;
    todayScanned: number;
    ocrProcessed: number;
    activeUsers: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalDocuments = await db.select({ count: sql`count(*)` }).from(documents);
    const todayScanned = await db.select({ count: sql`count(*)` })
      .from(documents)
      .where(sql`${documents.createdAt} >= ${today}`);
    const ocrProcessed = await db.select({ count: sql`count(*)` })
      .from(documents)
      .where(sql`${documents.ocrText} IS NOT NULL AND ${documents.ocrText} != ''`);
    const activeUsers = await db.select({ count: sql`count(*)` })
      .from(users)
      .where(eq(users.isActive, true));

    return {
      totalDocuments: Number(totalDocuments[0]?.count || 0),
      todayScanned: Number(todayScanned[0]?.count || 0),
      ocrProcessed: Number(ocrProcessed[0]?.count || 0),
      activeUsers: Number(activeUsers[0]?.count || 0),
    };
  }
}

export const storage = new DatabaseStorage();
