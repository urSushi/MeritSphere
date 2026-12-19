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
        const nSaves = normalizeDocs(saves);
        if (include.savedScholarships.include?.scholarship) {
          const schIds = nSaves.map((s: any) => s.scholarshipId);
          const schs = await models.Scholarship.find({ _id: { $in: schIds } });
          const schMap = new Map(schs.map((s: any) => [s._id.toString(), normalizeDoc(s)]));
          for (const s of nSaves) {
            s.scholarship = schMap.get(s.scholarshipId) || null;
          }
        }
        res.savedScholarships = nSaves;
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
      if (include?.universities && countries.length > 0) {
        const countryIds = countries.map(c => c.id);
        const allUnis = await models.University.find({ countryId: { $in: countryIds } });
        const normUnis = normalizeDocs(allUnis);
        const uniIds = normUnis.map(u => u.id);

        const schCounts = await models.Scholarship.aggregate([
          { $match: { universityId: { $in: uniIds } } },
          { $group: { _id: "$universityId", count: { $sum: 1 } } }
        ]);
        const countMap = new Map((schCounts as any[]).map(sc => [sc._id.toString(), sc.count]));

        const unisByCountry = new Map<string, any[]>();
        for (const u of normUnis) {
          u._count = { scholarships: countMap.get(u.id) || 0 };
          const list = unisByCountry.get(u.countryId) || [];
          list.push(u);
          unisByCountry.set(u.countryId, list);
        }
        for (const c of countries) {
          c.universities = unisByCountry.get(c.id) || [];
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
      if (unis.length === 0) return [];

      const countryIds = Array.from(new Set(unis.map(u => u.countryId).filter(Boolean)));
      const uniIds = unis.map(u => u.id);

      const [countries, schCounts] = await Promise.all([
        include?.country && countryIds.length > 0
          ? models.Country.find({ _id: { $in: countryIds } })
          : Promise.resolve([]),
        include?._count?.select?.scholarships
          ? models.Scholarship.aggregate([
              { $match: { universityId: { $in: uniIds } } },
              { $group: { _id: "$universityId", count: { $sum: 1 } } }
            ])
          : Promise.resolve([])
      ]);

      const countryMap = new Map(countries.map(c => [c._id.toString(), normalizeDoc(c)]));
      const countMap = new Map((schCounts as any[]).map(sc => [sc._id.toString(), sc.count]));

      for (const u of unis) {
        if (include?.country) {
          u.country = countryMap.get(u.countryId) || null;
        }
        if (include?._count?.select?.scholarships) {
          u._count = { scholarships: countMap.get(u.id) || 0 };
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
        if (where.approvalStatus !== undefined) {
          filter.approvalStatus = where.approvalStatus;
        }
        if (where.isVerified !== undefined) {
          filter.isVerified = where.isVerified;
        }
        if (where.isUniversitySpecific !== undefined) {
          filter.isUniversitySpecific = where.isUniversitySpecific;
        }
        if (where.degreeLevel?.contains) {
          filter.degreeLevel = new RegExp(where.degreeLevel.contains, 'i');
        }
        if (where.fieldOfStudy?.contains) {
          const escaped = where.fieldOfStudy.contains.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          filter.fieldOfStudy = new RegExp(`^(${escaped}|All Fields)$`, 'i');
        }
        if (where.OR && Array.isArray(where.OR)) {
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

      // Filter by country code directly in DB if specified
      if (where?.university?.country?.code) {
        const targetCode = where.university.country.code.toUpperCase();
        const countryDoc = await models.Country.findOne({ code: targetCode });
        if (countryDoc) {
          const matchingUnis = await models.University.find({ countryId: countryDoc._id });
          filter.universityId = { $in: matchingUnis.map(u => u._id) };
        } else {
          return [];
        }
      }

      let q = models.Scholarship.find(filter);
      if (orderBy?.minGpa === 'asc') q = q.sort({ minGpa: 1 });
      else if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      else q = q.sort({ applicationDeadline: 1 });

      if (take) q = q.limit(take);

      const docs = await q.exec();
      const scholarships = normalizeDocs(docs);
      if (scholarships.length === 0) return [];

      // High-performance batch hydration
      const schIds = scholarships.map(s => s.id);
      const providerIds = Array.from(new Set(scholarships.map(s => s.providerId).filter(Boolean)));
      const uniIds = Array.from(new Set(scholarships.map(s => s.universityId).filter(Boolean)));

      const [providers, universities, appCounts] = await Promise.all([
        include?.provider && providerIds.length > 0
          ? models.ProviderProfile.find({ _id: { $in: providerIds } })
          : Promise.resolve([]),
        include?.university && uniIds.length > 0
          ? models.University.find({ _id: { $in: uniIds } })
          : Promise.resolve([]),
        include?._count?.select?.applications
          ? models.Application.aggregate([
              { $match: { scholarshipId: { $in: schIds } } },
              { $group: { _id: "$scholarshipId", count: { $sum: 1 } } }
            ])
          : Promise.resolve([])
      ]);

      const countryIds = Array.from(new Set(universities.map(u => u.countryId).filter(Boolean)));
      const countries = include?.university?.include?.country && countryIds.length > 0
        ? await models.Country.find({ _id: { $in: countryIds } })
        : [];

      const providerMap = new Map(providers.map(p => [p._id.toString(), normalizeDoc(p)]));
      const countryMap = new Map(countries.map(c => [c._id.toString(), normalizeDoc(c)]));
      const uniMap = new Map(universities.map(u => {
        const norm = normalizeDoc(u);
        if (include?.university?.include?.country) {
          norm.country = countryMap.get(norm.countryId) || null;
        }
        return [norm.id, norm];
      }));
      const countMap = new Map((appCounts as any[]).map(a => [a._id.toString(), a.count]));

      for (const s of scholarships) {
        if (include?.provider) {
          s.provider = providerMap.get(s.providerId) || null;
        }
        if (include?.university) {
          s.university = uniMap.get(s.universityId) || null;
        }
        if (include?._count?.select?.applications) {
          s._count = { applications: countMap.get(s.id) || 0 };
        }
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
      if (include?._count?.select?.applications) {
        const appCount = await models.Application.countDocuments({ scholarshipId: s.id });
        s._count = { applications: appCount };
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

    async delete({ where }: any) {
      const doc = await models.Scholarship.findByIdAndDelete(where.id);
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
      if (where?.status && where.status !== 'ALL') filter.status = where.status;

      let q = models.Application.find(filter);
      if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      else if (orderBy?.applicationDate === 'desc') q = q.sort({ applicationDate: -1 });

      const docs = await q.exec();
      const apps = normalizeDocs(docs);
      if (apps.length === 0) return [];

      const schIds = Array.from(new Set(apps.map(a => a.scholarshipId).filter(Boolean)));
      const studentIds = Array.from(new Set(apps.map(a => a.studentId).filter(Boolean)));
      const appIds = apps.map(a => a.id);

      const [schDocs, students, studentProfiles, docLinks] = await Promise.all([
        include?.scholarship && schIds.length > 0
          ? models.Scholarship.find({ _id: { $in: schIds } })
          : Promise.resolve([]),
        include?.student && studentIds.length > 0
          ? models.User.find({ _id: { $in: studentIds } })
          : Promise.resolve([]),
        include?.student?.include?.studentProfile && studentIds.length > 0
          ? models.StudentProfile.find({ userId: { $in: studentIds } })
          : Promise.resolve([]),
        include?.documents && appIds.length > 0
          ? models.ApplicationDocumentLink.find({ applicationId: { $in: appIds } })
          : Promise.resolve([])
      ]);

      const normSchs = normalizeDocs(schDocs);
      const uniIds = Array.from(new Set(normSchs.map((s: any) => s.universityId).filter(Boolean)));
      const provIds = Array.from(new Set(normSchs.map((s: any) => s.providerId).filter(Boolean)));

      const [unis, providers] = await Promise.all([
        include?.scholarship?.include?.university && uniIds.length > 0
          ? models.University.find({ _id: { $in: uniIds } })
          : Promise.resolve([]),
        include?.scholarship?.include?.provider && provIds.length > 0
          ? models.ProviderProfile.find({ _id: { $in: provIds } })
          : Promise.resolve([])
      ]);

      const countryIds = Array.from(new Set(unis.map(u => u.countryId).filter(Boolean)));
      const countries = include?.scholarship?.include?.university?.include?.country && countryIds.length > 0
        ? await models.Country.find({ _id: { $in: countryIds } })
        : [];

      const countryMap = new Map(countries.map(c => [c._id.toString(), normalizeDoc(c)]));
      const uniMap = new Map(unis.map(u => {
        const nu = normalizeDoc(u);
        if (include?.scholarship?.include?.university?.include?.country) {
          nu.country = countryMap.get(nu.countryId) || null;
        }
        return [nu.id, nu];
      }));
      const provMap = new Map(providers.map(p => [p._id.toString(), normalizeDoc(p)]));

      const schMap = new Map(normSchs.map((s: any) => {
        if (include?.scholarship?.include?.university) {
          s.university = uniMap.get(s.universityId) || null;
        }
        if (include?.scholarship?.include?.provider) {
          s.provider = provMap.get(s.providerId) || null;
        }
        return [s.id, s];
      }));

      const spMap = new Map(studentProfiles.map(sp => [sp.userId, normalizeDoc(sp)]));
      const stMap = new Map(students.map(st => {
        const nst = normalizeDoc(st);
        if (include?.student?.include?.studentProfile) {
          nst.studentProfile = spMap.get(nst.id) || null;
        }
        return [nst.id, nst];
      }));

      const docLinksByApp = new Map<string, any[]>();
      for (const dl of normalizeDocs(docLinks)) {
        const list = docLinksByApp.get(dl.applicationId) || [];
        list.push(dl);
        docLinksByApp.set(dl.applicationId, list);
      }

      for (const a of apps) {
        if (include?.scholarship) a.scholarship = schMap.get(a.scholarshipId) || null;
        if (include?.student) a.student = stMap.get(a.studentId) || null;
        if (include?.documents) a.documents = docLinksByApp.get(a.id) || [];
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
        const typeIds = Array.from(new Set(results.map((d: any) => d.docTypeId).filter(Boolean)));
        const types = await models.DocumentType.find({ _id: { $in: typeIds } });
        const typeMap = new Map(types.map((t: any) => [t._id.toString(), normalizeDoc(t)]));
        for (const d of results) {
          d.docType = typeMap.get(d.docTypeId) || null;
        }
      }
      if (include?.applicationLinks) {
        const docIds = results.map((d: any) => d.id);
        const links = await models.ApplicationDocumentLink.find({ documentId: { $in: docIds } });
        const nLinks = normalizeDocs(links);
        for (const d of results) {
          d.applicationLinks = nLinks.filter((l: any) => l.documentId === d.id);
        }
      } else {
        for (const d of results) {
          d.applicationLinks = [];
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
      if (include?.achievement && results.length > 0) {
        const achIds = Array.from(new Set(results.map(r => r.achievementId).filter(Boolean)));
        const achs = await models.Achievement.find({ _id: { $in: achIds } });
        const achMap = new Map(achs.map(a => [a._id.toString(), normalizeDoc(a)]));
        for (const a of results) {
          a.achievement = achMap.get(a.achievementId) || null;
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
      if (stories.length === 0) return [];

      const studentIds = Array.from(new Set(stories.map(s => s.studentId).filter(Boolean)));
      const schIds = Array.from(new Set(stories.map(s => s.scholarshipId).filter(Boolean)));

      const [users, schs] = await Promise.all([
        include?.student && studentIds.length > 0
          ? models.User.find({ _id: { $in: studentIds } })
          : Promise.resolve([]),
        include?.scholarship && schIds.length > 0
          ? models.Scholarship.find({ _id: { $in: schIds } })
          : Promise.resolve([])
      ]);

      const userMap = new Map(users.map(u => [u._id.toString(), normalizeDoc(u)]));
      const schMap = new Map(schs.map(s => [s._id.toString(), normalizeDoc(s)]));

      for (const s of stories) {
        if (include?.student) s.student = userMap.get(s.studentId) || null;
        if (include?.scholarship) s.scholarship = schMap.get(s.scholarshipId) || null;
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
      if (include?.user && logs.length > 0) {
        const userIds = Array.from(new Set(logs.map(l => l.userId).filter(Boolean)));
        const users = await models.User.find({ _id: { $in: userIds } });
        const userMap = new Map(users.map(u => [u._id.toString(), normalizeDoc(u)]));
        for (const l of logs) {
          l.user = userMap.get(l.userId) || null;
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
  },

  plannerTask: {
    async findMany({ where, orderBy }: any = {}) {
      let q = models.PlannerTask.find(where || {});
      if (orderBy?.dueDate === 'asc') q = q.sort({ dueDate: 1 });
      else if (orderBy?.createdAt === 'desc') q = q.sort({ createdAt: -1 });
      const docs = await q.exec();
      return normalizeDocs(docs);
    },
    async findUnique({ where }: any) {
      const doc = await models.PlannerTask.findById(where.id);
      return normalizeDoc(doc);
    },
    async create({ data }: any) {
      const doc = await models.PlannerTask.create(data);
      return normalizeDoc(doc);
    },
    async update({ where, data }: any) {
      const doc = await models.PlannerTask.findByIdAndUpdate(where.id, data, { new: true });
      return normalizeDoc(doc);
    },
    async delete({ where }: any) {
      await models.PlannerTask.findByIdAndDelete(where.id);
    }
  }
};

export default db;
