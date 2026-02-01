import { useState, useEffect, useRef } from "react"
import { X, Search, Plus, LayoutGrid, Moon, Sun, Settings, BarChart2, RotateCcw } from "lucide-react"
import { useTheme } from "../context/ThemeContext"

const CommandPalette = ({ isOpen, onClose, onCommand }) => {
    const [query, setQuery] = useState("")
    const [selectedIndex, setSelectedIndex] = useState(0)
    const inputRef = useRef(null)

    const commands = [
        { id: "new-task", label: "New Task", shortcut: "N", icon: Plus, action: "newTask" },
        { id: "toggle-theme", label: "Toggle Theme", shortcut: "T", icon: Sun, action: "toggleTheme" },
        { id: "view-board", label: "View: Board", shortcut: "1", icon: LayoutGrid, action: "viewBoard" },
        { id: "view-swimlanes", label: "View: Swimlanes", shortcut: "2", icon: LayoutGrid, action: "viewSwimlanes" },
        { id: "analytics", label: "Open Analytics", shortcut: "A", icon: BarChart2, action: "analytics" },
        { id: "settings", label: "Settings", shortcut: ",", icon: Settings, action: "settings" },
        { id: "reset", label: "Reset Board", shortcut: null, icon: RotateCcw, action: "reset" },
    ]

    const filteredCommands = commands.filter(cmd =>
        cmd.label.toLowerCase().includes(query.toLowerCase())
    )

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus()
        }
        setQuery("")
        setSelectedIndex(0)
    }, [isOpen])

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return

            if (e.key === "ArrowDown") {
                e.preventDefault()
                setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1))
            } else if (e.key === "ArrowUp") {
                e.preventDefault()
                setSelectedIndex(prev => Math.max(prev - 1, 0))
            } else if (e.key === "Enter" && filteredCommands[selectedIndex]) {
                e.preventDefault()
                onCommand(filteredCommands[selectedIndex].action)
                onClose()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, selectedIndex, filteredCommands, onCommand, onClose])

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm animate-fadeIn"
            onClick={onClose}
        >
            <div
                className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-scaleIn"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Search Input */}
                <div className="flex items-center gap-3 p-4 border-b border-white/10">
                    <Search size={20} className="text-white/40" />
                    <input
                        ref={inputRef}
                        id="command-search"
                        name="commandSearch"
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value)
                            setSelectedIndex(0)
                        }}
                        placeholder="Type a command or search..."
                        className="flex-1 bg-transparent text-white text-lg font-medium focus:outline-none placeholder:text-white/30"
                        autoComplete="off"
                    />
                    <kbd className="px-2 py-1 text-xs font-mono text-white/40 bg-white/5 rounded border border-white/10">
                        ESC
                    </kbd>
                </div>

                {/* Command List */}
                <div className="max-h-80 overflow-y-auto p-2">
                    {filteredCommands.length === 0 ? (
                        <div className="p-4 text-center text-white/40 text-sm">
                            No commands found
                        </div>
                    ) : (
                        filteredCommands.map((cmd, index) => {
                            const Icon = cmd.icon
                            return (
                                <button
                                    key={cmd.id}
                                    onClick={() => {
                                        onCommand(cmd.action)
                                        onClose()
                                    }}
                                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${index === selectedIndex
                                        ? "bg-white/10 text-white"
                                        : "text-white/70 hover:bg-white/5 hover:text-white"
                                        }`}
                                >
                                    <Icon size={18} className="shrink-0" />
                                    <span className="flex-1 font-medium">{cmd.label}</span>
                                    {cmd.shortcut && (
                                        <kbd className="px-2 py-0.5 text-xs font-mono text-white/40 bg-white/5 rounded border border-white/10">
                                            {cmd.shortcut}
                                        </kbd>
                                    )}
                                </button>
                            )
                        })
                    )}
                </div>

                {/* Footer Hint */}
                <div className="p-3 border-t border-white/10 flex items-center justify-center gap-4 text-xs text-white/30">
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10">↑↓</kbd>
                        Navigate
                    </span>
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10">↵</kbd>
                        Select
                    </span>
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10">Esc</kbd>
                        Close
                    </span>
                </div>
            </div>
        </div>
    )
}

export default CommandPalette
