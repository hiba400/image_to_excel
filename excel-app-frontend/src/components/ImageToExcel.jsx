import React, { useState } from 'react';
import FileUploader from './FileUploader';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import { validateImageFile } from '../utils/fileUtils';
import { Download, FileSpreadsheet, CheckCircle, ArrowRight, Image } from 'lucide-react';

const Card = ({ children, style = {} }) => (
  <div style={{
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: '20px', padding: '32px',
    ...style,
  }}>
    {children}
  </div>
);

const ImageToExcel = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [conversionData, setConversionData] = useState(null);

  const handleImageSelect = (files) => {
    const file = files[0];
    try {
      validateImageFile(file);
      setSelectedImage(file);
      setError(null);
      setConversionData(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setConversionData(null);
    setError(null);
  };

  const handleConvert = async () => {
    if (!selectedImage) return;
    setIsLoading(true);
    setError(null);
    try {
      const authToken = localStorage.getItem('auth_token');
      if (!authToken) throw new Error('Token d\'authentification introuvable. Veuillez vous reconnecter.');

      const formData = new FormData();
      formData.append('image', selectedImage);

      const uploadResponse = await fetch('http://localhost:8000/api/conversions/', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` },
        body: formData,
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.message || 'Échec du démarrage de la conversion');
      }

      const uploadResult = await uploadResponse.json();
      const conversionId = uploadResult.id || uploadResult.data?.id;
      if (!conversionId) throw new Error('ID de conversion non reçu du serveur');

      await pollForConversionCompletion(conversionId, authToken);
    } catch (err) {
      setError(err.message || 'Échec de la conversion image vers Excel');
    } finally {
      setIsLoading(false);
    }
  };

  const pollForConversionCompletion = async (conversionId, authToken) => {
    const maxAttempts = 30;
    const pollInterval = 2000;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await fetch(`http://localhost:8000/api/conversions/${conversionId}`, {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json' },
        });
        if (!response.ok) throw new Error('Échec de la vérification du statut');
        const result = await response.json();
        if (result.success && result.data?.status === 'completed') { setConversionData(result.data); return; }
        else if (result.data?.status === 'failed') throw new Error('La conversion a échoué sur le serveur');
        await new Promise(resolve => setTimeout(resolve, pollInterval));
      } catch (err) { throw new Error(`Erreur de polling: ${err.message}`); }
    }
    throw new Error('Délai de conversion dépassé - veuillez réessayer');
  };

  const handleDownload = async () => {
    if (!conversionData) return;
    try {
      const authToken = localStorage.getItem('auth_token');
      if (!authToken) throw new Error('Token introuvable.');
      const response = await fetch(`http://localhost:8000/api/debug/download-excel/${conversionData.id}`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${authToken}`, 'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      });
      if (!response.ok) throw new Error(`Téléchargement échoué: ${response.status}`);
      const blob = await response.blob();
      if (blob.size === 0) throw new Error('Fichier téléchargé vide');
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = conversionData.download_filename || `converted_${Date.now()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Échec du téléchargement');
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Hero */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.3)',
            borderRadius: '20px', padding: '4px 12px',
          }}>
            <Image size={12} color="var(--accent)" />
            <ArrowRight size={10} color="var(--accent)" />
            <FileSpreadsheet size={12} color="var(--accent)" />
            <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: '600', letterSpacing: '0.5px' }}>
              CONVERSION
            </span>
          </div>
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: '800', fontSize: '32px', color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
          Image vers Excel
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', margin: 0 }}>
          Transformez vos tableaux en image en fichiers Excel structurés en quelques secondes.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: conversionData ? '1fr 1fr' : '1fr', gap: '20px', transition: 'all 0.3s' }}>
        {/* Upload Card */}
        <Card>
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)', marginBottom: '4px' }}>
              Fichier source
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Formats acceptés: JPG, PNG, JPEG
            </div>
          </div>

          <FileUploader
            onFileSelect={handleImageSelect}
            acceptedFileTypes={{ 'image/*': ['.jpeg', '.jpg', '.png'] }}
            title="Déposer une image ici"
            description="ou cliquer pour parcourir vos fichiers"
            selectedFiles={selectedImage ? [selectedImage] : []}
            onRemoveFile={handleRemoveImage}
          />

          {error && <div style={{ marginTop: '16px' }}><ErrorMessage error={error} onRetry={() => setError(null)} /></div>}

          {selectedImage && !isLoading && !conversionData && (
            <button
              onClick={handleConvert}
              style={{
                width: '100%', marginTop: '20px',
                background: 'var(--accent)', color: '#fff',
                border: 'none', borderRadius: '12px',
                padding: '14px', fontSize: '14px', fontWeight: '700',
                cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                boxShadow: '0 8px 24px var(--accent-glow)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 12px 32px var(--accent-glow)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px var(--accent-glow)'; }}
            >
              <ArrowRight size={16} />
              Lancer la conversion
            </button>
          )}

          {isLoading && <LoadingSpinner message="Conversion en cours..." />}
        </Card>

        {/* Result Card */}
        {conversionData && (
          <Card style={{ borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.04)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '16px' }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: 'var(--success-glow)', border: '2px solid var(--success)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <CheckCircle size={28} color="var(--success)" />
              </div>

              <div>
                <div style={{ fontWeight: '800', fontSize: '20px', color: 'var(--text-primary)', marginBottom: '6px', fontFamily: 'Syne, sans-serif' }}>
                  Conversion réussie !
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                  Votre fichier Excel est prêt au téléchargement
                </p>
              </div>

              <div style={{
                width: '100%', background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: '12px', padding: '14px', textAlign: 'left',
              }}>
                {[
                  ['Fichier original', conversionData.original_filename],
                  ['Taille', conversionData.file_size_formatted],
                  ['Créé le', new Date(conversionData.created_at).toLocaleString('fr-FR')],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12.5px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: '500', maxWidth: '55%', textAlign: 'right', wordBreak: 'break-all' }}>{v}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleDownload}
                style={{
                  width: '100%', background: 'var(--success)', color: '#fff',
                  border: 'none', borderRadius: '12px', padding: '14px',
                  fontSize: '14px', fontWeight: '700', cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  boxShadow: '0 8px 24px var(--success-glow)',
                }}
              >
                <Download size={16} />
                Télécharger le fichier Excel
              </button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ImageToExcel;
