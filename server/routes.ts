import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { upload, deleteFile, getFileStats } from "./upload";
import { processOCR, isOCREnabled } from "./ocr";
import { insertDocumentSchema, insertFolderSchema } from "@shared/schema";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "فشل في جلب بيانات المستخدم" });
    }
  });

  // Statistics endpoint
  app.get('/api/statistics', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getStatistics();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching statistics:", error);
      res.status(500).json({ message: "فشل في جلب الإحصائيات" });
    }
  });

  // Document routes
  app.post('/api/documents', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ message: "لم يتم رفع أي ملف" });
      }

      const documentData = {
        title: req.body.title,
        type: req.body.type,
        source: req.body.source || null,
        date: req.body.date ? new Date(req.body.date) : null,
        keywords: req.body.keywords || null,
        filePath: file.path,
        fileSize: file.size,
        mimeType: file.mimetype,
        createdBy: userId,
      };

      // Validate document data
      const validatedData = insertDocumentSchema.parse(documentData);
      
      // Create document record
      const document = await storage.createDocument(validatedData);

      // Process OCR if enabled and requested
      if (req.body.enableOCR === 'true' && isOCREnabled()) {
        try {
          const ocrResult = await processOCR(file.path, {
            language: req.body.ocrLanguage || 'ara',
            quality: req.body.ocrQuality || 'balanced'
          });

          await storage.updateDocument(document.id, {
            ocrText: ocrResult.text
          });

          document.ocrText = ocrResult.text;
        } catch (ocrError) {
          console.error("OCR processing failed:", ocrError);
          // Continue without OCR text
        }
      }

      // Add to folder if specified
      if (req.body.folderId) {
        await storage.addDocumentToFolder(document.id, req.body.folderId);
      }

      // Log activity
      await storage.logActivity({
        userId,
        action: 'create',
        targetType: 'document',
        targetId: document.id,
        details: `تم إنشاء مستند جديد: ${document.title}`
      });

      res.json(document);
    } catch (error) {
      console.error("Error creating document:", error);
      
      // Clean up uploaded file on error
      if (req.file) {
        await deleteFile(req.file.path);
      }
      
      res.status(500).json({ message: "فشل في إنشاء المستند" });
    }
  });

  app.get('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.role === 'admin' ? undefined : req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      
      const documents = await storage.getDocuments(userId, limit);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "فشل في جلب المستندات" });
    }
  });

  app.get('/api/documents/search', isAuthenticated, async (req: any, res) => {
    try {
      const searchQuery = {
        textQuery: req.query.textQuery as string,
        type: req.query.type as string,
        dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
        dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
        source: req.query.source as string,
        keywords: req.query.keywords as string,
        folderId: req.query.folderId as string,
        includeOCRText: req.query.includeOCRText === 'true',
      };

      const documents = await storage.searchDocuments(searchQuery);
      res.json(documents);
    } catch (error) {
      console.error("Error searching documents:", error);
      res.status(500).json({ message: "فشل في البحث" });
    }
  });

  app.get('/api/documents/:id', isAuthenticated, async (req, res) => {
    try {
      const document = await storage.getDocumentById(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "المستند غير موجود" });
      }
      res.json(document);
    } catch (error) {
      console.error("Error fetching document:", error);
      res.status(500).json({ message: "فشل في جلب المستند" });
    }
  });

  app.delete('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const document = await storage.getDocumentById(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "المستند غير موجود" });
      }

      const userId = req.user.claims.sub;
      
      // Check permissions
      if (req.user.role !== 'admin' && document.createdBy !== userId) {
        return res.status(403).json({ message: "غير مسموح لك بحذف هذا المستند" });
      }

      // Delete file from disk
      await deleteFile(document.filePath);
      if (document.pdfPath) {
        await deleteFile(document.pdfPath);
      }

      // Delete from database
      await storage.deleteDocument(req.params.id);

      // Log activity
      await storage.logActivity({
        userId,
        action: 'delete',
        targetType: 'document',
        targetId: req.params.id,
        details: `تم حذف المستند: ${document.title}`
      });

      res.json({ message: "تم حذف المستند بنجاح" });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "فشل في حذف المستند" });
    }
  });

  // Folder routes
  app.post('/api/folders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const folderData = {
        name: req.body.name,
        path: req.body.path || req.body.name,
        isProtected: req.body.isProtected || false,
        createdBy: userId,
      };

      const validatedData = insertFolderSchema.parse(folderData);
      const folder = await storage.createFolder(validatedData);

      // Log activity
      await storage.logActivity({
        userId,
        action: 'create',
        targetType: 'folder',
        targetId: folder.id,
        details: `تم إنشاء مجلد جديد: ${folder.name}`
      });

      res.json(folder);
    } catch (error) {
      console.error("Error creating folder:", error);
      res.status(500).json({ message: "فشل في إنشاء المجلد" });
    }
  });

  app.get('/api/folders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.role === 'admin' ? undefined : req.user.claims.sub;
      const folders = await storage.getFolders(userId);
      res.json(folders);
    } catch (error) {
      console.error("Error fetching folders:", error);
      res.status(500).json({ message: "فشل في جلب المجلدات" });
    }
  });

  // User management routes (admin only)
  app.get('/api/users', isAuthenticated, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "غير مسموح لك بالوصول لإدارة المستخدمين" });
      }

      // Get all users - would implement pagination in production
      const allUsers = await storage.getUser(''); // This would need to be implemented differently
      res.json(allUsers || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "فشل في جلب المستخدمين" });
    }
  });

  // Audit log routes (admin only)
  app.get('/api/audit-log', isAuthenticated, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "غير مسموح لك بالوصول لسجل التدقيق" });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const logs = await storage.getAuditLog(limit);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit log:", error);
      res.status(500).json({ message: "فشل في جلب سجل التدقيق" });
    }
  });

  // File serving route
  app.get('/api/files/:filename', isAuthenticated, async (req, res) => {
    try {
      const filename = req.params.filename;
      const filePath = path.join(process.env.UPLOAD_DIR || './uploads', filename);
      
      const stats = await getFileStats(filePath);
      if (!stats.exists) {
        return res.status(404).json({ message: "الملف غير موجود" });
      }

      res.sendFile(path.resolve(filePath));
    } catch (error) {
      console.error("Error serving file:", error);
      res.status(500).json({ message: "فشل في جلب الملف" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
