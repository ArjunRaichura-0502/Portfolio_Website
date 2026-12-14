import { Download, Eye, FileText, Trash2, Upload, X } from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PERSONAL_INFO } from '../data/portfolioData';
import {
  formatFileSize,
  validateResumeFile,
  type UploadedResumeRecord,
} from '../utils/portfolioLogic';
import { ParallaxLayer } from './ParallaxLayer';
import { Reveal } from './Reveal';
import { MetallicButton } from './ui/metallic-button';

const RESUME_STORAGE_KEY = 'arjun_portfolio_resume';

const PROFILE_ROWS = [
  { label: 'Name', value: PERSONAL_INFO.name },
  { label: 'Age', value: String(PERSONAL_INFO.age), tabular: true },
  { label: 'Date of Birth', value: PERSONAL_INFO.dateOfBirth, tabular: true },
  { label: 'College', value: PERSONAL_INFO.college },
  { label: 'Degree', value: PERSONAL_INFO.degree },
  { label: 'Committee', value: PERSONAL_INFO.committeeRole },
];

export function PersonalInfoSection() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [resume, setResume] = useState<UploadedResumeRecord | null>(() => {
    try {
      const raw = localStorage.getItem(RESUME_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UploadedResumeRecord) : null;
    } catch {
      return null;
    }
  });
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validateResumeFile(file.name, file.size);
    if (!validation.isValid) {
      setResumeError(validation.error ?? 'Invalid resume file.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const nextRecord: UploadedResumeRecord = {
        fileName: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type || 'application/pdf',
        uploadedAt: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        dataUrl,
      };
      setResume(nextRecord);
      setResumeError(null);
      try {
        if (file.size <= 2 * 1024 * 1024) {
          localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(nextRecord));
        }
      } catch {
        // Session state retains uploaded file
      }
    };
    reader.onerror = () => {
      setResumeError('Could not read the selected file.');
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleRemoveResume = () => {
    setResume(null);
    setResumeError(null);
    setPreviewOpen(false);
    try {
      localStorage.removeItem(RESUME_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const isPdf =
    resume?.fileName.toLowerCase().endsWith('.pdf') ||
    resume?.mimeType === 'application/pdf';

  return (
    <section
      id="personal-info"
      className="relative overflow-x-clip py-12 sm:py-14 metallic-divider bg-white/92 dark:bg-[#050812]/82 bg-arch-dots"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-4">
            <ParallaxLayer speed={0.14} rangePx={16}>
              <Reveal variant="left" reverseVariant="right-top" className="space-y-2.5">
                <p className="kicker-mono text-[#2563EB] dark:text-sky-300">
                  Personal Info
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Profile &amp; Resume
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Core identity, academic registration, and instant resume access.
                </p>
              </Reveal>
            </ParallaxLayer>
          </div>

          <div className="lg:col-span-8">
            <ParallaxLayer speed={-0.1} rangePx={14}>
              <Reveal variant="up" reverseVariant="drop" delayMs={100} className="space-y-6">
            <div className="metallic-frame">
              <div className="metallic-frame-inner overflow-hidden">
              <dl className="divide-y divide-slate-200/80 dark:divide-white/10">
                {PROFILE_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="px-6 py-4 sm:grid sm:grid-cols-12 sm:gap-4 sm:items-baseline"
                  >
                    <dt className="kicker-mono text-slate-500 dark:text-slate-400 sm:col-span-4">
                      {row.label}
                    </dt>
                    <dd
                      className={`mt-1 sm:mt-0 text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 sm:col-span-8 ${
                        row.tabular ? 'font-mono-tabular' : ''
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
              </div>
            </div>

            {/* Resume Upload Control */}
            <div className="metallic-frame">
              <div className="metallic-frame-inner p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Resume
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Upload a PDF, DOC, or DOCX copy (up to 5 MB) for instant viewing.
                  </p>
                </div>

                <div className="shrink-0">
                  <input
                    ref={fileInputRef}
                    id="resume-file-input"
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <MetallicButton
                    size="sm"
                    active
                    onClick={() => fileInputRef.current?.click()}
                    label={resume ? 'Replace Resume' : 'Upload Resume'}
                    icon={<Upload className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                  />
                </div>
              </div>

              {resumeError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {resumeError}
                </p>
              )}

              {resume && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {resume.fileName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                        {formatFileSize(resume.fileSizeBytes)} · Uploaded {resume.uploadedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isPdf && (
                      <MetallicButton
                        size="xs"
                        onClick={() => setPreviewOpen(true)}
                        label="Preview"
                        icon={<Eye className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                      />
                    )}
                    <MetallicButton
                      href={resume.dataUrl}
                      download={resume.fileName}
                      size="xs"
                      label="Download"
                      icon={<Download className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
                    />
                    <MetallicButton
                      size="icon"
                      viewMode="icon"
                      onClick={handleRemoveResume}
                      ariaLabel={`Remove ${resume.fileName}`}
                      icon={<Trash2 className="w-3.5 h-3.5 text-rose-300" />}
                    />
                  </div>
                </div>
              )}
              </div>
            </div>
              </Reveal>
            </ParallaxLayer>
          </div>
        </div>
      </div>

      {previewOpen &&
        resume &&
        isPdf &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-preview-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setPreviewOpen(false)}
          >
            <div
              className="w-full max-w-4xl h-[85vh] metallic-frame"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full h-full metallic-frame-inner flex flex-col overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                  <h3
                    id="resume-preview-title"
                    className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 truncate"
                  >
                    {resume.fileName}
                  </h3>
                  <MetallicButton
                    size="icon"
                    viewMode="icon"
                    onClick={() => setPreviewOpen(false)}
                    ariaLabel="Close resume preview"
                    icon={<X className="w-4 h-4 text-white" />}
                  />
                </div>
                <iframe
                  title={`Preview of ${resume.fileName}`}
                  src={resume.dataUrl}
                  className="w-full flex-1 bg-slate-50 dark:bg-[#090B10]"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
