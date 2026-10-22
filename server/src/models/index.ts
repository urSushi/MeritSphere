import mongoose, { Schema, Document, Model } from 'mongoose';
import crypto from 'crypto';

// Options to transform _id to id and remove __v
const schemaOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: any, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : ret.id;
      delete ret.__v;
      return ret;
    }
  },
  toObject: {
    virtuals: true,
    transform: (_doc: any, ret: any) => {
      ret.id = ret._id ? ret._id.toString() : ret.id;
      delete ret.__v;
      return ret;
    }
  }
};

// --- User Model ---
const userSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['STUDENT', 'PROVIDER', 'ADMIN'], default: 'STUDENT' },
  phone: { type: String, default: '' },
  dateOfBirth: { type: String, default: '' },
  profilePhoto: { type: String, default: '' }
}, schemaOptions);

// --- Student Profile Model ---
const studentProfileSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, required: true, ref: 'User', unique: true },
  educationLevel: { type: String, default: 'Undergraduate' },
  fieldOfStudy: { type: String, default: 'Computer Science' },
  gpa: { type: Number, default: 3.50 },
  toeflScore: { type: Number, default: null },
  ieltsScore: { type: Number, default: null },
  greScore: { type: Number, default: null },
  skills: { type: String, default: '' },
  achievements: { type: String, default: '' },
  preferredCountry: { type: String, default: '' },
  preferredUniversity: { type: String, default: '' },
  preferredDegree: { type: String, default: 'Masters' },
  fundingPreference: { type: String, default: 'Full' },
  completionPercentage: { type: Number, default: 60 },
  targetGpa: { type: Number, default: null },
  targetIelts: { type: Number, default: null },
  targetToefl: { type: Number, default: null },
  targetGre: { type: Number, default: null }
}, schemaOptions);

// --- Provider Profile Model ---
const providerProfileSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, required: true, ref: 'User', unique: true },
  organizationName: { type: String, required: true },
  type: { type: String, default: 'Government' },
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  website: { type: String, default: '' },
  logo: { type: String, default: '' },
  isVerified: { type: Boolean, default: true }
}, schemaOptions);

// --- Country Model ---
const countrySchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  code: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  continent: { type: String, required: true },
  flagEmoji: { type: String, default: '' }, // Deprecated, kept for backward compat
  description: { type: String, required: true }
}, schemaOptions);

// --- University Model ---
const universitySchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  countryId: { type: String, required: true, ref: 'Country' },
  name: { type: String, required: true },
  city: { type: String, required: true },
  worldRanking: { type: Number, default: null },
  website: { type: String, default: '' },
  logo: { type: String, default: '' }
}, schemaOptions);

// --- Scholarship Model ---
const scholarshipSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  providerId: { type: String, required: true, ref: 'ProviderProfile' },
  universityId: { type: String, default: null, ref: 'University' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  amount: { type: String, required: true },
  fundingType: { type: String, default: 'Full' }, // Full, Partial, Tuition, Stipend
  degreeLevel: { type: String, default: 'Masters' }, // Bachelors, Masters, PhD, All
  fieldOfStudy: { type: String, default: 'All Fields' },
  minGpa: { type: Number, default: 3.00 },
  minIelts: { type: Number, default: null },
  minToefl: { type: Number, default: null },
  eligibleCountries: { type: String, default: 'All Countries' },
  requiredDocuments: { type: String, default: 'TRANSCRIPT,CV,SOP,LOR' },
  applicationDeadline: { type: Date, required: true },
  isVerified: { type: Boolean, default: true },
  approvalStatus: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'APPROVED' },
  adminRemarks: { type: String, default: '' },
  officialLink: { type: String, required: true },
  isUniversitySpecific: { type: Boolean, default: false }
}, schemaOptions);

// --- Application Model ---
const applicationSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  studentId: { type: String, required: true, ref: 'User' },
  scholarshipId: { type: String, required: true, ref: 'Scholarship' },
  applicationDate: { type: Date, default: Date.now },
  status: { type: String, default: 'Saved' }, // Saved, Preparing, Documents Ready, Applied, Under Review, Shortlisted, Selected, Rejected
  remarks: { type: String, default: '' },
  readinessScore: { type: Number, default: 0 }
}, schemaOptions);

applicationSchema.index({ studentId: 1, scholarshipId: 1 }, { unique: true });

// --- Document Type Model ---
const documentTypeSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true }, // TRANSCRIPT, CV, SOP, LOR, LANGUAGE_TEST, PASSPORT
  description: { type: String, required: true },
  isMandatory: { type: Boolean, default: true }
}, schemaOptions);

// --- Document Model ---
const documentSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, required: true, ref: 'User' },
  docTypeId: { type: String, required: true, ref: 'DocumentType' },
  title: { type: String, required: true },
  filePath: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  uploadDate: { type: Date, default: Date.now },
  expiryDate: { type: Date, default: null },
  isVerified: { type: Boolean, default: false }
}, schemaOptions);

