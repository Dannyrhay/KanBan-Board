# Antigravity Kanban Board

A sleek, modern Kanban board application built with React and Vite. Features a premium "Diamond Black" glassmorphism design with full dark/light theme support.

## ✨ Current Features (v1.0)

- **Drag & Drop** - Intuitive task management with @dnd-kit
- **Task Management** - Create, edit, delete tasks with subtasks support
- **Priority Levels** - Urgent, High, Medium, Low with visual indicators
- **Tags & Categories** - Organize tasks by Dev, Design, Strategy, Meeting, General
- **Deadlines** - Set due dates for time-sensitive tasks
- **Swimlane View** - Group tasks by priority
- **Search & Filter** - Find tasks quickly by title, tag, priority, or deadline
- **Analytics Dashboard** - Real-time productivity insights
- **Command Palette** - Quick actions with Cmd/Ctrl+K
- **Keyboard Shortcuts** - N for new task, E to edit, Delete to remove
- **Theme Toggle** - Beautiful dark & light modes
- **Local Storage** - Data persists in browser
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Styling
- **@dnd-kit** - Drag and drop
- **Lucide React** - Icons
- **LocalStorage** - Data persistence

## 🏗️ Architecture

This project follows a **Modular Monolith** architecture for better maintainability and scalability.

```
src/
├── modules/           # Feature modules (self-contained)
│   ├── analytics/     # Analytics dashboard & metrics
│   ├── board/         # Board, columns, drag-drop, BoardsContext
│   ├── settings/      # App & column settings modals
│   ├── sync/          # Data sync functionality
│   ├── tasks/         # Task cards, creation, editing
│   └── theme/         # Theme context & toggle
├── shared/            # Shared layer
│   ├── components/    # Reusable UI (CommandPalette, FilterDropdown, ui/)
│   └── lib/           # Utilities
├── App.jsx            # App shell with providers
├── main.jsx           # Entry point
└── index.css          # Global styles
```

### Module Structure

Each module contains:
- `components/` - Module-specific React components
- `context/` - State management (where applicable)
- `index.js` - Public API exports

### Key Principles
- **Encapsulation** - Modules import via public APIs (`index.js`), not internal files
- **Independence** - Each module owns its components, state, and logic
- **Shared Layer** - Common utilities and UI primitives in `shared/`

---

## 🔮 V2.0 Roadmap

### 🔔 Notification System
- [ ] **In-App Notification Center** - Bell icon with dropdown showing upcoming/overdue deadlines
- [ ] **Browser Notifications** - Web Notifications API for background alerts
- [ ] **Visual Deadline Indicators** - Color-coded warnings on cards (yellow = soon, red = overdue)
- [ ] **Sound Alerts** - Optional audio cues for urgent items
- [ ] **Configurable Reminders** - "Remind me 1 hour before", "1 day before", etc.
- [ ] **Snooze Functionality** - Dismiss notifications temporarily
- [ ] **Notification Preferences** - User settings to toggle notification types

### ☁️ Cloud Sync (Requires Backend)
- [ ] User authentication
- [ ] Real-time sync across devices
- [ ] Email reminders for deadlines
- [ ] Push notifications (mobile/desktop)
- [ ] Team collaboration features

### 📊 Enhanced Analytics
- [ ] Weekly/monthly productivity trends
- [ ] Task completion velocity charts
- [ ] Time tracking per task
- [ ] Export reports to PDF/CSV

### 🎨 UI Enhancements
- [ ] Custom theme colors
- [ ] Board backgrounds/wallpapers
- [ ] Card cover images
- [ ] Drag to reorder columns

---

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.
