import { X, TrendingUp, CheckCircle2, AlertTriangle, Clock, Zap, Target, ArrowUpRight, Sparkles } from "lucide-react"

const AnalyticsDashboard = ({ isOpen, onClose, tasks, columns }) => {
    if (!isOpen) return null

    // Calculate Stats
    const taskList = Object.values(tasks)
    const totalTasks = taskList.length

    // Tasks by Column (Status)
    const statusCounts = Object.values(columns).reduce((acc, col) => {
        acc[col.title] = col.taskIds.length
        return acc
    }, {})

    // Tasks by Priority
    const priorityCounts = taskList.reduce((acc, task) => {
        const p = task.priority || "Medium"
        acc[p] = (acc[p] || 0) + 1
        return acc
    }, {})

    // Completion Rate
    const doneColumnId = Object.keys(columns).find(key => columns[key].title.toLowerCase() === "done")
    const doneCount = doneColumnId ? columns[doneColumnId].taskIds.length : 0
    const completionRate = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0

    // In Progress
    const inProgressColumnId = Object.keys(columns).find(key =>
        columns[key].title.toLowerCase().includes("progress") || columns[key].title.toLowerCase().includes("doing")
    )
    const inProgressCount = inProgressColumnId ? columns[inProgressColumnId].taskIds.length : 0

    // High Priority Items (Urgent + High)
    const highPriorityCount = (priorityCounts["Urgent"] || 0) + (priorityCounts["High"] || 0)

    // Status colors
    const getStatusColor = (status) => {
        const lower = status.toLowerCase()
        if (lower.includes("done") || lower.includes("complete")) return "from-emerald-500 to-green-600"
        if (lower.includes("progress") || lower.includes("doing")) return "from-blue-500 to-indigo-600"
        if (lower.includes("review")) return "from-purple-500 to-violet-600"
        if (lower.includes("backlog")) return "from-slate-500 to-gray-600"
        return "from-indigo-500 to-purple-600"
    }

    const getStatusBg = (status) => {
        const lower = status.toLowerCase()
        if (lower.includes("done") || lower.includes("complete")) return "bg-emerald-500/10"
        if (lower.includes("progress") || lower.includes("doing")) return "bg-blue-500/10"
        if (lower.includes("review")) return "bg-purple-500/10"
        if (lower.includes("backlog")) return "bg-slate-500/10"
        return "bg-indigo-500/10"
    }

    // Priority config
    const priorityConfig = {
        Urgent: { color: "from-red-500 to-rose-600", bg: "bg-red-500/10", text: "text-red-400", icon: Zap },
        High: { color: "from-orange-500 to-amber-600", bg: "bg-orange-500/10", text: "text-orange-400", icon: AlertTriangle },
        Medium: { color: "from-blue-500 to-indigo-600", bg: "bg-blue-500/10", text: "text-blue-400", icon: Target },
        Low: { color: "from-slate-400 to-gray-500", bg: "bg-slate-500/10", text: "text-slate-400", icon: Clock }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-xl animate-fadeIn">
            <div className="w-full max-w-6xl max-h-[90vh] glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10 animate-scaleIn">

                {/* Header */}
                <div className="relative px-6 sm:px-8 py-6 border-b border-white/10 overflow-hidden">
                    {/* Decorative gradient blur */}
                    <div className="absolute -top-20 -right-20 w-60 h-60 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-purple-500/25">
                                <Sparkles className="text-white" size={24} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-theme-primary tracking-tight">Analytics</h1>
                                <p className="text-theme-secondary text-sm">Real-time productivity insights</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2.5 hover:bg-white/10 rounded-xl transition-all text-theme-muted hover:text-theme-primary group"
                        >
                            <X size={24} className="group-hover:rotate-90 transition-transform duration-200" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8 overflow-y-auto max-h-[calc(90vh-120px)] custom-scrollbar space-y-8">

                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Total Tasks */}
                        <div className="glass-card p-5 rounded-2xl group cursor-default">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20">
                                    <TrendingUp size={18} className="text-indigo-400" />
                                </div>
                                <span className="text-xs font-medium text-theme-muted uppercase tracking-wider">Total</span>
                            </div>
                            <div className="text-3xl sm:text-4xl font-bold text-theme-primary mb-1">{totalTasks}</div>
                            <div className="text-xs text-theme-muted">Tasks on board</div>
                        </div>

                        {/* Completion Rate */}
                        <div className="glass-card p-5 rounded-2xl group cursor-default">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 border border-emerald-500/20">
                                    <CheckCircle2 size={18} className="text-emerald-400" />
                                </div>
                                <span className="text-xs font-medium text-theme-muted uppercase tracking-wider">Done</span>
                            </div>
                            <div className="text-3xl sm:text-4xl font-bold text-theme-primary mb-1">{completionRate}%</div>
                            <div className="relative h-1.5 bg-white/5 rounded-full overflow-hidden mt-3">
                                <div
                                    className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full transition-all duration-1000 ease-out"
                                    style={{ width: `${completionRate}%` }}
                                />
                            </div>
                        </div>

                        {/* In Progress */}
                        <div className="glass-card p-5 rounded-2xl group cursor-default">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/20">
                                    <Clock size={18} className="text-blue-400" />
                                </div>
                                <span className="text-xs font-medium text-theme-muted uppercase tracking-wider">Active</span>
                            </div>
                            <div className="text-3xl sm:text-4xl font-bold text-theme-primary mb-1">{inProgressCount}</div>
                            <div className="text-xs text-theme-muted">In progress</div>
                        </div>

                        {/* High Priority */}
                        <div className="glass-card p-5 rounded-2xl group cursor-default">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/20">
                                    <AlertTriangle size={18} className="text-orange-400" />
                                </div>
                                <span className="text-xs font-medium text-theme-muted uppercase tracking-wider">Priority</span>
                            </div>
                            <div className="text-3xl sm:text-4xl font-bold text-theme-primary mb-1">{highPriorityCount}</div>
                            <div className="text-xs text-theme-muted">Urgent & High</div>
                        </div>
                    </div>

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* Task Distribution by Status */}
                        <div className="glass-card p-6 rounded-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-theme-primary flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 to-indigo-500" />
                                    Task Distribution
                                </h3>
                                <span className="text-xs text-theme-muted font-medium uppercase tracking-wider">By Status</span>
                            </div>

                            <div className="space-y-4">
                                {Object.entries(statusCounts).map(([status, count]) => {
                                    const percentage = totalTasks > 0 ? (count / totalTasks) * 100 : 0
                                    return (
                                        <div key={status} className="group">
                                            <div className="flex items-center justify-between text-sm mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-8 h-8 rounded-lg ${getStatusBg(status)} flex items-center justify-center`}>
                                                        <span className="text-xs font-bold text-theme-secondary">{count}</span>
                                                    </div>
                                                    <span className="text-theme-secondary font-medium">{status}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-theme-muted text-xs">{percentage.toFixed(0)}%</span>
                                                    <ArrowUpRight size={14} className="text-theme-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                            </div>
                                            <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                                                <div
                                                    className={`absolute left-0 top-0 h-full rounded-full bg-gradient-to-r ${getStatusColor(status)} opacity-70 group-hover:opacity-100 transition-all duration-500`}
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    )
                                })}

                                {Object.keys(statusCounts).length === 0 && (
                                    <div className="text-center py-12 text-theme-muted">
                                        <TrendingUp size={40} className="mx-auto mb-3 opacity-20" />
                                        <p>No data to display</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Priority Breakdown */}
                        <div className="glass-card p-6 rounded-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold text-theme-primary flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-gradient-to-r from-orange-400 to-red-500" />
                                    Priority Breakdown
                                </h3>
                                <span className="text-xs text-theme-muted font-medium uppercase tracking-wider">Overview</span>
                            </div>

                            <div className="space-y-4">
                                {["Urgent", "High", "Medium", "Low"].map((priority) => {
                                    const count = priorityCounts[priority] || 0
                                    const config = priorityConfig[priority]
                                    const percentage = totalTasks > 0 ? (count / totalTasks) * 100 : 0
                                    const Icon = config.icon

                                    if (count === 0 && totalTasks > 0) return null

                                    return (
                                        <div key={priority} className="group">
                                            <div className="flex items-center justify-between text-sm mb-2">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center border border-white/5`}>
                                                        <Icon size={14} className={config.text} />
                                                    </div>
                                                    <div>
                                                        <span className="text-theme-secondary font-medium">{priority}</span>
                                                        <span className={`ml-2 text-xs ${config.text} opacity-60`}>
                                                            {count} {count === 1 ? 'task' : 'tasks'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="font-mono text-theme-muted text-sm">{percentage.toFixed(0)}%</span>
                                            </div>
                                            <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                                                <div
                                                    className={`absolute left-0 top-0 h-full rounded-full bg-gradient-to-r ${config.color} opacity-70 group-hover:opacity-100 transition-all duration-500`}
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    )
                                })}

                                {totalTasks === 0 && (
                                    <div className="text-center py-12 text-theme-muted">
                                        <Target size={40} className="mx-auto mb-3 opacity-20" />
                                        <p>No tasks to analyze</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Summary Footer */}
                    {totalTasks > 0 && (
                        <div className="relative p-6 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-white/5 overflow-hidden">
                            {/* Decorative elements */}
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl" />
                            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />

                            <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl border border-white/10">
                                        <Sparkles size={20} className="text-purple-400" />
                                    </div>
                                    <div>
                                        <p className="text-theme-primary font-semibold">Keep up the momentum!</p>
                                        <p className="text-sm text-theme-secondary">
                                            {completionRate >= 75
                                                ? "You're crushing it! Almost there."
                                                : completionRate >= 50
                                                    ? "Great progress! Keep pushing forward."
                                                    : "You've got this! One task at a time."}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                                    <span className="text-theme-muted text-sm">Completed</span>
                                    <span className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">
                                        {doneCount}/{totalTasks}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AnalyticsDashboard
