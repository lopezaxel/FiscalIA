import { motion } from 'framer-motion';

function SkeletonLine({ width = '100%', height = '14px', className = '' }) {
    return (
        <div
            className={`skeleton-shimmer rounded-lg ${className}`}
            style={{ width, height }}
        />
    );
}

export default function SkeletonLoader() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full space-y-5"
        >
            {/* Header skeleton */}
            <div
                className="rounded-2xl p-5"
                style={{ backgroundColor: '#111d35', border: '1px solid #1e2d50' }}
            >
                <div className="flex items-center gap-3 mb-4">
                    <SkeletonLine width="28px" height="28px" className="rounded-lg" />
                    <SkeletonLine width="180px" height="18px" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="space-y-2">
                            <SkeletonLine width="80px" height="11px" />
                            <SkeletonLine width="140px" height="15px" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Table skeleton */}
            <div
                className="rounded-2xl overflow-hidden"
                style={{ backgroundColor: '#111d35', border: '1px solid #1e2d50' }}
            >
                {/* Table header */}
                <div
                    className="px-5 py-3 flex gap-4"
                    style={{ backgroundColor: 'rgba(30,45,80,0.4)', borderBottom: '1px solid #1e2d50' }}
                >
                    {['30%', '20%', '20%', '20%'].map((w, i) => (
                        <SkeletonLine key={i} width={w} height="12px" />
                    ))}
                </div>

                {/* Table rows */}
                {[...Array(7)].map((_, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="px-5 py-3.5 flex gap-4"
                        style={{ borderBottom: i < 6 ? '1px solid rgba(30,45,80,0.5)' : 'none' }}
                    >
                        <SkeletonLine width={['40%', '30%', '25%', '20%', '35%', '28%', '22%'][i]} height="13px" />
                        <SkeletonLine width="15%" height="13px" />
                        <SkeletonLine width="18%" height="13px" />
                        <SkeletonLine width="12%" height="13px" />
                    </motion.div>
                ))}
            </div>

            {/* Processing indicator */}
            <motion.div
                className="flex items-center justify-center gap-3 py-2"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
                <div className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                        <motion.div
                            key={i}
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: '#3b82f6' }}
                            animate={{ y: [-3, 3, -3] }}
                            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                        />
                    ))}
                </div>
                <span className="text-sm" style={{ color: '#64748b' }}>
                    Gemini está analizando el comprobante...
                </span>
            </motion.div>
        </motion.div>
    );
}
