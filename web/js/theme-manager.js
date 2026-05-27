// ========================================
// Theme Manager
// Handles light/dark theme switching with persistence
// ========================================

class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.init();
    }

    init() {
        // Load saved theme or use system preference
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme) {
            this.currentTheme = savedTheme;
        } else if (systemPrefersDark) {
            this.currentTheme = 'dark';
        }

        this.applyTheme(this.currentTheme);

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.currentTheme = theme;

        // Update any theme-aware components
        this.updateThemeUI();
    }

    setTheme(theme) {
        this.applyTheme(theme);
        localStorage.setItem('theme', theme);

        // Trigger custom event for components that need to react
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    getTheme() {
        return this.currentTheme;
    }

    updateThemeUI() {
        // Update any UI elements that need theme-specific updates
        const themeToggleBtns = document.querySelectorAll('.theme-toggle');
        themeToggleBtns.forEach(btn => {
            const isDark = this.currentTheme === 'dark';
            btn.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`);
        });
    }
}

// Create global theme manager instance
const themeManager = new ThemeManager();

// Expose theme toggle function globally
window.toggleTheme = () => themeManager.toggleTheme();

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { themeManager };
}
