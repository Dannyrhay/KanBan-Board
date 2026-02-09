
import { useState, useEffect } from "react"
import { X, Save, AlertTriangle } from "lucide-react"

const ColumnSettingsModal = ({ isOpen, onClose, column, onSave }) => {
    const [title, setTitle] = useState("")
    const [wipLimit, setWipLimit] = useState(0)

    useEffect(() => {
        if (column) {
            setTitle(column.title)
            setWipLimit(column.wipLimit || 0)
        }
    }, [column, isOpen])

    if (!isOpen) return null

    const handleSubmit = (e) => {
        e.preventDefault()
        onSave({
            ...column,
            title,
            wipLimit: parseInt(wipLimit) || 0
        })
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-sm glass-panel rounded-2xl p-6 shadow-2xl border border-white/20 bg-[#2a2a40]/90">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Column Settings</h2>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Column Title</label>
                        <input
                            id="column-title"
                            name="columnTitle"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-black/30 transition-all"
                            autoComplete="off"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">WIP Limit</label>
                        <div className="flex items-center gap-3">
                            <input
                                id="wip-limit"
                                name="wipLimit"
                                type="number"
                                min="0"
                                value={wipLimit}
                                onChange={(e) => setWipLimit(e.target.value)}
                                className="w-24 bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-black/30 transition-all"
                            />
                            <span className="text-xs text-white/40">Set to 0 for no limit</span>
                        </div>
                        {wipLimit > 0 && (
                            <div className="mt-2 flex items-start gap-2 bg-yellow-500/10 p-2 rounded-lg border border-yellow-500/20">
                                <AlertTriangle size={14} className="text-yellow-500 shrink-0 mt-0.5" />
                                <p className="text-xs text-yellow-200/80 leading-relaxed">
                                    Column will highlight if it exceeds {wipLimit} tasks.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 rounded-lg shadow-lg shadow-purple-900/20 transition-all transform active:scale-95 flex items-center gap-2"
                        >
                            <Save size={16} />
                            Save Settings
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default ColumnSettingsModal
