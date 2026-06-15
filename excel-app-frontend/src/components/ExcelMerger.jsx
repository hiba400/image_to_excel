import React, { useState } from 'react';
import FileUploader from './FileUploader';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import { excelService } from '../services/excelService';
import { validateExcelFile, downloadFile } from '../utils/fileUtils';
import { Download, FileSpreadsheet, GitMerge, CheckCircle } from 'lucide-react';

const Card = ({ children, style = {} }) => (
  <div style={{
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '20px', padding: '32px',
    ...style,
  }}>
    {children}
  </div>
);

const ExcelMerger = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleFilesSelect = (files) => {
    try {
      const validFiles = files.filter(file => { validateExcelFile(file); return true; });
      setSelectedFiles(prev => [...prev, ...validFiles].slice(0, 2));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setResult(null);
    setError(null);
  };

  const handleMerge = async () => {
    if (selectedFiles.length !== 2) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await excelService.mergeExcelFiles(selectedFiles[0], selectedFiles[1]);
      setResult(response);
    } catch (err) {
      setError(err.response?.data?.message || 'Échec de la fusion des fichiers Excel');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!result?.file_id) return;
    try {
      const blob = await excelService.downloadExcel(result.file_id);
      downloadFile(blob, `merged_${Date.now()}.xlsx`);
    } catch (err) {
      setError('Échec du téléchargement du fichier Excel fusionné');
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Hero */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)',
            borderRadius: '20px', padding: '4px 12px',
          }}>
            <GitMerge size={12} color="#8B5CF6" />
            <span style={{ fontSize: '11px', color: '#8B5CF6', fontWeight: '600', letterSpacing: '0.5px' }}>
              FUSION
            </span>
          </div>
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: '800', fontSize: '32px', color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
          Fusionner des fichiers Excel
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', margin: 0 }}>
          Combinez deux fichiers Excel en un seul document structuré.
        </p>
      </div>

      {/* Progress indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
        {[
          { n: 1, label: 'Premier fichier', done: selectedFiles.length >= 1 },
          { n: 2, label: 'Deuxième fichier', done: selectedFiles.length >= 2 },
          { n: 3, label: 'Résultat', done: !!result },
        ].map((step, i) => (
          <React.Fragment key={step.n}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: step.done ? '#8B5CF6' : 'var(--surface-2)',
                border: `1px solid ${step.done ? '#8B5CF6' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '11px', fontWeight: '700', color: step.done ? '#fff' : 'var(--text-muted)',
                transition: 'all 0.3s',
              }}>
                {step.done ? <CheckCircle size={14} /> : step.n}
              </div>
              <span style={{ fontSize: '12.5px', color: step.done ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: step.done ? '600' : '400' }}>
                {step.label}
              </span>
            </div>
            {i < 2 && <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />}
          </React.Fragment>
        ))}
      </div>

      <Card>
        <FileUploader
          onFileSelect={handleFilesSelect}
          acceptedFileTypes={{
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
            'application/vnd.ms-excel': ['.xls']
          }}
          maxFiles={2}
          title="Déposer vos fichiers Excel"
          description={`Sélectionnez 2 fichiers Excel à fusionner (${selectedFiles.length}/2)`}
          selectedFiles={selectedFiles}
          onRemoveFile={handleRemoveFile}
        />

        {error && <div style={{ marginTop: '16px' }}><ErrorMessage error={error} onRetry={() => setError(null)} /></div>}

        {selectedFiles.length === 2 && !isLoading && !result && (
          <button
            onClick={handleMerge}
            style={{
              width: '100%', marginTop: '20px',
              background: '#8B5CF6', color: '#fff',
              border: 'none', borderRadius: '12px', padding: '14px',
              fontSize: '14px', fontWeight: '700', cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              boxShadow: '0 8px 24px rgba(139,92,246,0.25)',
            }}
          >
            <GitMerge size={16} />
            Fusionner les fichiers
          </button>
        )}

        {isLoading && <LoadingSpinner message="Fusion en cours..." />}

        {result && (
          <div style={{
            marginTop: '20px',
            background: 'var(--success-glow)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '14px', padding: '20px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '50%',
                background: 'rgba(16,185,129,0.2)', border: '2px solid var(--success)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <FileSpreadsheet size={20} color="var(--success)" />
              </div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)' }}>
                  Fusion réussie !
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Votre fichier fusionné est prêt
                </div>
              </div>
            </div>
            <button
              onClick={handleDownload}
              style={{
                background: 'var(--success)', color: '#fff', border: 'none',
                borderRadius: '10px', padding: '10px 18px', cursor: 'pointer',
                fontFamily: 'Inter, sans-serif', fontWeight: '700', fontSize: '13px',
                display: 'flex', alignItems: 'center', gap: '6px',
              }}
            >
              <Download size={14} />
              Télécharger
            </button>
          </div>
        )}

        {selectedFiles.length < 2 && !isLoading && (
          <div style={{
            marginTop: '16px', textAlign: 'center', padding: '12px',
            background: 'var(--surface-2)', borderRadius: '10px',
          }}>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>
              {selectedFiles.length === 0 ? 'Sélectionnez 2 fichiers Excel pour commencer' : 'Ajoutez un deuxième fichier Excel'}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ExcelMerger;
