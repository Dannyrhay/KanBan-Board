import { useState } from "react"
import { X, Bot, Check, ArrowRight, FileText, Sparkles } from "lucide-react"

// Embedded V2 Roadmap from task.md
const ANTIGRAVITY_ROADMAP = `## V1.1 — Polish & Productivity
- [ ] **Functional Search**
    - [ ] Add searchQuery state to Board
    - [ ] Filter tasks by title/description
    - [ ] Debounce input (300ms)
- [ ] **Filter Dropdown**
    - [ ] Filter by Tag
    - [ ] Filter by Priority
    - [ ] Filter by Deadline (Today, This Week, Overdue)
- [ ] **Keyboard Shortcuts**
    - [ ] N → New Task
    - [ ] E → Edit selected
    - [ ] Delete → Delete selected
    - [ ] Arrow keys → Navigate
- [ ] **Subtasks / Checklists**
    - [ ] Add subtasks array to data model
    - [ ] Subtask editor in NewTaskModal
    - [ ] Progress bar on TaskCard

## V1.2 — Developer Focus
- [ ] **GitHub Integration**
    - [ ] GitHubLinkModal component
    - [ ] Store issue/PR link in task
    - [ ] Display issue status badge
- [ ] **Time Tracking**
    - [ ] PomodoroTimer component
    - [ ] Log sessions to task
    - [ ] Display total time on card
- [ ] **Markdown Descriptions**
    - [ ] Install react-markdown
    - [ ] MarkdownPreview component
    - [ ] Code block styling

## V1.3 — Power User
- [ ] **Multiple Boards**
- [ ] **Command Palette (Cmd+K)**
- [ ] **Theme Toggle (Light/Dark)**
- [ ] **Recurring Tasks**
- [ ] **Column Customization**
- [ ] **Undo/Redo**

## V2.0 — Backend
- [ ] **FastAPI Setup**
    - [ ] Project structure
    - [ ] MongoDB connection (Motor)
    - [ ] Pydantic models
- [ ] **API Endpoints**
    - [ ] GET/POST /boards
    - [ ] CRUD /tasks
- [ ] **Auth**
    - [ ] JWT login
    - [ ] GitHub OAuth (optional)
- [ ] **Frontend Integration**
    - [ ] Replace localStorage with API calls
    - [ ] Loading states
    - [ ] Error handling`

const SyncModal = ({ isOpen, onClose, onSync }) => {
    const [input, setInput] = useState("")
    const [previewTasks, setPreviewTasks] = useState([])
    const [step, setStep] = useState(1) // 1: Input, 2: Preview

    if (!isOpen) return null

    const handleLoadRoadmap = () => {
        setInput(ANTIGRAVITY_ROADMAP)
    }

    const handleParse = () => {
        if (!input.trim()) return

        const lines = input.split('\n')
        const tasks = []
        let currentSection = null

        const taskRegex = /- \[(x| )\] (.*)/
        const headerRegex = /^#+ (.*)/

        lines.forEach(line => {
            const trimmedLine = line.trim()

            // Check for header (section/column name)
            const headerMatch = headerRegex.exec(trimmedLine)
            if (headerMatch) {
                currentSection = headerMatch[1].trim()
                return
            }

            // Check for task
            const taskMatch = taskRegex.exec(trimmedLine)
            if (taskMatch) {
                // Remove bold markers and other markdown syntax if needed
                const cleanTitle = taskMatch[2].replace(/\*\*/g, '').replace(/__/g, '').trim()

                tasks.push({
                    title: cleanTitle,
                    status: taskMatch[1] === 'x' ? 'Completed' : 'Pending',
                    original: trimmedLine,
                    column: currentSection // Capture the section this task belongs to
                })
            }
        })

        setPreviewTasks(tasks)
        if (tasks.length > 0) {
            setStep(2)
        }
    }

    const handleConfirm = () => {
        onSync(previewTasks)
        handleClose()
    }

    const handleClose = () => {
        setInput("")
        setPreviewTasks([])
        setStep(1)
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="glass-panel w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl border border-white/10 animate-scaleIn">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                            <Bot size={20} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Antigravity Sync</h2>
                            <p className="text-sm text-white/50">Map conversation objectives to tasks</p>
                        </div>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-hidden flex flex-col">
                    {step === 1 ? (
                        <div className="flex flex-col h-full animate-fadeIn">
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-sm font-medium text-white/70">
                                    Paste Implementation Plan or Task List (Markdown)
                                </label>
                                <button
                                    onClick={handleLoadRoadmap}
                                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-lg hover:bg-cyan-500/20 hover:border-cyan-500/30 transition-all"
                                >
                                    <Sparkles size={14} />
                                    Load V2 Roadmap
                                </button>
                            </div>
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="- [ ] Implement feature X&#10;- [ ] Fix bug Y&#10;- [ ] Refactor component Z"
                                className="flex-1 w-full bg-black/20 border border-white/10 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 focus:bg-black/30 transition-all resize-none custom-scrollbar font-mono leading-relaxed placeholder:text-white/20"
                                spellCheck={false}
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col h-full animate-fadeIn overflow-hidden">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-white/70">Found {previewTasks.length} tasks</h3>
                                <div className="text-xs px-2 py-1 rounded bg-white/5 text-white/40 border border-white/5">
                                    Preview Mode
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
                                {previewTasks.map((task, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors stagger-1"
                                        style={{ animationDelay: `${index * 0.05}s` }}
                                    >
                                        <div className={`mt-1 w-4 h-4 rounded-full flex items-center justify-center border ${task.status === 'Completed' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'border-white/20 text-transparent'}`}>
                                            <Check size={10} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-white/90">{task.title}</p>
                                            <span className="text-[10px] text-white/40 font-mono mt-1 block px-1.5 py-0.5 rounded bg-black/20 w-fit">
                                                To: Backlog
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
                    {step === 1 ? (
                        <>
                            <button
                                onClick={handleClose}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleParse}
                                disabled={!input.trim()}
                                className="px-5 py-2 rounded-lg text-sm font-bold bg-white text-black hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                            >
                                <FileText size={16} />
                                Parse Tasks
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => setStep(1)}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleConfirm}
                                className="px-5 py-2 rounded-lg text-sm font-bold bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-lg hover:shadow-cyan-500/25 transition-all flex items-center gap-2"
                            >
                                Sync to Board
                                <ArrowRight size={16} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default SyncModal
