import mongoose from 'mongoose';
import { connectMongoDB, getDatabaseStatus } from './db/connection.js';
import * as models from './models/index.js';

// Initialize MongoDB connection
connectMongoDB().catch(err => {
  console.error('[MongoDB] Initialization error:', err);
});

// Helper to normalize query parameters and format output
function normalizeDoc(doc: any) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  obj.id = obj._id ? obj._id.toString() : obj.id;
  return obj;
}

function normalizeDocs(docs: any[]) {
  return docs.map(normalizeDoc);
}

// Enterprise MongoDB Data Access Layer mapping to Mongoose Models
export const db = {
  mongoose,
  models,
  getDatabaseStatus,

  user: {
    async findUnique({ where, include }: any) {
      const q = where.id ? { _id: where.id } : { email: where.email?.toLowerCase() };
      const doc = await models.User.findOne(q);
      if (!doc) return null;
      const res = normalizeDoc(doc);
      if (include?.studentProfile || !include) {
        const sp = await models.StudentProfile.findOne({ userId: res.id });
        if (sp) res.studentProfile = normalizeDoc(sp);
      }
      if (include?.providerProfile || !include) {
        const pp = await models.ProviderProfile.findOne({ userId: res.id });
        if (pp) res.providerProfile = normalizeDoc(pp);
      }
      if (include?.documents) {
        const docs = await models.DocumentModel.find({ userId: res.id });
        const nDocs = normalizeDocs(docs);
        if (include.documents.include?.docType) {
          for (const d of nDocs) {
            const dt = await models.DocumentType.findById(d.docTypeId);
            d.docType = normalizeDoc(dt);
          }
        }
        res.documents = nDocs;
      }
      if (include?.applications) {
        const apps = await models.Application.find({ studentId: res.id });
        const nApps = normalizeDocs(apps);
        for (const app of nApps) {
          const sch = await models.Scholarship.findById(app.scholarshipId);
          app.scholarship = normalizeDoc(sch);
        }
        res.applications = nApps;
      }
      if (include?.savedScholarships) {
        const saves = await models.SavedScholarship.find({ studentId: res.id });
        res.savedScholarships = normalizeDocs(saves);
      }
      if (include?.achievements) {
        const achs = await models.StudentAchievement.find({ studentId: res.id });
        const nAchs = normalizeDocs(achs);
        for (const a of nAchs) {
          const achievement = await models.Achievement.findById(a.achievementId);
          a.achievement = normalizeDoc(achievement);
        }
        res.achievements = nAchs;
      }
      return res;
    },
    async findFirst({ where }: any) {
      const doc = await models.User.findOne(where);
      return normalizeDoc(doc);
    },
    async findMany({ where, orderBy, take }: any = {}) {
      let q = models.User.find(where || {});
      if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      if (take) q = q.limit(take);
      const docs = await q.exec();
      return normalizeDocs(docs);
    },
    async create({ data }: { data: any }) {
      const doc = await models.User.create({
        ...data,
        email: data.email?.toLowerCase()
      });
      return normalizeDoc(doc);
    },
    async update({ where, data }: { where: { id: string }; data: any }) {
      const doc = await models.User.findByIdAndUpdate(where.id, data, { new: true });
      return normalizeDoc(doc);
    },
    async delete({ where }: { where: { id: string } }) {
      await models.User.findByIdAndDelete(where.id);
      return { id: where.id };
    },
    async count(args: any = {}) {
      return models.User.countDocuments(args.where || {});
    }
  },

  studentProfile: {
    async findUnique({ where, include }: any) {
      const q = where.id ? { _id: where.id } : { userId: where.userId };
      const doc = await models.StudentProfile.findOne(q);
      return normalizeDoc(doc);
    },
    async create({ data }: { data: any }) {
      const doc = await models.StudentProfile.create(data);
      return normalizeDoc(doc);
    },
    async update({ where, data }: { where: { id?: string; userId?: string }; data: any }) {
      const q = where.id ? { _id: where.id } : { userId: where.userId };
      const doc = await models.StudentProfile.findOneAndUpdate(q, data, { new: true });
      return normalizeDoc(doc);
    },
    async upsert({ where, update, create }: any) {
      const q = where.userId ? { userId: where.userId } : { _id: where.id };
      let doc = await models.StudentProfile.findOne(q);
      if (doc) {
        doc = await models.StudentProfile.findOneAndUpdate(q, update, { new: true });
      } else {
        doc = await models.StudentProfile.create(create);
      }
      return normalizeDoc(doc);
    }
  },

  providerProfile: {
    async findUnique({ where, include }: any) {
      const q = where.id ? { _id: where.id } : { userId: where.userId };
      const doc = await models.ProviderProfile.findOne(q);
      if (!doc) return null;
      const res = normalizeDoc(doc);
      if (include?.scholarships) {
        const scholarships = await models.Scholarship.find({ providerId: res.id });
        const nSchols = normalizeDocs(scholarships);
        if (include.scholarships.include?.applications) {
          for (const s of nSchols) {
            const apps = await models.Application.find({ scholarshipId: s.id });
            s.applications = normalizeDocs(apps);
          }
        }
        res.scholarships = nSchols;
      }
      return res;
    },
    async findMany({ where }: any = {}) {
      const docs = await models.ProviderProfile.find(where || {});
      return normalizeDocs(docs);
    },
    async create({ data }: { data: any }) {
      const doc = await models.ProviderProfile.create(data);
      return normalizeDoc(doc);
    },
    async update({ where, data }: { where: { id?: string; userId?: string }; data: any }) {
      const q = where.id ? { _id: where.id } : { userId: where.userId };
      const doc = await models.ProviderProfile.findOneAndUpdate(q, data, { new: true });
      return normalizeDoc(doc);
    }
  },

  country: {
    async findMany({ include, orderBy }: any = {}) {
      const docs = await models.Country.find().sort({ name: 1 });
      const countries = normalizeDocs(docs);
      if (include?.universities) {
        for (const c of countries) {
          const unis = await models.University.find({ countryId: c.id });
          c.universities = normalizeDocs(unis);
          for (const u of c.universities) {
            const count = await models.Scholarship.countDocuments({ universityId: u.id });
            u._count = { scholarships: count };
          }
        }
      }
      return countries;
    },
    async findUnique({ where }: { where: { code?: string; id?: string } }) {
      const q = where.id ? { _id: where.id } : { code: where.code?.toUpperCase() };
      const doc = await models.Country.findOne(q);
      return normalizeDoc(doc);
    },
    async create({ data }: any) {
      const doc = await models.Country.create(data);
      return normalizeDoc(doc);
    }
  },

  university: {
    async findMany({ where, include, orderBy }: any = {}) {
      let q = models.University.find(where || {});
      if (orderBy?.worldRanking) q = q.sort({ worldRanking: 1 });
      const docs = await q.exec();
      const unis = normalizeDocs(docs);
      for (const u of unis) {
        if (include?.country) {
          const c = await models.Country.findById(u.countryId);
          u.country = normalizeDoc(c);
        }
        if (include?._count?.select?.scholarships) {
          const count = await models.Scholarship.countDocuments({ universityId: u.id });
          u._count = { scholarships: count };
        }
      }
      return unis;
    },
    async create({ data }: any) {
      const doc = await models.University.create(data);
      return normalizeDoc(doc);
    }
  },

  scholarship: {
    async findMany({ where, include, orderBy, take }: any = {}) {
      // Build Mongoose query from where object
      const filter: any = {};
      if (where) {
        if (where.fundingType) filter.fundingType = where.fundingType;
        if (where.minGpa?.lte) filter.minGpa = { $lte: where.minGpa.lte };
        if (where.providerId) filter.providerId = where.providerId;
        if (where.id?.in) filter._id = { $in: where.id.in };
        if (where.degreeLevel?.contains) {
          filter.degreeLevel = new RegExp(where.degreeLevel.contains, 'i');
        }
        if (where.fieldOfStudy?.contains) {
          filter.fieldOfStudy = new RegExp(where.fieldOfStudy.contains, 'i');
        }
        if (where.OR && Array.isArray(where.OR)) {
          // Flatten text searches
          const orTerms: any[] = [];
          for (const item of where.OR) {
            if (item.title?.contains) orTerms.push({ title: new RegExp(item.title.contains, 'i') });
            if (item.description?.contains) orTerms.push({ description: new RegExp(item.description.contains, 'i') });
            if (item.fieldOfStudy?.contains) orTerms.push({ fieldOfStudy: new RegExp(item.fieldOfStudy.contains, 'i') });
            if (item.fieldOfStudy === 'All Fields') orTerms.push({ fieldOfStudy: 'All Fields' });
          }
          if (orTerms.length > 0) filter.$or = orTerms;
        }
      }

      let q = models.Scholarship.find(filter);
      if (orderBy?.minGpa === 'asc') q = q.sort({ minGpa: 1 });
      else if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      else q = q.sort({ applicationDeadline: 1 });

      if (take) q = q.limit(take);

      const docs = await q.exec();
      const scholarships = normalizeDocs(docs);

      // Hydrate relations
      for (const s of scholarships) {
        if (include?.provider) {
          const p = await models.ProviderProfile.findById(s.providerId);
          s.provider = normalizeDoc(p);
        }
        if (include?.university) {
          const u = await models.University.findById(s.universityId);
          if (u) {
            s.university = normalizeDoc(u);
            if (include.university.include?.country) {
              const c = await models.Country.findById(s.university.countryId);
              s.university.country = normalizeDoc(c);
            }
          }
        }
      }

      // Filter by country code if specified in where.university.country.code
      if (where?.university?.country?.code) {
        const targetCode = where.university.country.code.toUpperCase();
        return scholarships.filter(s => s.university?.country?.code === targetCode);
      }

      return scholarships;
    },

    async findUnique({ where, include }: any) {
      const id = where.id;
      const doc = await models.Scholarship.findById(id);
      if (!doc) return null;
      const s = normalizeDoc(doc);
      if (include?.provider) {
        const p = await models.ProviderProfile.findById(s.providerId);
        s.provider = normalizeDoc(p);
      }
      if (include?.university) {
        const u = await models.University.findById(s.universityId);
        if (u) {
          s.university = normalizeDoc(u);
          if (include.university.include?.country) {
            const c = await models.Country.findById(s.university.countryId);
            s.university.country = normalizeDoc(c);
          }
        }
      }
      return s;
    },

    async create({ data }: any) {
      const doc = await models.Scholarship.create(data);
      return normalizeDoc(doc);
    },

    async update({ where, data }: any) {
      const doc = await models.Scholarship.findByIdAndUpdate(where.id, data, { new: true });
      return normalizeDoc(doc);
    },

    async findFirst({ where, include }: any = {}) {
      const results = await db.scholarship.findMany({ where, include, take: 1 });
      return results.length > 0 ? results[0] : null;
    },

    async deleteMany({ where }: any = {}) {
      const res = await models.Scholarship.deleteMany(where || {});
      return { count: res.deletedCount };
    },

    async updateMany({ where, data }: any = {}) {
      const res = await models.Scholarship.updateMany(where || {}, data);
      return { count: res.modifiedCount };
    },

    async count(args: any = {}) {
      return models.Scholarship.countDocuments(args.where || {});
    }
  },

  application: {
    async groupBy({ by, _count }: any = {}) {
      const agg = await models.Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      return agg.map((a: any) => ({ status: a._id, _count: { status: a.count } }));
    },

    async findMany({ where, include, orderBy }: any = {}) {
      const filter: any = {};
      if (where?.studentId) filter.studentId = where.studentId;
      if (where?.scholarshipId) filter.scholarshipId = where.scholarshipId;

      let q = models.Application.find(filter);
      if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });

      const docs = await q.exec();
      const apps = normalizeDocs(docs);

      for (const a of apps) {
        if (include?.scholarship) {
          const s = await models.Scholarship.findById(a.scholarshipId);
          a.scholarship = normalizeDoc(s);
          if (a.scholarship && include.scholarship.include?.university) {
            const u = await models.University.findById(a.scholarship.universityId);
            a.scholarship.university = normalizeDoc(u);
          }
        }
        if (include?.student) {
          const st = await models.User.findById(a.studentId);
          a.student = normalizeDoc(st);
        }
        if (include?.documents) {
          const links = await models.ApplicationDocumentLink.find({ applicationId: a.id });
          a.documents = normalizeDocs(links);
        }
      }
      return apps;
    },

    async findUnique({ where, include }: any) {
      let q: any = {};
      if (where.id) q = { _id: where.id };
      else if (where.studentId_scholarshipId) {
        q = { studentId: where.studentId_scholarshipId.studentId, scholarshipId: where.studentId_scholarshipId.scholarshipId };
      }
      const doc = await models.Application.findOne(q);
      if (!doc) return null;
      const a = normalizeDoc(doc);
      if (include?.scholarship) {
        const s = await models.Scholarship.findById(a.scholarshipId);
        a.scholarship = normalizeDoc(s);
      }
      return a;
    },

    async upsert({ where, update, create }: any) {
      const q = where.studentId_scholarshipId
        ? { studentId: where.studentId_scholarshipId.studentId, scholarshipId: where.studentId_scholarshipId.scholarshipId }
        : { _id: where.id };

      let doc = await models.Application.findOne(q);
      if (doc) {
        doc = await models.Application.findOneAndUpdate(q, update, { new: true });
      } else {
        doc = await models.Application.create(create);
      }
      return normalizeDoc(doc);
    },

    async create({ data }: any) {
      const doc = await models.Application.create(data);
      return normalizeDoc(doc);
    },

    async update({ where, data }: any) {
      const doc = await models.Application.findByIdAndUpdate(where.id, data, { new: true });
      return normalizeDoc(doc);
    },

    async count(args: any = {}) {
      return models.Application.countDocuments(args.where || {});
    }
  },

  documentType: {
    async findMany({ orderBy }: any = {}) {
      let q = models.DocumentType.find();
      if (orderBy?.isMandatory === 'desc') q = q.sort({ isMandatory: -1 });
      const docs = await q.exec();
      return normalizeDocs(docs);
    },
    async findUnique({ where }: any) {
      const q = where.id ? { _id: where.id } : { code: where.code };
      const doc = await models.DocumentType.findOne(q);
      return normalizeDoc(doc);
    },
    async findFirst({ where }: any) {
      const doc = await models.DocumentType.findOne(where);
      return normalizeDoc(doc);
    },
    async create({ data }: any) {
      const doc = await models.DocumentType.create(data);
      return normalizeDoc(doc);
    }
  },

  document: {
    async findMany({ where, include, orderBy }: any = {}) {
      const filter: any = {};
      if (where?.userId) filter.userId = where.userId;
      let q = models.DocumentModel.find(filter);
      if (orderBy?.uploadDate === 'desc') q = q.sort({ uploadDate: -1 });
      const docs = await q.exec();
      const results = normalizeDocs(docs);
      if (include?.docType) {
        for (const d of results) {
          const dt = await models.DocumentType.findById(d.docTypeId);
          d.docType = normalizeDoc(dt);
        }
      }
      return results;
    },
    async findUnique({ where }: any) {
      const doc = await models.DocumentModel.findById(where.id);
      return normalizeDoc(doc);
    },
    async findFirst({ where, include }: any = {}) {
      const filter: any = {};
      if (where?.userId) filter.userId = where.userId;
      if (where?.docTypeId) filter.docTypeId = where.docTypeId;
      const doc = await models.DocumentModel.findOne(filter);
      const res = normalizeDoc(doc);
      if (res && include?.docType) {
        const dt = await models.DocumentType.findById(res.docTypeId);
        res.docType = normalizeDoc(dt);
      }
      return res;
    },
    async create({ data }: any) {
      const doc = await models.DocumentModel.create(data);
      return normalizeDoc(doc);
    },
    async delete({ where }: any) {
      await models.DocumentModel.findByIdAndDelete(where.id);
      return { id: where.id };
    },
    async count(args: any = {}) {
      return models.DocumentModel.countDocuments(args.where || {});
    }
  },

  applicationDocumentLink: {
    async deleteMany({ where }: any = {}) {
      const res = await models.ApplicationDocumentLink.deleteMany(where);
      return { count: res.deletedCount };
    },
    async upsert({ where, update, create }: any) {
      const q = where.applicationId_documentId
        ? { applicationId: where.applicationId_documentId.applicationId, documentId: where.applicationId_documentId.documentId }
        : { _id: where.id };
      let doc = await models.ApplicationDocumentLink.findOne(q);
      if (!doc) {
        doc = await models.ApplicationDocumentLink.create(create);
      }
      return normalizeDoc(doc);
    },
    async create({ data }: any) {
      const doc = await models.ApplicationDocumentLink.create(data);
      return normalizeDoc(doc);
    }
  },

  savedScholarship: {
    async findMany({ where, include }: any = {}) {
      const filter: any = {};
      if (where?.studentId) filter.studentId = where.studentId;
      const docs = await models.SavedScholarship.find(filter);
      const results = normalizeDocs(docs);
      if (include?.scholarship) {
        for (const s of results) {
          const sch = await models.Scholarship.findById(s.scholarshipId);
          s.scholarship = normalizeDoc(sch);
        }
      }
      return results;
    },
    async findUnique({ where }: any) {
      const q = where.studentId_scholarshipId
        ? { studentId: where.studentId_scholarshipId.studentId, scholarshipId: where.studentId_scholarshipId.scholarshipId }
        : { _id: where.id };
      const doc = await models.SavedScholarship.findOne(q);
      return normalizeDoc(doc);
    },
    async create({ data }: any) {
      const doc = await models.SavedScholarship.create(data);
      return normalizeDoc(doc);
    },
    async delete({ where }: any) {
      const q = where.studentId_scholarshipId
        ? { studentId: where.studentId_scholarshipId.studentId, scholarshipId: where.studentId_scholarshipId.scholarshipId }
        : { _id: where.id };
      await models.SavedScholarship.findOneAndDelete(q);
      return { success: true };
    },
    async count(args: any = {}) {
      return models.SavedScholarship.countDocuments(args.where || {});
    }
  },

  notification: {
    async findMany({ where, orderBy }: any = {}) {
      const filter: any = {};
      if (where?.userId) filter.userId = where.userId;
      let q = models.Notification.find(filter);
      if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      const docs = await q.exec();
      return normalizeDocs(docs);
    },
    async updateMany({ where, data }: any) {
      const filter: any = {};
      if (where?.userId) filter.userId = where.userId;
      if (where?.id) filter._id = where.id;
      const res = await models.Notification.updateMany(filter, data);
      return { count: res.modifiedCount };
    },
    async create({ data }: any) {
      const doc = await models.Notification.create(data);
      return normalizeDoc(doc);
    },
    async count(args: any = {}) {
      const filter: any = {};
      if (args.where?.userId) filter.userId = args.where.userId;
      if (args.where?.isRead !== undefined) filter.isRead = args.where.isRead;
      return models.Notification.countDocuments(filter);
    }
  },

  achievement: {
    async findMany() {
      const docs = await models.Achievement.find();
      return normalizeDocs(docs);
    },
    async create({ data }: any) {
      const doc = await models.Achievement.create(data);
      return normalizeDoc(doc);
    }
  },

  studentAchievement: {
    async findMany({ where, include }: any = {}) {
      const filter: any = {};
      if (where?.studentId) filter.studentId = where.studentId;
      const docs = await models.StudentAchievement.find(filter);
      const results = normalizeDocs(docs);
      if (include?.achievement) {
        for (const a of results) {
          const ach = await models.Achievement.findById(a.achievementId);
          a.achievement = normalizeDoc(ach);
        }
      }
      return results;
    },
    async create({ data }: any) {
      const doc = await models.StudentAchievement.create(data);
      return normalizeDoc(doc);
    },
    async count(args: any = {}) {
      return models.StudentAchievement.countDocuments(args.where || {});
    }
  },

  successStory: {
    async findMany({ include, orderBy }: any = {}) {
      let q = models.SuccessStory.find();
      if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      const docs = await q.exec();
      const stories = normalizeDocs(docs);
      for (const s of stories) {
        if (include?.student) {
          const st = await models.User.findById(s.studentId);
          s.student = normalizeDoc(st);
        }
        if (include?.scholarship) {
          const sch = await models.Scholarship.findById(s.scholarshipId);
          s.scholarship = normalizeDoc(sch);
        }
      }
      return stories;
    },
    async create({ data }: any) {
      const doc = await models.SuccessStory.create(data);
      return normalizeDoc(doc);
    }
  },

  review: {
    async findMany({ where, orderBy, take }: any = {}) {
      let q = models.Review.find(where || {});
      if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      else if (orderBy?.rating === 'desc') q = q.sort({ rating: -1, createdAt: -1 });
      else q = q.sort({ createdAt: -1 });

      if (take) q = q.limit(take);
      const docs = await q.exec();
      return normalizeDocs(docs);
    },
    async create({ data }: any) {
      const doc = await models.Review.create(data);
      return normalizeDoc(doc);
    },
    async count(args: any = {}) {
      return models.Review.countDocuments(args.where || {});
    }
  },

  auditLog: {
    async findMany({ take, orderBy, include }: any = {}) {
      let q = models.AuditLog.find();
      if (orderBy?.timestamp === 'desc') q = q.sort({ timestamp: -1 });
      if (take) q = q.limit(take);
      const docs = await q.exec();
      const logs = normalizeDocs(docs);
      if (include?.user) {
        for (const l of logs) {
          if (l.userId) {
            const u = await models.User.findById(l.userId);
            l.user = normalizeDoc(u);
          }
        }
      }
      return logs;
    },
    async create({ data }: any) {
      const doc = await models.AuditLog.create(data);
      return normalizeDoc(doc);
    },
    async count(args: any = {}) {
      return models.AuditLog.countDocuments(args.where || {});
    }
  }
};

export default db;
