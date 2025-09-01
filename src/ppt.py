from pptx import Presentation
from pptx.util import Pt
from pptx.dml.color import RGBColor

slides = [
    ("Modern Expense Tracker", [
        "A Beautiful React.js Application with Multi-User Support",
        "Your Name – August 2025"
    ]),
    ("Project Overview", [
        "Comprehensive financial tracking app",
        "Built with React.js and modern CSS",
        "Multi-user support with separate data",
        "Responsive design and localStorage persistence",
        "Modern glass-morphism UI"
    ]),
    ("Key Features", [
        "Multi-user management (add/switch/remove)",
        "Income & expense entries with categories",
        "Real-time totals and balance",
        "Form validation and error states",
        "Persistent data per user (localStorage)"
    ]),
    ("Technology Stack", [
        "Frontend: React.js (Hooks: useState, useEffect)",
        "Styling: Advanced CSS3, animations, responsive",
        "Storage: Browser localStorage",
        "Typography: Inter (Google Fonts)"
    ]),
    ("Multi-User System", [
        "Dynamic add user and safe remove",
        "Active-user highlight and switch",
        "Per-user storage keys: expenseTrackerEntries_{user}",
        "Saves current user selection across sessions"
    ]),
    ("Expense Management", [
        "Type: Income/Expense, Category, Description, Amount",
        "Color-coded list and summary cards",
        "Delete entry action with confirmation UX",
        "Date auto-captured (locale-based)"
    ]),
    ("Data Persistence", [
        "Robust load/save with error handling",
        "Guards against undefined/null JSON",
        "Auto-saves on entries change",
        "Users list + current user saved"
    ]),
    ("Responsive Design", [
        "Grid + flex layouts adapt across breakpoints",
        "Touch-friendly controls & readable sizes",
        "Accessible focus states and reduced-motion support"
    ]),
    ("Animations & UI", [
        "Subtle fades, slides, and hover transforms",
        "Consistent spacing, shadows, and radii",
        "Clean minimal palette with accent gradients"
    ]),
    ("Code Structure", [
        "App.js: state, handlers, effects, rendering",
        "App.css: variables, sections, media queries",
        "index.js / index.html: app bootstrap",
        "package.json: scripts and dependencies"
    ]),
    ("Roadmap", [
        "Auth + cloud sync",
        "Charts/analytics",
        "PWA + offline",
        "Export/Import data, theming"
    ]),
    ("Thank You", [
        "Email: your@email.com",
        "GitHub: github.com/yourhandle",
        "Live Demo / Portfolio: link here"
    ])
]

def add_bullets(slide, title, bullets):
    slide.shapes.title.text = title
    body = slide.placeholders[12].text_frame
    body.clear()
    for i, b in enumerate(bullets):
        p = body.add_paragraph() if i > 0 else body.paragraphs
        p.text = b
        p.font.name = "Calibri"
        p.font.size = Pt(22)
        p.font.color.rgb = RGBColor(44, 62, 80)

prs = Presentation()
for t, b in slides:
    s = prs.slides.add_slide(prs.slide_layouts[12])  # Title & Content
    add_bullets(s, t, b)

prs.save("Modern_Expense_Tracker_Presentation.pptx")
print("Created Modern_Expense_Tracker_Presentation.pptx")
