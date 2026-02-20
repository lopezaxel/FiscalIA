import { motion } from 'framer-motion';
import { Sparkles, Settings, Key, BrainCircuit, BarChart3, FileStack } from 'lucide-react';
import { useState } from 'react';

export default function Header({ onOpenSettings, apiKeyConfigured }) {
    return (
        <header
            className="w-full flex items-center justify-between px-6 py-4"
            style={{
                backgroundColor: 'rgba(8,12,20,0.85)',
                borderBottom: '1px solid rgba(30,45,80,0.6)',
                backdropFilter: 'blur(12px)',
                position: 'sticky',
                top: 0,
                zIndex: 50,
            }}
        >
            {/* Logo */}
            <div className="flex items-center gap-3">
                <motion.div
                    className="relative flex items-center justify-center w-9 h-9 rounded-xl"
                    style={{
                        background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                        boxShadow: '0 0 20px rgba(59,130,246,0.3)',
                    }}
                    whileHover={{ scale: 1.05 }}
                >
                    <BrainCircuit className="w-5 h-5 text-white" />
                </motion.div>

                <div className="leading-tight">
                    <h1 className="font-bold text-base tracking-tight" style={{ color: '#e2e8f0' }}>
                        Fiscal<span className="gradient-text">IA</span>
                    </h1>
                    <p className="text-xs font-medium" style={{ color: '#3b82f6', letterSpacing: '0.1em' }}>
                        SISTEMA NIKI
                    </p>
                </div>
            </div>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-1">
                {[
                    { icon: BarChart3, label: 'Dashboard' },
                    { icon: FileStack, label: 'Historial' },
                ].map(({ icon: Icon, label }) => (
                    <button
                        key={label}
                        className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors"
                        style={{ color: '#64748b' }}
                        onMouseEnter={e => {
                            e.currentTarget.style.color = '#e2e8f0';
                            e.currentTarget.style.backgroundColor = 'rgba(30,45,80,0.5)';
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.color = '#64748b';
                            e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                    >
                        <Icon className="w-4 h-4" />
                        {label}
                    </button>
                ))}
            </nav>

            {/* API Key button */}
            <button
                onClick={onOpenSettings}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all border"
                style={{
                    color: apiKeyConfigured ? '#10b981' : '#f59e0b',
                    backgroundColor: apiKeyConfigured ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                    borderColor: apiKeyConfigured ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)',
                }}
                title={apiKeyConfigured ? 'API Key configurada' : 'Configurar API Key'}
            >
                <Key className="w-4 h-4" />
                <span className="hidden sm:inline">
                    {apiKeyConfigured ? 'API Activa' : 'Configurar'}
                </span>
                {!apiKeyConfigured && (
                    <motion.span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: '#f59e0b' }}
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                )}
            </button>
        </header>
    );
}
