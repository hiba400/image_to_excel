import React, { useState, useEffect } from 'react';
import { Trash2, Download, FolderOpen, FileSpreadsheet, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:8000';

const MyFichiersExcel = () => {
  const [fichiers, setFichiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const token = localStorage.getItem('auth_token');

  useEffect(() => {
    fetch(`${API_BASE}/api/conversions/`, {
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => { setFichiers(data.conversions); setLoading(false); })
      .catch(err => { console.error('Error:', err); setLoading(false); });
  }, [token]);

  const handleDownload = async (file) => {
    try {
      const authToken = localStorage.getItem('auth_token');
      if (!authToken) throw new Error('Token introuvable.');
      const response = await fetch(`${API_BASE}/api/debug/download-excel/${file.id}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${authToken}`, Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
      });
      if (!response.ok) throw new Error(`Téléchargement échoué: ${response.statusText}`);
      const blob = await response.blob();
      if (blob.size === 0) throw new Error('Fichier vide');
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.original_filename.replace(/\.[^/.]+$/, '') + '.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      alert(err.message);
    }
  };

  const handleDelete = (id) => {
    if (!window.confirm('Supprimer cette conversion ?')) return;
    setDeletingId(id);
    fetch(`${API_BASE}/api/conversions/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        if (res.ok) setFichiers(prev => prev.filter(f => f.id !== id));
        else console.error('Suppression échouée:', res.statusText);
      })
      .catch(err => console.error('Delete error:', err))
      .finally(() => setDeletingId(null));
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Hero */}
      <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: '20px', padding: '4px 12px',
            }}>
              <FolderOpen size={12} color="var(--success)" />
              <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: '600', letterSpacing: '0.5px' }}>
                BIBLIOTHÈQUE
              </span>
            </div>
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: '800', fontSize: '32px', color: 'var(--text-primary)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
            Mes fichiers Excel
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', margin: 0 }}>
            Retrouvez et téléchargez vos conversions précédentes.
          </p>
        </div>
        {!loading && fichiers.length > 0 && (
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: '12px', padding: '12px 20px', textAlign: 'center',
          }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: '800', fontSize: '28px', color: 'var(--accent)' }}>
              {fichiers.length}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              conversions
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <div style={{ position: 'relative', width: '40px', height: '40px' }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid var(--border)' }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid transparent', borderTopColor: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
          </div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : fichiers.length === 0 ? (
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px',
          padding: '64px 32px', textAlign: 'center',
        }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
          }}>
            <FolderOpen size={24} color="var(--text-muted)" />
          </div>
          <div style={{ fontWeight: '700', fontSize: '16px', color: 'var(--text-primary)', marginBottom: '8px' }}>
            Aucune conversion trouvée
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
            Vos conversions Image → Excel apparaîtront ici.
          </p>
        </div>
      ) : (
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', overflow: 'hidden',
        }}>
          {/* Table header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr auto auto',
            padding: '12px 24px', borderBottom: '1px solid var(--border)',
            background: 'var(--surface-2)',
          }}>
            {['Fichier', 'Date', 'Actions'].map(h => (
              <div key={h} style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {h}
              </div>
            ))}
          </div>

          <AnimatePresence>
            {fichiers.map((file, index) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                transition={{ duration: 0.25, delay: index * 0.03 }}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr auto auto',
                  padding: '16px 24px', alignItems: 'center',
                  borderBottom: '1px solid var(--border)',
                  gap: '16px',
                  opacity: deletingId === file.id ? 0.5 : 1,
                  transition: 'opacity 0.2s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px',
                    background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <FileSpreadsheet size={16} color="var(--success)" />
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)' }}>
                      {file.original_filename.replace(/\.[^/.]+$/, '')}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {file.file_size_formatted || '.xlsx'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '12.5px' }}>
                  <Clock size={12} />
                  {new Date(file.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => handleDownload(file)}
                    style={{
                      width: '34px', height: '34px', border: 'none', borderRadius: '8px',
                      background: 'rgba(16,185,129,0.1)', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background 0.15s',
                    }}
                    title="Télécharger"
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(16,185,129,0.1)'}
                  >
                    <Download size={15} color="var(--success)" />
                  </button>
                  <button
                    onClick={() => handleDelete(file.id)}
                    style={{
                      width: '34px', height: '34px', border: 'none', borderRadius: '8px',
                      background: 'rgba(239,68,68,0.1)', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background 0.15s',
                    }}
                    title="Supprimer"
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                  >
                    <Trash2 size={15} color="#EF4444" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default MyFichiersExcel;
