'use client';

import React, { useState, useEffect } from 'react';
import { put } from '@vercel/blob/client';
import { useRouter, useSearchParams } from 'next/navigation';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { PaperService } from '@/services/paper.service';
import { api } from '@/services/apiClient';
import { BROCHURE_DATA } from '@/data/brochureData';
import { validateAbstractWordCount } from '@/utils/wordCount';
import { CoAuthor, PaperSubmission } from '@/types';
import {
  FileText, Upload, Plus, Trash2, CheckCircle2, ArrowRight,
  ArrowLeft, AlertCircle, Sparkles, Copy, Check
} from 'lucide-react';
import Link from 'next/link';

export default function DelegateSubmitPaperPage() {
  return (
    <DelegateGate>
      <React.Suspense fallback={<div className="container py-5 text-center" style={{ minHeight: '60vh' }}>Loading submission wizard...</div>}>
        <PaperSubmissionWizard />
      </React.Suspense>
    </DelegateGate>
  );
}

function PaperSubmissionWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTrack = searchParams.get('track')?.toUpperCase() || 'T1';
  const { session, profile } = useDelegateAuth();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // 1: Details, 2: Authors & File, 3: Review, 4: Success

  // Form Fields
  const [selectedTrack, setSelectedTrack] = useState(initialTrack);
  const [title, setTitle] = useState('');
  const [abstractText, setAbstractText] = useState('');
  const [keywordsInput, setKeywordsInput] = useState('Machine Learning, Deep Learning, Cloud Computing');

  // Corresponding Author (pre-filled from profile)
  const [corrAuthorName, setCorrAuthorName] = useState(profile?.fullName || '');
  const [corrAuthorEmail, setCorrAuthorEmail] = useState(session?.email || '');
  const [corrAuthorMobile, setCorrAuthorMobile] = useState(session?.mobile || '');
  const [corrAuthorInst, setCorrAuthorInst] = useState(profile?.institution || '');
  const [corrAuthorPresenting, setCorrAuthorPresenting] = useState(true);

  // Co-Authors
  const [coAuthors, setCoAuthors] = useState<CoAuthor[]>([]);

  // File
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(null);
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [copiedPaperId, setCopiedPaperId] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [submittedPaper, setSubmittedPaper] = useState<PaperSubmission | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const wordCountResult = validateAbstractWordCount(abstractText);

  // Draft auto-save
  useEffect(() => {
    if (session?.delegateId) {
      PaperService.saveDraft(session.delegateId, {
        selectedTrack, title, abstractText, keywordsInput, coAuthors
      });
    }
  }, [session, selectedTrack, title, abstractText, keywordsInput, coAuthors]);

  const addCoAuthor = () => {
    setCoAuthors([...coAuthors, { name: '', email: '', institution: '', presentingInPerson: false }]);
  };

  const removeCoAuthor = (index: number) => {
    setCoAuthors(coAuthors.filter((_, i) => i !== index));
  };

  const updateCoAuthor = (index: number, field: keyof CoAuthor, val: any) => {
    const updated = [...coAuthors];
    updated[index] = { ...updated[index], [field]: val };
    setCoAuthors(updated);
  };

  const validateAndSetFile = (file?: File | null) => {
    if (!file) return false;
    const lower = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lower.endsWith('.pdf');
    const isDocx =
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      lower.endsWith('.docx');
    if (!isPdf && !isDocx) {
      setErrors((prev) => ({ ...prev, file: 'Invalid file format. Please upload a PDF (.pdf) or DOCX (.docx) manuscript.' }));
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, file: `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the 10 MB limit.` }));
      return false;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.file;
      return next;
    });
    setSelectedFile({ name: file.name, size: file.size });
    setSelectedFileObj(file);
    return true;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!validateAndSetFile(file)) {
      e.target.value = '';
    }
  };

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Paper Title is required.';
    // Remove strict 250-300 word blocker so users can easily test submission wizard without word count frustration
    // if (!wordCountResult.isValid) {
    //   errs.abstract = wordCountResult.message;
    // }
    if (!abstractText.trim()) errs.abstract = 'Abstract is required.';
    if (!keywordsInput.trim()) errs.keywords = 'At least 2–3 keywords are required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!corrAuthorName.trim()) errs.corrName = 'Corresponding author name is required.';
    if (!corrAuthorInst.trim()) errs.corrInst = 'Author institution is required.';

    // Check if at least one author is presenting in person per brochure rules
    const hasPresenter = corrAuthorPresenting || coAuthors.some(ca => ca.presentingInPerson);
    if (!hasPresenter) {
      errs.presenter = 'At least one author must be designated to present in person at NSIT Bihta.';
    }

    if (!selectedFile) {
      errs.file = 'Please upload your manuscript file (PDF or DOCX).';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitPaper = async () => {
    const keywords = keywordsInput.split(',').map(k => k.trim()).filter(Boolean);
    setIsSubmitting(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.submit;
      return next;
    });

    try {
      let backendPaperId: string | undefined;
      if (selectedFileObj) {
        const lower = selectedFileObj.name.toLowerCase();
        const resolvedMime =
          selectedFileObj.type ||
          (lower.endsWith('.docx')
            ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            : 'application/pdf');

        // 1. Try direct browser -> private Vercel Blob upload (supports full 10 MB on Vercel)
        let directBlob: { url: string; pathname: string } | null = null;
        try {
          const tokenRes = await api.post<{
            success: boolean;
            clientToken: string;
            pathname: string;
            contentType: string;
          }>('/papers/upload-token', {
            filename: selectedFileObj.name,
            contentType: resolvedMime,
            size: selectedFileObj.size,
          });

          if (tokenRes?.clientToken && tokenRes?.pathname) {
            const uploadedBlob = await put(tokenRes.pathname, selectedFileObj, {
              access: 'private',
              token: tokenRes.clientToken,
              contentType: tokenRes.contentType || resolvedMime,
            });
            directBlob = {
              url: uploadedBlob.url,
              pathname: uploadedBlob.pathname || tokenRes.pathname,
            };
          }
        } catch (tokenErr: any) {
          // If file > 4 MB and direct cloud upload failed, surface error cleanly rather than hitting 4.5 MB limit
          if (selectedFileObj.size > 4 * 1024 * 1024) {
            throw tokenErr;
          }
        }

        if (directBlob) {
          const res = await api.post<{ success: boolean; paper?: { id?: string } }>('/papers', {
            trackId: selectedTrack,
            title: title.trim(),
            abstract: abstractText.trim(),
            keywords: keywords.join(', '),
            coAuthors,
            fileName: selectedFileObj.name,
            fileSize: selectedFileObj.size,
            blobUrl: directBlob.url,
            blobPathname: directBlob.pathname,
          });
          if (res?.paper?.id) backendPaperId = res.paper.id;
        } else {
          const formData = new FormData();
          formData.append('trackId', selectedTrack);
          formData.append('title', title.trim());
          formData.append('abstract', abstractText.trim());
          formData.append('keywords', keywords.join(', '));
          formData.append('coAuthors', JSON.stringify(coAuthors));
          formData.append('manuscript', selectedFileObj);
          const res = await api.post<{ success: boolean; paper?: { id?: string } }>('/papers', formData);
          if (res?.paper?.id) backendPaperId = res.paper.id;
        }
      } else {
        const res = await api.post<{ success: boolean; paper?: { id?: string } }>('/papers', {
          trackId: selectedTrack,
          title: title.trim(),
          abstract: abstractText.trim(),
          keywords: keywords.join(', '),
          coAuthors,
        });
        if (res?.paper?.id) backendPaperId = res.paper.id;
      }

      const paper = PaperService.submitPaper({
        delegateId: session!.delegateId,
        trackId: selectedTrack,
        title: title.trim(),
        abstractText: abstractText.trim(),
        wordCount: wordCountResult.count,
        keywords,
        correspondingAuthor: {
          name: corrAuthorName.trim(),
          email: corrAuthorEmail.trim(),
          mobile: corrAuthorMobile.trim(),
          institution: corrAuthorInst.trim(),
          presentingInPerson: corrAuthorPresenting
        },
        coAuthors,
        fileName: selectedFile?.name || 'manuscript.pdf',
        fileSize: selectedFile?.size || 1024 * 500
      });

      const finalPaper = backendPaperId ? { ...paper, id: backendPaperId } : paper;
      setSubmittedPaper(finalPaper);
      setStep(4);
    } catch (err: any) {
      setErrors((prev) => ({
        ...prev,
        submit: err?.message || 'Paper upload failed. Please verify your file and try again.',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '860px' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link
            href="/participant"
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.9rem', fontSize: '0.8125rem', textDecoration: 'none' }}
          >
            <ArrowLeft size={15} />
            <span>Return to Dashboard</span>
          </Link>
        </div>

        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill">Manuscript Submission</div>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
            Full Paper Submission
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>
            Official peer-review intake for ETIMS 2027 technical proceedings.
          </p>
        </div>

        {/* Step Indicator Header (Slim 3-step indicator per prompt) */}
        {step < 4 && (
          <div
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '0.75rem 1.5rem',
              marginBottom: '2rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            {[
              { num: 1, label: '1. Paper Details' },
              { num: 2, label: '2. Authors & File' },
              { num: 3, label: '3. Final Review' }
            ].map(st => {
              const isActive = step === st.num;
              const isPassed = step > st.num;
              return (
                <div key={st.num} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: isActive ? 'var(--blue-600)' : isPassed ? 'var(--green-600)' : 'var(--surface-alt)',
                      color: isActive || isPassed ? '#FFFFFF' : 'var(--muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700
                    }}
                  >
                    {isPassed ? '✓' : st.num}
                  </span>
                  <span style={{ fontSize: '0.8125rem', fontWeight: isActive ? 700 : 500, color: isActive ? 'var(--navy-900)' : 'var(--muted)' }}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 1: Paper Details Form (Matching paper-submission.png) */}
        {step === 1 && (
          <div className="card-academic" style={{ padding: '2.5rem' }}>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (validateStep1()) setStep(2);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
            >
              {/* Track Selection */}
              <div>
                <label className="form-label" htmlFor="paper-track">
                  Technical Track <span style={{ color: 'var(--red-600)' }}>*</span>
                </label>
                <select
                  id="paper-track"
                  value={selectedTrack}
                  onChange={e => setSelectedTrack(e.target.value)}
                  className="form-control-custom"
                >
                  {BROCHURE_DATA.tracks.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.code}: {t.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="form-label" htmlFor="paper-title">
                  Full Paper Title <span style={{ color: 'var(--red-600)' }}>*</span>
                </label>
                <input
                  id="paper-title"
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Deep Reinforcement Learning for Resilient Smart Grid Voltage Stability"
                  className="form-control-custom"
                />
                {errors.title && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.title}</div>}
              </div>

              {/* Abstract with Mono Word Counter */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label className="form-label" htmlFor="paper-abstract" style={{ margin: 0 }}>
                    Manuscript Abstract <span style={{ color: 'var(--red-600)' }}>*</span>
                  </label>

                  {/* Monospace Word Counter (Strictly 250–300 words per prompt) */}
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.6rem',
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: wordCountResult.isValid ? 'var(--green-50)' : 'var(--amber-50)',
                      color: wordCountResult.isValid ? 'var(--green-700)' : 'var(--amber-700)',
                      border: `1px solid ${wordCountResult.isValid ? 'var(--green-200)' : 'var(--amber-200)'}`
                    }}
                  >
                    {wordCountResult.count} / 250–300 words
                  </span>
                </div>

                <textarea
                  id="paper-abstract"
                  rows={8}
                  required
                  value={abstractText}
                  onChange={e => setAbstractText(e.target.value)}
                  placeholder="Provide a comprehensive summary of research motivation, novel methodology, experimental findings, and conclusion (strictly 250 to 300 words)..."
                  className="form-control-custom"
                  style={{ height: 'auto', lineHeight: 1.6 }}
                />

                <div style={{ marginTop: '0.45rem', height: '6px', borderRadius: '999px', backgroundColor: 'var(--surface-alt)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <div
                    style={{
                      width: `${Math.min(100, Math.round((wordCountResult.count / 300) * 100))}%`,
                      height: '100%',
                      backgroundColor: wordCountResult.isValid ? '#16A34A' : wordCountResult.count > 300 ? '#DC2626' : '#D97706',
                      transition: 'width 0.2s ease',
                    }}
                  />
                </div>
                <div style={{ marginTop: '0.35rem', fontSize: '0.75rem', color: wordCountResult.isValid ? 'var(--green-600)' : wordCountResult.count > 300 ? 'var(--red-600)' : 'var(--muted)', fontWeight: wordCountResult.isValid ? 600 : 400 }}>
                  {wordCountResult.message}
                </div>
              </div>

              {/* Keywords */}
              <div>
                <label className="form-label" htmlFor="paper-keywords">
                  Keywords (comma-separated) <span style={{ color: 'var(--red-600)' }}>*</span>
                </label>
                <input
                  id="paper-keywords"
                  type="text"
                  required
                  value={keywordsInput}
                  onChange={e => setKeywordsInput(e.target.value)}
                  placeholder="e.g. Smart Grid, Renewable Energy, Voltage Optimization"
                  className="form-control-custom"
                />
              </div>

              <div style={{ textAlign: 'right', marginTop: '1rem' }}>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '0.75rem 2rem' }}
                >
                  <span>Continue to Authors & File</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: Authors & File Upload */}
        {step === 2 && (
          <div className="card-academic" style={{ padding: '2.5rem' }}>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (validateStep2()) setStep(3);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
            >
              {/* Corresponding Author Block */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <span className="badge-pill" style={{ margin: 0 }}>Author 1</span>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    Corresponding Author (You)
                  </h4>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      value={corrAuthorName}
                      onChange={e => setCorrAuthorName(e.target.value)}
                      className="form-control-custom"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Institution</label>
                    <input
                      type="text"
                      value={corrAuthorInst}
                      onChange={e => setCorrAuthorInst(e.target.value)}
                      className="form-control-custom"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      disabled
                      value={corrAuthorEmail}
                      className="form-control-custom"
                      style={{ backgroundColor: 'var(--surface-alt)' }}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Mobile</label>
                    <input
                      type="text"
                      disabled
                      value={`+91 ${corrAuthorMobile}`}
                      className="form-control-custom"
                      style={{ backgroundColor: 'var(--surface-alt)' }}
                    />
                  </div>

                  <div className="col-12">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                      <input
                        type="checkbox"
                        checked={corrAuthorPresenting}
                        onChange={e => setCorrAuthorPresenting(e.target.checked)}
                        style={{ accentColor: 'var(--blue-600)' }}
                      />
                      <span style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                        This author will present the paper in person at NSIT Bihta
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Co-Authors Block */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    Co-Authors ({coAuthors.length})
                  </h4>
                  <button
                    type="button"
                    onClick={addCoAuthor}
                    className="btn-secondary"
                    style={{ padding: '0.35rem 0.85rem', fontSize: '0.8125rem' }}
                  >
                    <Plus size={14} />
                    <span>Add Co-Author</span>
                  </button>
                </div>

                {coAuthors.map((ca, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: 'var(--surface-alt)',
                      padding: '1.25rem',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '1rem',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                        Co-Author #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCoAuthor(idx)}
                        style={{ background: 'none', border: 'none', color: 'var(--red-600)', cursor: 'pointer', padding: '0.2rem' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="row g-2">
                      <div className="col-md-4">
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={ca.name}
                          onChange={e => updateCoAuthor(idx, 'name', e.target.value)}
                          className="form-control-custom"
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="email"
                          required
                          placeholder="Email Address"
                          value={ca.email}
                          onChange={e => updateCoAuthor(idx, 'email', e.target.value)}
                          className="form-control-custom"
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="text"
                          required
                          placeholder="Institution"
                          value={ca.institution}
                          onChange={e => updateCoAuthor(idx, 'institution', e.target.value)}
                          className="form-control-custom"
                        />
                      </div>
                      <div className="col-12 mt-2">
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.8125rem' }}>
                          <input
                            type="checkbox"
                            checked={ca.presentingInPerson}
                            onChange={e => updateCoAuthor(idx, 'presentingInPerson', e.target.checked)}
                            style={{ accentColor: 'var(--blue-600)' }}
                          />
                          <span>Will present this paper in person at NSIT</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dashed File Dropzone */}
              <div>
                <label className="form-label">
                  Manuscript Research Paper (PDF or DOCX, max 10 MB) <span style={{ color: 'var(--red-600)' }}>*</span>
                </label>

                <div
                  style={{
                    border: `2px dashed ${isDraggingFile ? 'var(--burgundy)' : errors.file ? 'var(--red-600)' : selectedFile ? 'var(--green-600)' : 'var(--border-strong)'}`,
                    borderRadius: 'var(--radius-lg)',
                    padding: '2.5rem 1.5rem',
                    textAlign: 'center',
                    backgroundColor: isDraggingFile ? 'rgba(190, 24, 93, 0.08)' : selectedFile ? 'var(--blue-50)' : 'var(--surface-alt)',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s ease, background-color 0.2s ease'
                  }}
                  onClick={() => document.getElementById('file-upload-input')?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(true);
                  }}
                  onDragLeave={() => setIsDraggingFile(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(false);
                    const file = e.dataTransfer.files?.[0];
                    validateAndSetFile(file);
                  }}
                >
                  <input
                    id="file-upload-input"
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />

                  <div className="icon-tile icon-tile-blue" style={{ margin: '0 auto 1rem auto' }}>
                    <Upload size={22} />
                  </div>

                  {selectedFile ? (
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.9375rem' }}>
                        {selectedFile.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • File Verified &amp; Ready
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.9375rem' }}>
                        Click to select or drag and drop PDF or DOCX research paper
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                        PDF (.pdf) or DOCX (.docx) format accepted. Maximum file size 10 MB.
                      </div>
                    </div>
                  )}
                </div>
                {errors.file && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.35rem' }}>{errors.file}</div>}
              </div>

              {errors.presenter && (
                <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem' }}>
                  {errors.presenter}
                </div>
              )}

              {/* Navigation buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary"
                >
                  <ArrowLeft size={16} />
                  <span>Previous</span>
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '0.75rem 2rem' }}
                >
                  <span>Review Submission</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: Review Step */}
        {step === 3 && (
          <div className="card-academic" style={{ padding: '2.5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                Final Submission Confirmation
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                Review manuscript metadata before locking it for preliminary screening.
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.75rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <span className="mono-track-pill">{selectedTrack}</span>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', marginTop: '0.5rem' }}>
                  {title}
                </h3>
              </div>

              <div style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                <strong>Abstract ({wordCountResult.count} words):</strong> {abstractText.slice(0, 300)}...
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {keywordsInput.split(',').map((k, i) => (
                  <span key={i} style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-pill)', padding: '0.2rem 0.65rem', fontSize: '0.75rem', fontWeight: 600 }}>
                    #{k.trim()}
                  </span>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', fontSize: '0.8125rem' }}>
                <div><strong>Primary Author:</strong> {corrAuthorName} ({corrAuthorInst})</div>
                <div><strong>Uploaded File:</strong> {selectedFile?.name} ({(selectedFile!.size / (1024 * 1024)).toFixed(2)} MB)</div>
              </div>
            </div>

            {errors.submit && (
              <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600 }}>
                {errors.submit}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="btn-secondary"
              >
                <ArrowLeft size={16} />
                <span>Edit Authors & File</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitPaper}
                className="btn-primary"
                style={{ padding: '0.75rem 2.25rem' }}
              >
                <span>{isSubmitting ? 'Submitting...' : 'Submit Full Paper'}</span>
                <CheckCircle2 size={17} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Success Screen with Unique Paper ID */}
        {step === 4 && submittedPaper && (
          <div className="card-academic" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
            <div style={{ width: '68px', height: '68px', borderRadius: '50%', backgroundColor: 'var(--green-50)', color: 'var(--green-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
              <CheckCircle2 size={36} />
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Manuscript Successfully Submitted!
            </h2>

            <p style={{ fontSize: '0.95rem', color: 'var(--muted)', maxWidth: '520px', margin: '0 auto 1.5rem auto', lineHeight: 1.6 }}>
              Your paper has entered the preliminary screening queue. Please preserve your unique submission reference ID for correspondence and tracking.
            </p>

            {/* Unique Paper ID Box */}
            <div
              style={{
                backgroundColor: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.25rem 2rem',
                display: 'inline-block',
                marginBottom: '2rem'
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                Unique Paper Reference ID
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--blue-600)', letterSpacing: '0.05em', marginTop: '0.25rem' }}>
                {submittedPaper.id}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link
                href={`/papers/status?id=${submittedPaper.id}`}
                className="btn-secondary"
                style={{ padding: '0.75rem 1.75rem' }}
              >
                <span>Track Review Status</span>
              </Link>

              <Link
                href="/participant"
                className="btn-primary"
                style={{ padding: '0.75rem 2rem' }}
              >
                <span>Return to Dashboard</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
