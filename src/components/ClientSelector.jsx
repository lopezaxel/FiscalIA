import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Plus, Building2, Check, User } from 'lucide-react';

function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function getAvatarColor(id) {
    const colors = [
        ['#3b82f6', '#1d4ed8'],
        ['#8b5cf6', '#6d28d9'],
        ['#10b981', '#059669'],
        ['#f59e0b', '#d97706'],
        ['#ef4444', '#dc2626'],
        ['#06b6d4', '#0891b2'],
    ];
    return colors[id % colors.length];
}

export default function ClientSelector({ clients, activeClientId, onClientChange, onAddClient }) {
    const [isOpen, setIsOpen] = useState(false);
    const [newName, setNewName] = useState('');
    const [newCuit, setNewCuit] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const ref = useRef(null);

    const activeClient = clients.find(c => c.id === activeClientId) || clients[0];

    // Close on outside click
    useEffect(() => {
        function handle(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                setIsOpen(false);
                setShowAddForm(false);
            }
        }
        document.addEventListener('mousedown', handle);
        return () => document.removeEventListener('mousedown', handle);
    }, []);

    const handleAdd = () => {
        if (!newName.trim()) return;
        onAddClient({ name: newName.trim(), cuit: newCuit.trim() });
        setNewName('');
        setNewCuit('');
        setShowAddForm(false);
        setIsOpen(false);
    };

    const [c1, c2] = activeClient ? getAvatarColor(activeClient.id) : ['#3b82f6', '#1d4ed8'];

    return (
        <div ref={ref} className="relative px-3 mb-2">
            {/* Trigger button */}
            <button
                onClick={() => { setIsOpen(!isOpen); setShowAddForm(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all text-left"
                style={{
                    backgroundColor: isOpen ? 'rgba(30,45,80,0.6)' : 'rgba(30,45,80,0.3)',
                    border: '1px solid rgba(30,45,80,0.7)',
                }}
            >
                {/* Avatar */}
                <div
                    className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
                >
                    {activeClient ? getInitials(activeClient.name) : <User className="w-3.5 h-3.5" />}
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate" style={{ color: '#e2e8f0' }}>
                        {activeClient?.name || 'Sin cliente'}
                    </p>
                    <p className="text-xs truncate" style={{ color: '#64748b', fontFamily: 'JetBrains Mono, monospace' }}>
                        {activeClient?.cuit || '—'}
                    </p>
                </div>
                <ChevronDown
                    className="w-3.5 h-3.5 flex-shrink-0 transition-transform"
                    style={{ color: '#475569', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
            </button>

            {/* Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-3 right-3 mt-1 rounded-xl overflow-hidden z-50"
                        style={{
                            backgroundColor: '#0d1526',
                            border: '1px solid rgba(30,45,80,0.9)',
                            boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
                        }}
                    >
                        {/* Client list */}
                        <div className="max-h-48 overflow-y-auto py-1">
                            {clients.map((client) => {
                                const [ac1, ac2] = getAvatarColor(client.id);
                                const isActive = client.id === activeClientId;
                                return (
                                    <button
                                        key={client.id}
                                        onClick={() => { onClientChange(client.id); setIsOpen(false); }}
                                        className="w-full flex items-center gap-2.5 px-3 py-2 transition-colors text-left"
                                        style={{
                                            backgroundColor: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
                                        }}
                                        onMouseEnter={e => !isActive && (e.currentTarget.style.backgroundColor = 'rgba(30,45,80,0.5)')}
                                        onMouseLeave={e => !isActive && (e.currentTarget.style.backgroundColor = 'transparent')}
                                    >
                                        <div
                                            className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold text-white"
                                            style={{ background: `linear-gradient(135deg, ${ac1}, ${ac2})` }}
                                        >
                                            {getInitials(client.name)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium truncate" style={{ color: '#e2e8f0' }}>{client.name}</p>
                                            <p className="text-xs truncate" style={{ color: '#475569', fontFamily: 'JetBrains Mono, monospace' }}>{client.cuit}</p>
                                        </div>
                                        {isActive && <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#3b82f6' }} />}
                                    </button>
                                );
                            })}
                        </div>

                        <div style={{ borderTop: '1px solid rgba(30,45,80,0.6)' }}>
                            {/* Add form */}
                            <AnimatePresence>
                                {showAddForm && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="px-3 py-2.5 space-y-2"
                                    >
                                        <input
                                            autoFocus
                                            type="text"
                                            placeholder="Razón social"
                                            value={newName}
                                            onChange={e => setNewName(e.target.value)}
                                            className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none"
                                            style={{
                                                backgroundColor: 'rgba(8,12,20,0.8)',
                                                border: '1px solid rgba(30,45,80,0.8)',
                                                color: '#e2e8f0',
                                            }}
                                            onFocus={e => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.8)'}
                                        />
                                        <input
                                            type="text"
                                            placeholder="CUIT (ej: 20-12345678-9)"
                                            value={newCuit}
                                            onChange={e => setNewCuit(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleAdd()}
                                            className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none font-mono"
                                            style={{
                                                backgroundColor: 'rgba(8,12,20,0.8)',
                                                border: '1px solid rgba(30,45,80,0.8)',
                                                color: '#e2e8f0',
                                            }}
                                            onFocus={e => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={e => e.target.style.borderColor = 'rgba(30,45,80,0.8)'}
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setShowAddForm(false)}
                                                className="flex-1 py-1 rounded-lg text-xs"
                                                style={{ backgroundColor: 'rgba(30,45,80,0.4)', color: '#64748b' }}
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                onClick={handleAdd}
                                                className="flex-1 py-1 rounded-lg text-xs font-semibold text-white"
                                                style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}
                                            >
                                                Agregar
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {!showAddForm && (
                                <button
                                    onClick={() => setShowAddForm(true)}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors"
                                    style={{ color: '#3b82f6' }}
                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(59,130,246,0.08)'}
                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    Agregar cliente
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
