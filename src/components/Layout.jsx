import { motion } from 'framer-motion';
import Sidebar from './Sidebar';

export default function Layout({ activeView, onNavigate, clients, activeClientId, onClientChange, onAddClient, apiKeyConfigured, children }) {
    return (
        <div className="flex h-screen overflow-hidden" style={{ backgroundColor: '#080c14' }}>
            {/* Background grid */}
            <div
                className="fixed inset-0 pointer-events-none"
                style={{
                    backgroundImage: `
            linear-gradient(rgba(30,45,80,0.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30,45,80,0.12) 1px, transparent 1px)
          `,
                    backgroundSize: '48px 48px',
                    zIndex: 0,
                }}
            />
            {/* Ambient glow top */}
            <div
                className="fixed top-0 left-1/2 -translate-x-1/2 pointer-events-none"
                style={{
                    width: '900px',
                    height: '280px',
                    background: 'radial-gradient(ellipse at center, rgba(37,99,235,0.1) 0%, transparent 70%)',
                    filter: 'blur(40px)',
                    zIndex: 0,
                }}
            />

            {/* Sidebar */}
            <Sidebar
                activeView={activeView}
                onNavigate={onNavigate}
                clients={clients}
                activeClientId={activeClientId}
                onClientChange={onClientChange}
                onAddClient={onAddClient}
                apiKeyConfigured={apiKeyConfigured}
            />

            {/* Main content area */}
            <main
                className="flex-1 overflow-y-auto relative"
                style={{ zIndex: 1 }}
            >
                <motion.div
                    key={activeView}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="min-h-full"
                >
                    {children}
                </motion.div>
            </main>
        </div>
    );
}
