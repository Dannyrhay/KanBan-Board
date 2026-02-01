import { useState, useEffect, useCallback, useMemo } from "react"
import { Search, Bell, Settings, Command, BarChart2, Sun, Moon, ChevronDown, Menu, X, Filter } from "lucide-react"
import { useTheme } from "../context/ThemeContext"
import { useBoards } from "../context/BoardsContext"
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core"
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable"

import Column from "./Column"
import TaskCard from "./TaskCard"
import NewTaskModal from "./NewTaskModal"
import ColumnSettingsModal from "./ColumnSettingsModal"
import SettingsModal from "./SettingsModal"
import AnalyticsDashboard from "./AnalyticsDashboard"
import CommandPalette from "./CommandPalette"
import BoardSwitcher from "./BoardSwitcher"
import FilterDropdown from "./FilterDropdown"
import { mockData } from "../data/mockData"

const generateId = () => `task-${Date.now()}`

// Helper to get empty board data structure
const getEmptyBoardData = () => ({
    tasks: {},
    columns: {
        "col-1": { id: "col-1", title: "Backlog", taskIds: [], wipLimit: 0 },
        "col-2": { id: "col-2", title: "In Progress", taskIds: [], wipLimit: 3 },
        "col-3": { id: "col-3", title: "Review", taskIds: [], wipLimit: 0 },
        "col-4": { id: "col-4", title: "Done", taskIds: [], wipLimit: 0 }
    },
    columnOrder: ["col-1", "col-2", "col-3", "col-4"]
})

// Helper to load board data from localStorage
const loadBoardData = (boardId) => {
    const tasksKey = boardId === 'default' ? 'kanban-tasks' : `kanban-tasks-${boardId}`
    const columnsKey = boardId === 'default' ? 'kanban-columns' : `kanban-columns-${boardId}`
    const orderKey = boardId === 'default' ? 'kanban-columnOrder' : `kanban-columnOrder-${boardId}`

    const savedTasks = localStorage.getItem(tasksKey)
    const savedColumns = localStorage.getItem(columnsKey)
    const savedOrder = localStorage.getItem(orderKey)

    // If no data exists for this board, return empty board structure
    if (!savedTasks && !savedColumns && !savedOrder && boardId !== 'default') {
        return getEmptyBoardData()
    }

    // Parse saved data or use mockData for default board
    let tasks = savedTasks ? JSON.parse(savedTasks) : mockData.tasks
    let columns = savedColumns ? JSON.parse(savedColumns) : mockData.columns
    let columnOrder = savedOrder ? JSON.parse(savedOrder) : mockData.columnOrder

    // Ensure columns have wipLimit
    Object.keys(columns).forEach(key => {
        if (columns[key].wipLimit === undefined) columns[key].wipLimit = 0
    })

    return { tasks, columns, columnOrder }
}

