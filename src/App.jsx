import { useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import DashboardView from './views/DashboardView';
import CargaView from './views/CargaView';
import ClientesView from './views/ClientesView';
import HistorialView from './views/HistorialView';
import ConfigView from './views/ConfigView';
import { GEMINI_MODELS } from './services/geminiService';

// ─── localStorage hook ───────────────────────────────────────────────────────
function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return defaultValue;
      return JSON.parse(stored);
    } catch {
      return defaultValue;
    }
  });

  const set = useCallback((v) => {
    const toStore = typeof v === 'function' ? v(value) : v;
    setValue(toStore);
    try {
      localStorage.setItem(key, JSON.stringify(toStore));
    } catch {/* storage full */ }
  }, [key, value]);

  return [value, set];
}

// ─── Initial demo clients ────────────────────────────────────────────────────
const INITIAL_CLIENTS = [
  { id: 0, name: 'Mi Empresa SA', cuit: '30-71234567-8' },
];

let nextClientId = 1;

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [apiKey, setApiKey] = useLocalStorage('fiscalia_gemini_api_key', '');
  const [storedModelId, setModelId] = useLocalStorage('fiscalia_model_id', GEMINI_MODELS[0].id);
  const [clients, setClients] = useLocalStorage('fiscalia_clients', INITIAL_CLIENTS);
  const [activeClientId, setActiveClientId] = useLocalStorage('fiscalia_active_client', 0);
  const [historial, setHistorial] = useLocalStorage('fiscalia_historial', []);
  const [activeView, setActiveView] = useState('carga');

  // Safety check: Ensure the stored modelId exists in our current list
  const modelId = GEMINI_MODELS.some(m => m.id === storedModelId)
    ? storedModelId
    : GEMINI_MODELS[0].id;

  const activeClient = clients.find(c => c.id === activeClientId) || clients[0] || null;

  // ── Clients management ──
  const handleAddClient = useCallback((clientData) => {
    setClients(prev => {
      const id = nextClientId++;
      const updated = [...prev, { ...clientData, id }];
      setActiveClientId(id);
      return updated;
    });
  }, [setClients, setActiveClientId]);

  const handleRemoveClient = useCallback((id) => {
    setClients(prev => {
      const updated = prev.filter(c => c.id !== id);
      if (activeClientId === id && updated.length > 0) {
        setActiveClientId(updated[0].id);
      }
      return updated;
    });
  }, [setClients, activeClientId, setActiveClientId]);

  // ── Historial management ──
  const handleSaveToHistorial = useCallback((record) => {
    setHistorial(prev => {
      // avoid duplicates by id
      if (prev.some(h => h.id === record.id)) return prev;
      return [...prev, record];
    });
  }, [setHistorial]);

  const handleClearHistorial = useCallback(() => {
    setHistorial([]);
  }, [setHistorial]);

  // ── Render active view ──
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardView
            historial={historial}
            onNavigate={setActiveView}
            activeClient={activeClient}
          />
        );

      case 'carga':
        return (
          <CargaView
            apiKey={apiKey}
            modelId={modelId}
            activeClient={activeClient}
            onSaveToHistorial={handleSaveToHistorial}
          />
        );

      case 'clientes':
        return (
          <ClientesView
            clients={clients}
            historial={historial}
            onAddClient={handleAddClient}
            onRemoveClient={handleRemoveClient}
          />
        );

      case 'historial':
        return (
          <HistorialView
            historial={historial}
            clients={clients}
            onClearHistorial={handleClearHistorial}
          />
        );

      case 'config':
        return (
          <ConfigView
            apiKey={apiKey}
            onSaveApiKey={setApiKey}
            modelId={modelId}
            onModelChange={setModelId}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Layout
      activeView={activeView}
      onNavigate={setActiveView}
      clients={clients}
      activeClientId={activeClientId}
      onClientChange={setActiveClientId}
      onAddClient={handleAddClient}
      apiKeyConfigured={!!apiKey}
    >
      {renderView()}
    </Layout>
  );
}
