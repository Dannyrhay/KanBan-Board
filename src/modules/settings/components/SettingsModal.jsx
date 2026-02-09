
import { X, Trash2, AlertTriangle, RefreshCw } from "lucide-react"

const SettingsModal = ({ isOpen, onClose, onReset }) => {
    if (!isOpen) return null

    const handleReset = () => {
        if (window.confirm("Are you sure you want to delete all tasks and reset the board? This cannot be undone.")) {
            onReset()
            onClose()
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-sm glass-panel rounded-2xl p-6 shadow-2xl border border-white/20 bg-[#2a2a40]/90">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Board Settings</h2>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* General Settings Section (Placeholder) */}
                    <div className="space-y-3 opacity-50 pointer-events-none grayscale">
                        <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">General</h3>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-black/20 border border-white/5">
                            <span className="text-sm text-white/80">Dark Mode</span>
                            <div className="w-8 h-4 rounded-full bg-purple-500/50 relative">
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                            </div>
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div>
                        <h3 className="text-xs font-bold text-red-400/80 uppercase tracking-widest mb-3">Danger Zone</h3>
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 space-y-3">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="text-red-400 shrink-0 mt-0.5" size={16} />
                                <p className="text-xs text-red-200/70 leading-relaxed">
                                    Resetting the board will permanently delete all columns and tasks. This action cannot be undone.
                                </p>
                            </div>

                            <button
                                onClick={handleReset}
                                className="w-full py-2.5 px-4 bg-red-500/20 hover:bg-red-500/30 text-red-200 text-sm font-semibold rounded-lg border border-red-500/30 transition-all flex items-center justify-center gap-2"
                            >
                                <Trash2 size={16} />
                                Reset Board Data
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SettingsModal