const Board = () => {
    // Get active board from context
    const { activeBoardId } = useBoards()

    // Initialize state from localStorage based on active board
    const [tasks, setTasks] = useState(() => loadBoardData(activeBoardId).tasks)
    const [columns, setColumns] = useState(() => loadBoardData(activeBoardId).columns)
    const [columnOrder, setColumnOrder] = useState(() => loadBoardData(activeBoardId).columnOrder)

    const [activeId, setActiveId] = useState(null)

    // Reload data when switching boards
    useEffect(() => {
        const data = loadBoardData(activeBoardId)
        setTasks(data.tasks)
        setColumns(data.columns)
        setColumnOrder(data.columnOrder)
    }, [activeBoardId])

    // Modal States
    const [isModalOpen, setIsModalOpen] = useState(false) // New Task
    const [modalColumnId, setModalColumnId] = useState(null)
    const [editingTask, setEditingTask] = useState(null)

    const [isColumnSettingsOpen, setIsColumnSettingsOpen] = useState(false) // Column Settings
    const [columnToEdit, setColumnToEdit] = useState(null)

    const [isGlobalSettingsOpen, setIsGlobalSettingsOpen] = useState(false) // Global Settings

    // Analytics Modal State
    const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false) // Analytics State

    // Command Palette State
    const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)

    // Board Switcher State
    const [isBoardSwitcherOpen, setIsBoardSwitcherOpen] = useState(false)

    // Mobile Menu State
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    // Swimlane State
    const [groupBy, setGroupBy] = useState("None") // "None" | "Priority"

    // Theme
    const { theme, toggleTheme } = useTheme()

    // Boards
    const { activeBoard } = useBoards()

    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")
    const [filters, setFilters] = useState({
        tag: null,
        priority: null,
        deadline: null // 'today' | 'this-week' | 'overdue' | null
    })
    const [isFilterOpen, setIsFilterOpen] = useState(false)

    // Selected task for keyboard navigation
    const [selectedTaskId, setSelectedTaskId] = useState(null)

    const priorities = ["Urgent", "High", "Medium", "Low"]

    // Save to localStorage whenever state changes (using board-specific keys)
    useEffect(() => {
        const tasksKey = activeBoardId === 'default' ? 'kanban-tasks' : `kanban-tasks-${activeBoardId}`
        const columnsKey = activeBoardId === 'default' ? 'kanban-columns' : `kanban-columns-${activeBoardId}`
        const orderKey = activeBoardId === 'default' ? 'kanban-columnOrder' : `kanban-columnOrder-${activeBoardId}`

        localStorage.setItem(tasksKey, JSON.stringify(tasks))
        localStorage.setItem(columnsKey, JSON.stringify(columns))
        localStorage.setItem(orderKey, JSON.stringify(columnOrder))
    }, [tasks, columns, columnOrder, activeBoardId])

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery)
        }, 300)
        return () => clearTimeout(timer)
    }, [searchQuery])

    // Get all unique tags from tasks for filter dropdown
    const allTags = useMemo(() => {
        const tags = new Set()
        Object.values(tasks).forEach(task => {
            if (task.tag) tags.add(task.tag)
        })
        return Array.from(tags)
    }, [tasks])

    // Filter tasks helper
    const filterTask = useCallback((task) => {
        // Search filter
        if (debouncedSearch) {
            const query = debouncedSearch.toLowerCase()
            const matchesTitle = task.title?.toLowerCase().includes(query)
            const matchesDescription = task.description?.toLowerCase().includes(query)
            if (!matchesTitle && !matchesDescription) return false
        }

        // Tag filter
        if (filters.tag && task.tag !== filters.tag) return false

        // Priority filter
        if (filters.priority && (task.priority || 'Medium') !== filters.priority) return false

        // Deadline filter
        if (filters.deadline) {
            if (!task.deadline) return false
            const taskDate = new Date(task.deadline)
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const endOfWeek = new Date(today)
            endOfWeek.setDate(today.getDate() + (7 - today.getDay()))

            if (filters.deadline === 'today') {
                const tomorrow = new Date(today)
                tomorrow.setDate(today.getDate() + 1)
                if (taskDate < today || taskDate >= tomorrow) return false
            } else if (filters.deadline === 'this-week') {
                if (taskDate < today || taskDate > endOfWeek) return false
            } else if (filters.deadline === 'overdue') {
                if (taskDate >= today) return false
            }
        }

        return true
    }, [debouncedSearch, filters])

    // Check if any filters are active
    const hasActiveFilters = filters.tag || filters.priority || filters.deadline || debouncedSearch

    // Clear all filters
    const clearFilters = () => {
        setFilters({ tag: null, priority: null, deadline: null })
        setSearchQuery("")
    }

    // Global keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Don't trigger if typing in an input
            const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)

            // Cmd+K or Ctrl+K to open command palette
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault()
                setIsCommandPaletteOpen(true)
                return
            }

            // Escape to close modals
            if (e.key === 'Escape') {
                setIsCommandPaletteOpen(false)
                setSelectedTaskId(null)
                return
            }

            // Skip shortcuts if typing
            if (isTyping) return

            // N - New task in first column
            if (e.key === 'n' || e.key === 'N') {
                e.preventDefault()
                handleAddTask(columnOrder[0])
                return
            }

            // E - Edit selected task
            if ((e.key === 'e' || e.key === 'E') && selectedTaskId && tasks[selectedTaskId]) {
                e.preventDefault()
                handleEditTask(tasks[selectedTaskId])
                return
            }

            // Delete/Backspace - Delete selected task
            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedTaskId) {
                e.preventDefault()
                handleDeleteTask(selectedTaskId)
                setSelectedTaskId(null)
                return
            }

            // Arrow navigation
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault()
                navigateTask(e.key === 'ArrowDown' ? 1 : -1)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [selectedTaskId, tasks, columnOrder])

    // Navigate to next/prev task
    const navigateTask = (direction) => {
        const allTaskIds = columnOrder.flatMap(colId => columns[colId].taskIds)
        if (allTaskIds.length === 0) return

        if (!selectedTaskId) {
            setSelectedTaskId(allTaskIds[0])
            return
        }

        const currentIndex = allTaskIds.indexOf(selectedTaskId)
        const newIndex = Math.max(0, Math.min(allTaskIds.length - 1, currentIndex + direction))
        setSelectedTaskId(allTaskIds[newIndex])
    }

    // Command palette action handler
    const handleCommand = (action) => {
        switch (action) {
            case 'newTask':
                handleAddTask(columnOrder[0])
                break
            case 'toggleTheme':
                toggleTheme()
                break
            case 'viewBoard':
                setGroupBy('None')
                break
            case 'viewSwimlanes':
                setGroupBy('Priority')
                break
            case 'analytics':
                setIsAnalyticsOpen(true)
                break
            case 'sync':
                setIsSyncOpen(true)
                break
            case 'settings':
                setIsGlobalSettingsOpen(true)
                break
            case 'reset':
                handleResetBoard()
                break
            default:
                break
        }
    }

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5 // drag after 5px
            }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    )

    // Helper to extract real column ID and priority from composite ID
    // Composite ID format: "col-1::Urgent"
    const parseContainerId = (id) => {
        if (!id) return { columnId: null, priority: null }
        if (id.includes("::")) {
            const [columnId, priority] = id.split("::")
            return { columnId, priority }
        }
        return { columnId: id, priority: null }
    }

    const findContainer = (id) => {
        if (activeId === id) {
            return findColumnOfTask(id)
        }

        // If id is a raw column ID or composite ID in columns/swimlanes
        if (columnOrder.includes(id) || id.includes("::")) {
            return id
        }

        return findColumnOfTask(id)
    }

    const findColumnOfTask = (taskId) => {
        // Return the container ID where the task currently resides
        // If grouped by priority, we need to return the composite ID
        const activeTask = tasks[taskId]
        if (!activeTask) return null

        const columnId = Object.keys(columns).find(key => columns[key].taskIds.includes(taskId))
        if (groupBy === "Priority") {
            const p = activeTask.priority || "Medium"
            return `${columnId}::${p}`
        }
        return columnId
    }

    const handleDragStart = (event) => {
        const { active } = event
        setActiveId(active.id)
    }

    const handleDragOver = (event) => {
        const { active, over } = event
        const overId = over?.id

        if (overId == null || active.id === overId) {
            return
        }

        const activeContainer = findContainer(active.id)
        const overContainer = findContainer(overId)

        if (!activeContainer || !overContainer || activeContainer === overContainer) {
            return
        }

        // Parse IDs for swimlane logic
        const activeParsed = parseContainerId(activeContainer)
        const overParsed = parseContainerId(overContainer)

        setColumns((prev) => {
            const activeItems = prev[activeParsed.columnId].taskIds
            const overItems = prev[overParsed.columnId].taskIds

            const activeIndex = activeItems.indexOf(active.id)
            let overIndex = overItems.indexOf(overId)

            let newIndex
            if (overId in prev || overId.includes("::")) {
                // Determine if overId is a container
                newIndex = overItems.length + 1
            } else {
                const isBelowOverItem =
                    over &&
                    active.rect.current.translated &&
                    active.rect.current.translated.top >
                    over.rect.top + over.rect.height

                const modifier = isBelowOverItem ? 1 : 0
                newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1
            }

            return {
                ...prev,
                [activeParsed.columnId]: {
                    ...prev[activeParsed.columnId],
                    taskIds: prev[activeParsed.columnId].taskIds.filter((item) => item !== active.id),
                },
                [overParsed.columnId]: {
                    ...prev[overParsed.columnId],
                    taskIds: [
                        ...prev[overParsed.columnId].taskIds.slice(0, newIndex),
                        active.id,
                        ...prev[overParsed.columnId].taskIds.slice(newIndex, prev[overParsed.columnId].taskIds.length),
                    ],
                },
            }
        })

        // Update Priority if changed swimlane
        if (groupBy === "Priority" && activeParsed.priority !== overParsed.priority) {
            setTasks(prev => ({
                ...prev,
                [active.id]: {
                    ...prev[active.id],
                    priority: overParsed.priority
                }
            }))
        }
    }

    const handleDragEnd = (event) => {
        const { active, over } = event
        const activeContainer = findContainer(active.id)
        const overContainer = findContainer(over?.id)

        if (
            !activeContainer ||
            !overContainer ||
            activeContainer !== overContainer
        ) {
            setActiveId(null)
            return
        }

        const activeParsed = parseContainerId(activeContainer)
        const overParsed = parseContainerId(overContainer)

        const activeIndex = columns[activeParsed.columnId].taskIds.indexOf(active.id)
        const overIndex = columns[overParsed.columnId].taskIds.indexOf(over?.id)

        if (activeIndex !== overIndex) {
            setColumns((prev) => ({
                ...prev,
                [activeParsed.columnId]: {
                    ...prev[activeParsed.columnId],
                    taskIds: arrayMove(prev[activeParsed.columnId].taskIds, activeIndex, overIndex),
                },
            }))
        }

        setActiveId(null)
    }

    // --- Task Operations ---

    const handleAddTask = (columnId) => {
        setEditingTask(null)
        setModalColumnId(columnId)
        setIsModalOpen(true)
    }

    const handleEditTask = (task) => {
        setEditingTask(task)
        setModalColumnId(null) // Not needed for edit
        setIsModalOpen(true)
    }

    const handleSaveTask = (taskData) => {
        const tagColors = {
            "General": "bg-gray-500/20 text-gray-200",
            "Dev": "bg-emerald-500/20 text-emerald-200",
            "Design": "bg-purple-500/20 text-purple-200",
            "Strategy": "bg-blue-500/20 text-blue-200",
            "Meeting": "bg-pink-500/20 text-pink-200"
        }

        if (taskData.id) {
            // Update existing task
            setTasks(prev => ({
                ...prev,
                [taskData.id]: {
                    ...prev[taskData.id],
                    title: taskData.title,
                    description: taskData.description,
                    tag: taskData.tag,
                    tagColor: tagColors[taskData.tag] || tagColors["General"],
                    priority: taskData.priority,
                    deadline: taskData.deadline,
                    subtasks: taskData.subtasks || []
                }
            }))
        } else {
            // Create new task
            const newTaskId = generateId()
            const newTask = {
                id: newTaskId,
                title: taskData.title,
                description: taskData.description,
                tag: taskData.tag,
                tagColor: tagColors[taskData.tag] || tagColors["General"],
                priority: taskData.priority,
                deadline: taskData.deadline,
                subtasks: taskData.subtasks || [],
                assignee: null
            }

            setTasks(prev => ({
                ...prev,
                [newTaskId]: newTask
            }))

            setColumns(prev => ({
                ...prev,
                [taskData.columnId]: {
                    ...prev[taskData.columnId],
                    taskIds: [...prev[taskData.columnId].taskIds, newTaskId]
                }
            }))
        }
    }

    const handleDeleteTask = (taskId) => {
        // 1. Remove from tasks object
        const newTasks = { ...tasks }
        delete newTasks[taskId]
        setTasks(newTasks)

        // 2. Remove from column taskIds
        const columnId = findColumnOfTask(taskId)
        // If in swimlane mode, findColumnOfTask returns composite. We need real column ID.
        const realColumnId = columnId && columnId.includes("::") ? columnId.split("::")[0] : columnId

        if (realColumnId) {
            setColumns(prev => ({
                ...prev,
                [realColumnId]: {
                    ...prev[realColumnId],
                    taskIds: prev[realColumnId].taskIds.filter(id => id !== taskId)
                }
            }))
        }
    }

    // --- Column Settings ---

    const handleOpenColumnSettings = (column) => {
        setColumnToEdit(column)
        setIsColumnSettingsOpen(true)
    }

    const handleSaveColumnSettings = (updatedColumn) => {
        setColumns(prev => ({
            ...prev,
            [updatedColumn.id]: updatedColumn
        }))
    }

    // --- Global Settings / Reset ---

    const handleResetBoard = () => {
        localStorage.clear()
        setTasks(mockData.tasks)
        setColumns(mockData.columns)
        setColumnOrder(mockData.columnOrder)
    }

    // --- Render Helpers ---

    const renderBoardContent = () => {
        if (groupBy === "None") {
            return (
                <div className="flex gap-4 sm:gap-6 h-full w-full pb-4">
                    {columnOrder.map((columnId) => {
                        const column = columns[columnId]
                        const columnTasks = column.taskIds
                            .map((taskId) => tasks[taskId])
                            .filter(task => task && filterTask(task))

                        return (
                            <Column
                                key={column.id}
                                column={column}
                                tasks={columnTasks}
                                onAddTask={() => handleAddTask(column.id)}
                                onEditTask={handleEditTask}
                                onSettings={() => handleOpenColumnSettings(column)}
                            />
                        )
                    })}
                </div>
            )
        }

        if (groupBy === "Priority") {
            return (
                <div className="flex flex-col gap-8 pb-8 min-w-max">
                    {priorities.map(priority => (
                        <div key={priority}>
                            <div className="flex items-center gap-3 mb-4 px-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                                    ${priority === 'Urgent' ? 'bg-red-500/20 text-red-300' :
                                        priority === 'High' ? 'bg-orange-500/20 text-orange-300' :
                                            priority === 'Medium' ? 'bg-blue-500/20 text-blue-300' :
                                                'bg-slate-500/20 text-slate-300'}`}>
                                    {priority}
                                </span>
                                <div className="h-[1px] flex-1 bg-white/5"></div>
                            </div>

                            <div className="flex gap-6">
                                {columnOrder.map((columnId) => {
                                    const column = columns[columnId]
                                    // Filter tasks for this specific swimlane cell
                                    const columnTasks = column.taskIds
                                        .map((taskId) => tasks[taskId])
                                        .filter(t => t && (t.priority || "Medium") === priority && filterTask(t))

                                    // Create a proxy column object with a composite ID
                                    // This allows dnd-kit to treat each cell as a unique container
                                    const swimlaneColumn = {
                                        ...column,
                                        id: `${column.id}::${priority}`
                                    }

                                    return (
                                        <Column
                                            key={swimlaneColumn.id}
                                            column={swimlaneColumn}
                                            tasks={columnTasks}
                                            onAddTask={() => {
                                                // When adding to a specific priority lane, we could pre-set priority
                                                // For now, simpler to just open modal
                                                handleAddTask(column.id)
                                            }}
                                            onEditTask={handleEditTask}
                                            onSettings={() => handleOpenColumnSettings(column)}
                                        />
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )
        }
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="flex flex-col h-full">
                {/* Glass Header - Responsive */}
                <header className="glass-header h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 z-10">
                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="lg:hidden p-2 -ml-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <Menu size={22} />
                    </button>

                    <div className="flex items-center gap-4 sm:gap-8 lg:gap-12">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-white/90">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                                    <Command size={18} className="text-white" />
                                </div>
                                <span className="font-bold text-lg tracking-tight">Antigravity</span>
                            </div>

                            <div className="hidden sm:block h-5 w-[1px] bg-white/10"></div>

                            <button
                                onClick={() => setIsBoardSwitcherOpen(true)}
                                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-white/80 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all"
                            >
                                {activeBoard?.name || 'My Board'}
                                <ChevronDown size={14} className="text-white/50" />
                            </button>
                        </div>

                        {/* Desktop Navigation - Hidden on mobile */}
                        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-white/60">
                            <button onClick={() => setGroupBy("None")} className={`${groupBy === "None" ? "text-white" : "hover:text-white"} transition-colors`}>Board</button>
                            <button onClick={() => setGroupBy("Priority")} className={`${groupBy === "Priority" ? "text-white" : "hover:text-white"} transition-colors`}>Swimlanes</button>
                            <button onClick={() => setIsAnalyticsOpen(true)} className="hover:text-white transition-colors">Analytics</button>
                        </nav>
                    </div>

                    {/* Right side controls */}
                    <div className="flex items-center gap-2 sm:gap-6">

                        {/* Group By - Hidden on mobile */}
                        <div className="hidden md:flex items-center gap-3">
                            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Group By</span>
                            <select
                                id="group-by-select"
                                name="groupBy"
                                value={groupBy}
                                onChange={(e) => setGroupBy(e.target.value)}
                                className="bg-black/20 border border-white/10 text-xs text-white rounded-lg px-3 py-1.5 focus:outline-none focus:bg-black/40 cursor-pointer"
                            >
                                <option value="None" className="bg-[#2a2a40]">None</option>
                                <option value="Priority" className="bg-[#2a2a40]">Priority</option>
                            </select>
                        </div>

                        <div className="hidden md:block h-6 w-[1px] bg-white/10"></div>

                        {/* Search - Hidden on mobile */}
                        <div className="hidden md:flex items-center gap-2">
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white/70 transition-colors" size={16} />
                                <input
                                    id="search-tasks"
                                    name="searchTasks"
                                    type="text"
                                    placeholder="Search tasks..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-black/20 border border-white/10 text-sm text-white rounded-full pl-10 pr-4 py-1.5 w-48 lg:w-64 focus:outline-none focus:bg-black/40 focus:border-white/20 transition-all placeholder:text-white/20"
                                    autoComplete="off"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            {/* Filter Button */}
                            <div className="relative">
                                <button
                                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all ${hasActiveFilters
                                        ? 'bg-indigo-500/20 border border-indigo-400/30 text-indigo-200'
                                        : 'bg-black/20 border border-white/10 text-white/60 hover:bg-black/40 hover:text-white'
                                        }`}
                                >
                                    <Filter size={14} />
                                    {hasActiveFilters && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                                    )}
                                </button>

                                <FilterDropdown
                                    isOpen={isFilterOpen}
                                    onClose={() => setIsFilterOpen(false)}
                                    filters={filters}
                                    setFilters={setFilters}
                                    allTags={allTags}
                                    priorities={priorities}
                                    onClear={clearFilters}
                                />
                            </div>

                            {/* Clear filters button */}
                            {hasActiveFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="text-xs text-white/40 hover:text-white px-2 py-1 hover:bg-white/10 rounded transition-colors"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-1 sm:gap-4 text-white/60">
                            <button
                                onClick={toggleTheme}
                                className="hover:text-white hover:bg-white/10 p-2 rounded-full transition-all"
                                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                            >
                                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            </button>
                            <button className="hidden sm:block hover:text-white hover:bg-white/10 p-2 rounded-full transition-all">
                                <Bell size={20} />
                            </button>
                            <button
                                onClick={() => setIsGlobalSettingsOpen(true)}
                                className="hidden sm:block hover:text-white hover:bg-white/10 p-2 rounded-full transition-all"
                            >
                                <Settings size={20} />
                            </button>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-400 to-orange-400 p-[2px] cursor-pointer hover:shadow-lg hover:shadow-orange-500/20 transition-all">
                                <div className="w-full h-full rounded-full bg-black/20 backdrop-blur-sm overflow-hidden">
                                    <img src="https://api.dicebear.com/7.x/micah/svg?seed=user" alt="User" />
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Mobile Menu Overlay */}
                <div
                    className={`mobile-menu-overlay ${isMobileMenuOpen ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                />

                {/* Mobile Slide-in Menu */}
                <div className={`mobile-menu ${isMobileMenuOpen ? 'active' : ''}`}>
                    <div className="flex items-center justify-between p-4 border-b border-white/10">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <Command size={16} className="text-white" />
                            </div>
                            <span className="font-bold text-white">Antigravity</span>
                        </div>
                        <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-4 space-y-2">
                        <button
                            onClick={() => { setIsBoardSwitcherOpen(true); setIsMobileMenuOpen(false); }}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/10 transition-colors"
                        >
                            <Command size={18} />
                            {activeBoard?.name || 'My Board'}
                        </button>

                        <div className="h-[1px] bg-white/10 my-4"></div>

                        <button
                            onClick={() => { setGroupBy('None'); setIsMobileMenuOpen(false); }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${groupBy === 'None' ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5'}`}
                        >
                            Board View
                        </button>
                        <button
                            onClick={() => { setGroupBy('Priority'); setIsMobileMenuOpen(false); }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${groupBy === 'Priority' ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5'}`}
                        >
                            Swimlanes
                        </button>
                        <button
                            onClick={() => { setIsAnalyticsOpen(true); setIsMobileMenuOpen(false); }}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/60 hover:bg-white/5 transition-colors"
                        >
                            <BarChart2 size={18} />
                            Analytics
                        </button>

                        <div className="h-[1px] bg-white/10 my-4"></div>

                        <button
                            onClick={() => { toggleTheme(); setIsMobileMenuOpen(false); }}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/60 hover:bg-white/5 transition-colors"
                        >
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                        </button>
                        <button
                            onClick={() => { setIsGlobalSettingsOpen(true); setIsMobileMenuOpen(false); }}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/60 hover:bg-white/5 transition-colors"
                        >
                            <Settings size={18} />
                            Settings
                        </button>
                    </div>
                </div>

                {/* Board Content (Horizontal Scroll) - Responsive */}                {/* Board Content Area */}
                <div className="flex-1 overflow-x-auto overflow-y-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 custom-scrollbar">
                    {renderBoardContent()}
                </div>

                <DragOverlay>
                    {activeId ? (
                        <div className="transform rotate-3 cursor-grabbing">
                            <TaskCard task={tasks[activeId]} isOverlay />
                        </div>
                    ) : null}
                </DragOverlay>

                <NewTaskModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveTask}
                    onDelete={handleDeleteTask}
                    columnId={modalColumnId}
                    taskToEdit={editingTask}
                />

                <ColumnSettingsModal
                    isOpen={isColumnSettingsOpen}
                    onClose={() => setIsColumnSettingsOpen(false)}
                    column={columnToEdit}
                    onSave={handleSaveColumnSettings}
                />

                <SettingsModal
                    isOpen={isGlobalSettingsOpen}
                    onClose={() => setIsGlobalSettingsOpen(false)}
                    onReset={handleResetBoard}
                />

                <AnalyticsDashboard
                    isOpen={isAnalyticsOpen}
                    onClose={() => setIsAnalyticsOpen(false)}
                    tasks={tasks}
                    columns={columns}
                />

                <CommandPalette
                    isOpen={isCommandPaletteOpen}
                    onClose={() => setIsCommandPaletteOpen(false)}
                    onCommand={handleCommand}
                />

                <BoardSwitcher
                    isOpen={isBoardSwitcherOpen}
                    onClose={() => setIsBoardSwitcherOpen(false)}
                />
            </div>
        </DndContext>
    )
}

export default Board


