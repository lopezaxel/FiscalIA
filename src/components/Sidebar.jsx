import { motion } from 'framer-motion';
import {
    LayoutDashboard, Upload, Users, History, Settings2, BrainCircuit, ChevronRight
} from 'lucide-react';
import ClientSelector from './ClientSelector';

const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'carga', label: 'Carga de Facturas', icon: Upload },
    { id: 'clientes', label: 'Mis Clientes', icon: Users },
    { id: 'historial', label: 'Historial', icon: History },
    { id: 'config', label: 'Configuración ARCA', icon: Settings2 },
];

export default function Sidebar({ activeView, onNavigate, clients, activeClientId, onClientChange, onAddClient, apiKeyConfigured }) {
    return (
        <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex-shrink-0 flex flex-col h-screen"
            style={{
                width: '256px',
                backgroundColor: 'rgba(8, 14, 30, 0.75)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderRight: '1px solid rgba(30,45,80,0.55)',
                zIndex: 10,
            }}
        >
            {/* Logo */}
            <div className="px-5 py-5" style={{ borderBottom: '1px solid rgba(30,45,80,0.4)' }}>
                <div className="flex items-center gap-3">
                    <div
                        className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0"
                        style={{
                            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                            boxShadow: '0 0 18px rgba(59,130,246,0.3)',
                        }}
                    >
                        <BrainCircuit className="w-5 h-5 text-white" />
                    </div>
                    <div className="leading-tight">
                        <p className="font-bold text-sm tracking-tight" style={{ color: '#e2e8f0' }}>
                            Fiscal<span style={{
                                background: 'linear-gradient(135deg, #60a5fa, #a78bfa)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>IA</span>
                        </p>
                        <p className="text-xs font-semibold" style={{ color: '#3b82f6', letterSpacing: '0.12em' }}>
                            SISTEMA NIKI
                        </p>
                    </div>
                </div>
            </div>

            {/* Client Selector */}
            <div className="pt-4 pb-2" style={{ borderBottom: '1px solid rgba(30,45,80,0.4)' }}>
                <p className="px-5 mb-2 text-xs font-semibold uppercase tracking-widest" style={{ color: '#334155' }}>
                    Cliente activo
                </p>
                <ClientSelector
                    clients={clients}
                    activeClientId={activeClientId}
                    onClientChange={onClientChange}
                    onAddClient={onAddClient}
                />
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                <p className="px-2 mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: '#334155' }}>
                    Navegación
                </p>
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                    const isActive = activeView === id;
                    return (
                        <button
                            key={id}
                            onClick={() => onNavigate(id)}
                            className="relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left group"
                            style={{
                                backgroundColor: isActive ? 'rgba(59,130,246,0.12)' : 'transparent',
                                color: isActive ? '#93c5fd' : '#64748b',
                            }}
                            onMouseEnter={e => {
                                if (!isActive) {
                                    e.currentTarget.style.backgroundColor = 'rgba(30,45,80,0.4)';
                                    e.currentTarget.style.color = '#94a3b8';
                                }
                            }}
                            onMouseLeave={e => {
                                if (!isActive) {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                    e.currentTarget.style.color = '#64748b';
                                }
                            }}
                        >
                            {/* Active indicator bar */}
                            {isActive && (
                                <motion.div
                                    layoutId="active-nav-pill"
                                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                                    style={{ background: 'linear-gradient(180deg, #3b82f6, #7c3aed)' }}
                                />
                            )}

                            {/* Icon container */}
                            <div
                                className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg transition-all"
                                style={{
                                    backgroundColor: isActive ? 'rgba(59,130,246,0.2)' : 'rgba(30,45,80,0.3)',
                                }}
                            >
                                <Icon className="w-3.5 h-3.5" />
                            </div>

                            <span className="flex-1 text-sm font-medium">{label}</span>

                            {isActive && (
                                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* Footer: API Key status */}
            <div className="px-4 py-4" style={{ borderTop: '1px solid rgba(30,45,80,0.4)' }}>
                <button
                    onClick={() => onNavigate('config')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all"
                    style={{
                        backgroundColor: apiKeyConfigured ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)',
                        border: apiKeyConfigured ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(245,158,11,0.2)',
                    }}
                >
                    <motion.div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: apiKeyConfigured ? '#10b981' : '#f59e0b' }}
                        animate={!apiKeyConfigured ? { opacity: [1, 0.3, 1] } : {}}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                    <span className="text-xs font-medium flex-1 text-left" style={{ color: apiKeyConfigured ? '#6ee7b7' : '#fcd34d' }}>
                        {apiKeyConfigured ? 'Gemini API activa' : 'Configurar Gemini API'}
                    </span>
                </button>

                <p className="text-center mt-3 text-xs" style={{ color: '#1e3a5f' }}>
                    Sistema NIKI · FiscalIA
                </p>
            </div>
        </motion.aside>
    );
}
