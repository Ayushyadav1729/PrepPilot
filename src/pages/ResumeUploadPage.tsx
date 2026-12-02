import React, { useRef, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useAppState } from '../context/AppStateContext';
import { SAMPLE_RESUME_TEXT } from '../data/seedData';
import type { ResumeReport } from '../types';

export function ResumeUploadPage() {
  const { navigate, setResumeReport, resumeReport } = useAppState();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState<string>("");
  const [fileSizeLabel, setFileSizeLabel] = useState<string>("");
  const [hasFile, setHasFile] = useState<boolean>(false);
  const [pdfBase64, setPdfBase64] = useState<string | undefined>(undefined);
  const [resumeText, setResumeText] = useState<string>('');
  const [targetRole, setTargetRole] = useState<string>(
      'Full Stack Software Engineer'
  );  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');


    const handleSelectedFile = (file: File) => {
      setErrorMsg('');

      const isPdf =
          file.type === 'application/pdf' ||
          file.name.toLowerCase().endsWith('.pdf');

      const isTxt =
          file.type === 'text/plain' ||
          file.name.toLowerCase().endsWith('.txt');

      if (!isPdf && !isTxt) {
        setErrorMsg('Please upload a PDF or TXT resume.');
        return;
      }

      if (file.size === 0) {
        setErrorMsg('Selected file is empty.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('File size must be less than 5 MB.');
        return;
      }

      // Clear previous file data
      setHasFile(false);
      setPdfBase64(undefined);
      setResumeText('');

      const reader = new FileReader();

      reader.onload = () => {
        const result =
            typeof reader.result === 'string'
                ? reader.result
                : '';

        if (!result) {
          setErrorMsg('Could not read the selected file.');
          return;
        }

        if (isPdf) {
          const base64 = result.split(',')[1];

          if (!base64) {
            setErrorMsg('Could not process this PDF.');
            return;
          }

          setPdfBase64(base64);
          setResumeText('');
        } else {
          setResumeText(result);
          setPdfBase64(undefined);
        }

        setFileName(file.name);
        setFileSizeLabel(
            `${(file.size / 1024).toFixed(1)} KB`
        );

        setHasFile(true);
      };

      reader.onerror = () => {
        setHasFile(false);
        setErrorMsg('File reading failed. Please try again.');
      };

      reader.onabort = () => {
        setHasFile(false);
        setErrorMsg('File reading was cancelled.');
      };

      if (isPdf) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    };


  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleSelectedFile(file);
  };

  const handleRemoveFile = () => {
    setHasFile(false);
    setPdfBase64(undefined);
    setResumeText('');
    setFileName('');
    setFileSizeLabel('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!hasFile) {
      setErrorMsg('Please select or drop a resume file to analyze.');
      return;
    }

    if (!pdfBase64 && !resumeText.trim()) {
      setErrorMsg('Resume file is still loading or could not be read.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName,
          targetRole,
          pdfBase64,
          resumeText: pdfBase64 ? undefined : resumeText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze resume.');
      }

      const now = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });

      const report: ResumeReport = {
        fileName,
        fileSizeLabel,
        targetRole,
        analyzedAt: now,
        atsScore: data.atsScore,
        summary: data.summary,
        keywordMatchPct: data.keywordMatchPct,
        keywordsMatchedCount: data.keywordsMatchedCount,
        keywordsTotalCount: data.keywordsTotalCount,
        impactMetricsPct: data.impactMetricsPct,
        formattingPct: data.formattingPct,
        actionVerbsPct: data.actionVerbsPct,
        weakBulletsCount: data.weakBulletsCount,
        matchedKeywords: data.matchedKeywords ?? [],
        missingKeywords: data.missingKeywords ?? [],
        suggestions: data.suggestions ?? [],
        formattingAudit: data.formattingAudit ?? [],
      };

      setResumeReport(report);
      navigate('resume-report');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <WorkspaceShell activeNav="resume-upload" breadcrumbs={[{ label: 'Resume Analyzer' }]}>
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
        <div>
          <div className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-sm mb-gutter-xs">
            <span className="material-symbols-outlined text-body-sm" aria-hidden="true">auto_awesome</span>
            <span>ATS &amp; Engineering Audit</span>
          </div>
          <h1 className="font-headline text-headline-lg text-on-surface">Upload Your Resume</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Benchmark your resume against role-specific ATS keywords, formatting rules, and engineering impact metrics.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-error-container border border-error rounded-md p-gutter-md flex items-center gap-gutter-sm text-on-error-container font-body text-body-sm">
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-md p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md transition-colors ${
              dragging ? 'border-primary bg-surface-elevated' : 'border-outline bg-surface-secondary'
            }`}
          >
            <div className="w-12 h-12 rounded-md bg-surface-elevated border border-outline flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">upload_file</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-headline text-title-md text-on-surface">Drag and drop your PDF resume here</p>
              <p className="font-body text-body-sm text-on-surface-muted">PDF format only · Maximum file size 5 MB</p>
            </div>
            <label className="cursor-pointer px-gutter-md py-gutter-sm rounded bg-surface-elevated border border-outline font-label text-label-md text-on-surface hover:bg-surface-card transition-colors duration-state-change">
              <span>Browse Files</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleSelectedFile(file);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>
          </div>

          {/* Selected File Preview */}
          {hasFile ? (
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="material-symbols-outlined text-success text-title-md shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-mono-sm text-on-surface truncate">{fileName}</p>
                  <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                    {fileSizeLabel} · Ready for analysis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                aria-label="Remove file"
                className="text-on-surface-muted hover:text-error p-1 rounded"
              >
                <span className="material-symbols-outlined text-title-md">delete</span>
              </button>
            </div>
          ) : (
            <div className="bg-surface-secondary border border-outline rounded p-gutter-md flex items-center justify-between gap-gutter-md">
              <span className="font-body text-body-sm text-on-surface-muted">
                No file selected. Drop a PDF above or load the sample student resume.
              </span>
              <button
                type="button"
                onClick={() => {
                  setFileName('Alex_Chen_SWE_2026.pdf');
                  setFileSizeLabel('384 KB');
                  setHasFile(true);
                  setPdfBase64(undefined);
                  setResumeText(SAMPLE_RESUME_TEXT);
                }}
                className="font-label text-label-md text-secondary hover:underline shrink-0"
              >
                Use Sample Resume
              </button>
            </div>
          )}

          {/* Target Job Role Selection */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Target Job Role</span>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded bg-surface-secondary border border-outline px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option>Full Stack Software Engineer</option>
              <option>Backend Software Engineer</option>
              <option>Frontend Engineer (React / TypeScript)</option>
              <option>Machine Learning Engineer</option>
              <option>Cloud / DevOps Engineer</option>
            </select>
          </label>

          <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-gutter-sm flex-wrap">
            <button
              type="button"
              onClick={() => navigate('resume-report')}
              className="font-label text-label-md text-secondary hover:underline"
            >
              View Latest Saved Audit ({resumeReport.atsScore}/100)
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleAnalyze()}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {loading ? 'hourglass_top' : 'analytics'}
              </span>
              <span>{loading ? 'Analyzing Resume...' : 'Analyze Resume'}</span>
            </button>
          </div>
        </div>
      </main>
    </WorkspaceShell>
  );
}
