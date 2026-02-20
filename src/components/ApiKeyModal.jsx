import { motion, AnimatePresence } from 'framer-motion';
import { X, Key, Eye, EyeOff, ExternalLink, ShieldCheck, Cpu } from 'lucide-react';
import { useState } from 'react';
import { GEMINI_MODELS } from '../services/geminiService';

export default function ApiKeyModal({ isOpen, onClose, apiKey, onSave, modelId, onModelChange }) {
    const [inputValue, setInputValue] = useState(apiKey || '');
    const [showKey, setShowKey] = useState(false);

    const handleSave = () => {
        onSave(inputValue.trim());
        onClose();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSave();
        if (e.key === 'Escape') onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50"
                        style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md mx-4 rounded-2xl p-6"
                        style={{
                            backgroundColor: '#0d1526',
                            border: '1px solid rgba(30,45,80,0.9)',
                            boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 40px rgba(59,130,246,0.08)',
                        }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl" style={{ backgroundColor: 'rgba(59,130,246,0.15)' }}>
                                    <Key className="w-5 h-5" style={{ color: '#3b82f6' }} />
                                </div>
                                <div>
                                    <h2 className="font-semibold text-base" style={{ color: '#e2e8f0' }}>
                                        Configurar API Key
                                    </h2>
                                    <p className="text-xs" style={{ color: '#64748b' }}>Google Gemini API</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1.5 rounded-lg transition-colors"
                                style={{ color: '#64748b' }}
                                onMouseEnter={e => e.currentTarget.style.color = '#e2e8f0'}
                                onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Input */}
                        <div className="space-y-2 mb-5">
                            <label className="text-sm font-medium" style={{ color: '#94a3b8' }}>
                                Tu API Key de Google AI Studio
                            </label>
                            <div className="relative">
                                <input
                                    type={showKey ? 'text' : 'password'}
                                    value={inputValue}
                                    onChange={e => setInputValue(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="AIza..."
                                    autoFocus
                                    className="w-full pr-10 px-4 py-3 rounded-xl text-sm font-mono outline-none transition-all"
                                    style={{
                                        backgroundColor: 'rgba(8,12,20,0.8)',
                                        border: '1px solid rgba(30,45,80,0.8)',
                                        color: '#e2e8f0',
                                    }}
                                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.8)'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowKey(!showKey)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                    style={{ color: '#64748b' }}
                                >
                                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {/* Security note */}
                        <div
                            className="flex items-start gap-2.5 p-3 rounded-xl mb-5"
                            style={{ backgroundColor: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
                        >
                            <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#10b981' }} />
                            <p className="text-xs" style={{ color: '#6ee7b7' }}>
                                Tu API Key se guarda solo en el almacenamiento local del navegador. Nunca es enviada a servidores externos.
                            </p>
                        </div>

                        {/* Model selector */}
                        <div className="space-y-2 mb-5">
                            <label className="flex items-center gap-1.5 text-sm font-medium" style={{ color: '#94a3b8' }}>
                                <Cpu className="w-3.5 h-3.5" />
                                Modelo de IA
                            </label>
                            <select
                                value={modelId}
                                onChange={e => onModelChange(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all appearance-none cursor-pointer"
                                style={{
                                    backgroundColor: 'rgba(8,12,20,0.8)',
                                    border: '1px solid rgba(30,45,80,0.8)',
                                    color: '#e2e8f0',
                                }}
                                onFocus={e => e.target.style.borderColor = '#3b82f6'}
                                onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.8)'}
                            >
                                {GEMINI_MODELS.map(m => (
                                    <option key={m.id} value={m.id} style={{ backgroundColor: '#0d1526' }}>
                                        {m.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Get key link */}
                        <a
                            href="https://aistudio.google.com/app/apikey"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs mb-6 w-fit"
                            style={{ color: '#3b82f6' }}
                        >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Obtener API Key gratis en Google AI Studio
                        </a>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={onClose}
                                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
                                style={{
                                    backgroundColor: 'rgba(30,45,80,0.5)',
                                    color: '#94a3b8',
                                    border: '1px solid rgba(30,45,80,0.8)',
                                }}
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={!inputValue.trim()}
                                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
                                style={{
                                    background: inputValue.trim()
                                        ? 'linear-gradient(135deg, #2563eb, #7c3aed)'
                                        : 'rgba(30,45,80,0.4)',
                                    color: inputValue.trim() ? '#ffffff' : '#475569',
                                    boxShadow: inputValue.trim() ? '0 0 20px rgba(59,130,246,0.3)' : 'none',
                                    cursor: inputValue.trim() ? 'pointer' : 'not-allowed',
                                }}
                            >
                                Guardar
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
