import { useState } from "react"
import { X, Plus, Trash2, Edit2, Check, LayoutGrid } from "lucide-react"
import { useBoards } from "../context/BoardsContext"

const BoardSwitcher = ({ isOpen, onClose }) => {
    const { boards, activeBoard, createBoard, deleteBoard, renameBoard, switchBoard } = useBoards()
    const [newBoardName, setNewBoardName] = useState("")
    const [editingId, setEditingId] = useState(null)
    const [editName, setEditName] = useState("")

    if (!isOpen) return null

    const handleCreate = () => {
        if (newBoardName.trim()) {
            createBoard(newBoardName.trim())
            setNewBoardName("")
            onClose()
        }
    }

    const handleRename = (boardId) => {
        if (editName.trim()) {
            renameBoard(boardId, editName.trim())
            setEditingId(null)
            setEditName("")
        }
    }

    const handleSwitch = (boardId) => {
        switchBoard(boardId)
        onClose()
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
            onClick={onClose}
        >
            <div
                className="glass-panel w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-scaleIn"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                            <LayoutGrid size={18} className="text-white" />
                        </div>
                        <h2 className="text-lg font-bold text-white">Your Boards</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Board List */}
                <div className="p-4 max-h-80 overflow-y-auto space-y-2">
                    {boards.map((board) => (
                        <div
                            key={board.id}
                            className={`flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer group ${board.id === activeBoard?.id
                                ? 'bg-white/10 border border-white/20'
                                : 'bg-white/5 border border-transparent hover:bg-white/10 hover:border-white/10'
                                }`}
                            onClick={() => handleSwitch(board.id)}
                        >
                            <div className={`w-3 h-3 rounded-full ${board.id === activeBoard?.id
                                ? 'bg-emerald-400'
                                : 'bg-white/20'
                                }`} />

                            {editingId === board.id ? (
                                <div className="flex-1 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        id="edit-board-name"
                                        name="editBoardName"
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleRename(board.id)}
                                        className="flex-1 bg-black/20 border border-white/20 rounded-lg px-2 py-1 text-sm text-white focus:outline-none focus:border-white/40"
                                        autoFocus
                                        autoComplete="off"
                                    />
                                    <button
                                        onClick={() => handleRename(board.id)}
                                        className="p-1.5 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors"
                                    >
                                        <Check size={16} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <span className="flex-1 text-sm font-medium text-white/90">{board.name}</span>

                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                                        <button
                                            onClick={() => {
                                                setEditingId(board.id)
                                                setEditName(board.name)
                                            }}
                                            className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                        >
                                            <Edit2 size={14} />
                                        </button>
                                        {boards.length > 1 && (
                                            <button
                                                onClick={() => deleteBoard(board.id)}
                                                className="p-1.5 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>

                {/* Create New Board */}
                <div className="p-4 border-t border-white/10 bg-white/5">
                    <div className="flex items-center gap-2">
                        <input
                            id="new-board-name"
                            name="newBoardName"
                            type="text"
                            value={newBoardName}
                            onChange={(e) => setNewBoardName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                            placeholder="New board name..."
                            className="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
                            autoComplete="off"
                        />
                        <button
                            onClick={handleCreate}
                            disabled={!newBoardName.trim()}
                            className="px-4 py-2 rounded-lg text-sm font-bold bg-gradient-to-r from-violet-500 to-purple-500 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-purple-500/25 transition-all flex items-center gap-2"
                        >
                            <Plus size={16} />
                            Create
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BoardSwitcher
