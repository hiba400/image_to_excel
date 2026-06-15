import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, FileCheck } from 'lucide-react';

const FileUploader = ({
  onFileSelect,
  acceptedFileTypes,
  maxFiles = 1,
  title,
  description,
  selectedFiles = [],
  onRemoveFile
}) => {
  const onDrop = useCallback((acceptedFiles) => {
    onFileSelect(acceptedFiles);
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes,
    maxFiles,
  });

  return (
    <div style={{ width: '100%' }}>
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: '16px',
          padding: '40px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          background: isDragActive ? 'var(--accent-glow)' : 'var(--surface)',
          transition: 'all 0.2s',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <input {...getInputProps()} />

        {/* Subtle grid background */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.03,
          backgroundImage: 'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none',
        }} />

        <div style={{
          width: '56px', height: '56px', borderRadius: '16px',
          background: isDragActive ? 'var(--accent)' : 'var(--surface-2)',
          border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
          transition: 'all 0.2s',
        }}>
          <Upload size={22} color={isDragActive ? '#fff' : 'var(--text-secondary)'} />
        </div>

        <h3 style={{ fontWeight: '600', fontSize: '16px', color: 'var(--text-primary)', marginBottom: '6px' }}>
          {title}
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px', margin: '0 0 20px' }}>
          {description}
        </p>
        <button
          type="button"
          style={{
            background: 'var(--accent)', color: '#fff',
            border: 'none', borderRadius: '10px',
            padding: '10px 22px', fontSize: '13.5px', fontWeight: '600',
            cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            boxShadow: '0 4px 16px var(--accent-glow)',
            transition: 'all 0.2s',
          }}
        >
          Choisir un fichier
        </button>
      </div>

      {selectedFiles.length > 0 && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {selectedFiles.map((file, index) => (
            <div
              key={index}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: '10px', padding: '12px 14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileCheck size={16} color="var(--success)" />
                <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '500' }}>
                  {file.name}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <button
                onClick={() => onRemoveFile(index)}
                style={{
                  background: 'rgba(239,68,68,0.1)', border: 'none',
                  borderRadius: '6px', padding: '4px', cursor: 'pointer', display: 'flex',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
              >
                <X size={14} color="#EF4444" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUploader;
