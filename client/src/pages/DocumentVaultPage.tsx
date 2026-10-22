import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.js';
import { Document, DocumentType } from '../types/index.js';
import {
  FileText,
  Upload,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  Layers,
  Sparkles,
  Plus,
  FileCheck,
  FileUp,
  X
} from 'lucide-react';

export const DocumentVaultPage: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [docTypes, setDocTypes] = useState<DocumentType[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadForm, setUploadForm] = useState({
    docTypeId: '',
    title: '',
    fileName: '',
    fileSize: 450000,
    expiryDate: ''
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (showUploadModal) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [showUploadModal]);

  const loadDocs = () => {
    setLoading(true);
    Promise.all([
      api.documents.getAll(),
      api.meta.getDocumentTypes()
    ])
      .then(([docs, types]) => {
        setDocuments(docs);
        setDocTypes(types);
        if (types.length > 0 && !uploadForm.docTypeId) {
          setUploadForm(prev => ({ ...prev, docTypeId: types[0].id }));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDocs();
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setUploadForm(prev => ({
        ...prev,
        fileName: file.name,
        fileSize: file.size,
        title: prev.title.trim() ? prev.title : file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')
      }));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please browse and select a file from your PC to upload.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('docTypeId', uploadForm.docTypeId);
      formData.append('title', uploadForm.title.trim());
      if (uploadForm.expiryDate) {
        formData.append('expiryDate', uploadForm.expiryDate);
      }
      await api.documents.upload(formData);

      setShowUploadModal(false);
      setSelectedFile(null);
      setUploadForm({
        docTypeId: docTypes[0]?.id || '',
        title: '',
        fileName: '',
        fileSize: 450000,
        expiryDate: ''
      });
      loadDocs();
    } catch (err: any) {
      alert(err.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this document from your vault?')) return;
    try {
      await api.documents.delete(id);
      loadDocs();
    } catch (err: any) {
      alert(err.message || 'Failed to delete document');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="grey-box bg-[#EEF2F6] dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-300 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-indigo-950/60 border border-slate-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Encrypted Academic Repository</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A192F] dark:text-white tracking-tight">
            Academic Document Vault
          </h1>
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 max-w-xl font-medium">
            Store, manage, and verify official transcripts, CVs, statements of purpose, and recommendation letters once. Seamlessly reuse them across all your scholarship applications.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition-all flex-shrink-0 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Credential from PC</span>
        </button>
      </div>

      {/* Vault Status Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="grey-box bg-[#EEF2F6] dark:bg-slate-900 p-5 rounded-2xl border border-slate-300 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-indigo-950/60 border border-slate-300 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Total Documents</div>
            <div className="text-2xl font-black text-[#0A192F] dark:text-white">{documents.length}</div>
          </div>
        </div>

        <div className="grey-box bg-[#EEF2F6] dark:bg-slate-900 p-5 rounded-2xl border border-slate-300 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-emerald-950/60 border border-slate-300 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Verified State</div>
            <div className="text-2xl font-black text-[#0A192F] dark:text-white">
              {documents.filter(d => d.isVerified).length} / {documents.length}
            </div>
          </div>
        </div>

        <div className="grey-box bg-[#EEF2F6] dark:bg-slate-900 p-5 rounded-2xl border border-slate-300 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-amber-950/60 border border-slate-300 dark:border-amber-800 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-xs">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Reusable Across</div>
            <div className="text-2xl font-black text-[#0A192F] dark:text-white">All Applications</div>
          </div>
        </div>
      </div>

      {/* Document Items List */}
      <div className="grey-box bg-[#EEF2F6] dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-300 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-base font-extrabold text-[#0A192F] dark:text-white flex items-center gap-2 pb-3 border-b border-slate-300 dark:border-slate-800">
          <FileCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          Stored Academic Dossier
        </h2>

        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 dark:text-slate-400 font-medium">Loading documents...</div>
        ) : documents.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
            <h3 className="text-sm font-bold text-[#0A192F] dark:text-slate-200">Your Document Vault is empty</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto font-medium">
              Upload transcripts, academic CV, and personal statements to enable 1-click scholarship applications.
            </p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow-sm flex items-center gap-2 mx-auto cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Credential from PC</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map(doc => (
              <div
                key={doc.id}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all flex flex-col justify-between gap-4 bg-white dark:bg-slate-800 shadow-2xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#F8FAFC] dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-indigo-800 uppercase">
                      {doc.docType.code}
                    </span>
                    {doc.isExpired ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                        Expired
                      </span>
                    ) : doc.daysToExpiry != null && doc.daysToExpiry <= 60 ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Expires in {doc.daysToExpiry}d
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-sm text-[#0A192F] dark:text-white leading-snug">
                    {doc.title}
                  </h3>

                  <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                    File: <span className="font-bold text-[#0A192F] dark:text-slate-300">{doc.fileName}</span> ({(doc.fileSize / 1024).toFixed(0)} KB)
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                    Attached to {doc.usedInApplicationsCount || 0} application{doc.usedInApplicationsCount === 1 ? '' : 's'}
                  </span>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && createPortal(
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowUploadModal(false);
          }}
          className="fixed inset-0 top-0 left-0 w-screen h-screen z-[99999] flex items-center justify-center p-4 bg-[#050811]/98 backdrop-blur-2xl animate-in fade-in duration-200"
        >
          <div
            className="bg-[#F8FAFC] dark:bg-slate-900 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-4 shadow-2xl border border-slate-200/90 dark:border-slate-800 relative"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
              <h2 className="text-base font-black text-[#0A192F] dark:text-white flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Upload Academic Credential
              </h2>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
              {/* File Picker from PC */}
              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">
                  Upload File from PC <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  className="hidden"
                />

                {!selectedFile ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl p-5 text-center cursor-pointer bg-slate-50 dark:bg-slate-800/50 hover:bg-indigo-50/50 dark:hover:bg-slate-800 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform shadow-2xs">
                      <FileUp className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold text-[#0A192F] dark:text-white">
                      Click to Browse File from Your PC
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Supports PDF, DOCX, JPG, PNG (Max 15MB)
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#0A192F] dark:text-white truncate">
                          {selectedFile.name}
                        </div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{(selectedFile.size / 1024).toFixed(1)} KB • Ready to upload</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="text-[11px] font-bold text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 px-2 py-1 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer flex-shrink-0"
                    >
                      Change
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Document Category</label>
                <select
                  required
                  value={uploadForm.docTypeId}
                  onChange={e => setUploadForm({ ...uploadForm, docTypeId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none"
                >
                  {docTypes.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.isMandatory ? '(Core Requirement)' : '(Optional)'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">Document Title</label>
                <input
                  required
                  type="text"
                  placeholder="E.g., Official Undergraduate Transcript 2026"
                  value={uploadForm.title}
                  onChange={e => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-[#0A192F] dark:text-slate-300 block mb-1">
                  Expiry Date (for IELTS / TOEFL / Passport)
                </label>
                <input
                  type="date"
                  value={uploadForm.expiryDate}
                  onChange={e => setUploadForm({ ...uploadForm, expiryDate: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#0A192F] dark:text-white font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {uploading ? 'Uploading from PC...' : 'Save to Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