// --- Application Document Link Model ---
const applicationDocumentLinkSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  applicationId: { type: String, required: true, ref: 'Application' },
  documentId: { type: String, required: true, ref: 'Document' }
}, schemaOptions);

applicationDocumentLinkSchema.index({ applicationId: 1, documentId: 1 }, { unique: true });

// --- Saved Scholarship Model ---
const savedScholarshipSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  studentId: { type: String, required: true, ref: 'User' },
  scholarshipId: { type: String, required: true, ref: 'Scholarship' },
  category: { type: String, default: 'Favorites' }
}, schemaOptions);

savedScholarshipSchema.index({ studentId: 1, scholarshipId: 1 }, { unique: true });

// --- Notification Model ---
const notificationSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, required: true, ref: 'User' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: 'SYSTEM' },
  isRead: { type: Boolean, default: false },
  link: { type: String, default: null }
}, schemaOptions);

// --- Achievement Model ---
const achievementSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  requirementType: { type: String, required: true }
}, schemaOptions);

// --- Student Achievement Model ---
const studentAchievementSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  studentId: { type: String, required: true, ref: 'User' },
  achievementId: { type: String, required: true, ref: 'Achievement' },
  earnedAt: { type: Date, default: Date.now }
}, schemaOptions);

studentAchievementSchema.index({ studentId: 1, achievementId: 1 }, { unique: true });

// --- Success Story Model ---
const successStorySchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  studentId: { type: String, required: true, ref: 'User' },
  scholarshipId: { type: String, required: true, ref: 'Scholarship' },
  title: { type: String, required: true },
  story: { type: String, required: true },
  winnerYear: { type: Number, required: true },
  destinationCountry: { type: String, required: true },
  isFeatured: { type: Boolean, default: true }
}, schemaOptions);

// --- Audit Log Model ---
const auditLogSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, default: null, ref: 'User' },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: String, default: null },
  details: { type: String, required: true },
  ipAddress: { type: String, default: null },
  timestamp: { type: Date, default: Date.now }
}, schemaOptions);

// --- Review / Testimonial Model ---
const reviewSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, default: null, ref: 'User' },
  name: { type: String, required: true },
  email: { type: String, default: '' },
  role: { type: String, default: 'Student Scholar' },
  rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
  comment: { type: String, required: true },
  affiliation: { type: String, default: 'Global Scholar' },
  isFeatured: { type: Boolean, default: true }
}, schemaOptions);

// --- Planner Task Model ---
const plannerTaskSchema = new Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  studentId: { type: String, required: true, ref: 'User' },
  scholarshipId: { type: String, default: null, ref: 'Scholarship' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  category: { type: String, enum: ['DOCUMENT', 'ESSAY', 'RECOMMENDATION', 'EXAM', 'GENERAL'], default: 'DOCUMENT' },
  urgency: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'], default: 'MEDIUM' },
  dueDate: { type: Date, default: null },
  leadDays: { type: Number, default: 7 },
  actionUrl: { type: String, default: '' },
  actionText: { type: String, default: 'Take Action' },
  isCompleted: { type: Boolean, default: false },
  isCustom: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
}, schemaOptions);

plannerTaskSchema.index({ studentId: 1, isCompleted: 1 });

// Export Mongoose Models
export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const StudentProfile = mongoose.models.StudentProfile || mongoose.model('StudentProfile', studentProfileSchema);
export const ProviderProfile = mongoose.models.ProviderProfile || mongoose.model('ProviderProfile', providerProfileSchema);
export const Country = mongoose.models.Country || mongoose.model('Country', countrySchema);
export const University = mongoose.models.University || mongoose.model('University', universitySchema);
export const Scholarship = mongoose.models.Scholarship || mongoose.model('Scholarship', scholarshipSchema);
export const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);
export const DocumentType = mongoose.models.DocumentType || mongoose.model('DocumentType', documentTypeSchema);
export const DocumentModel = mongoose.models.Document || mongoose.model('Document', documentSchema);
export const ApplicationDocumentLink = mongoose.models.ApplicationDocumentLink || mongoose.model('ApplicationDocumentLink', applicationDocumentLinkSchema);
export const SavedScholarship = mongoose.models.SavedScholarship || mongoose.model('SavedScholarship', savedScholarshipSchema);
export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export const Achievement = mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);
export const StudentAchievement = mongoose.models.StudentAchievement || mongoose.model('StudentAchievement', studentAchievementSchema);
export const SuccessStory = mongoose.models.SuccessStory || mongoose.model('SuccessStory', successStorySchema);
export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
export const PlannerTask = mongoose.models.PlannerTask || mongoose.model('PlannerTask', plannerTaskSchema);
