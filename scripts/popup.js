/**
 * Date Converter Pro - Main Popup Script
 * Handles all user interactions and coordinates between components
 */

class DateConverterPopup {
    constructor() {
        this.converter = new DateConverter();
        this.storage = new StorageManager();
        this.currentMode = 'local-to-utc';
        this.currentTimezone = 'auto';
        this.currentInputMode = 'text';
        this.isInitialized = false;
        
        // DOM elements cache
        this.elements = {};
        
        // Flatpickr instance
        this.flatpickrInstance = null;
        
        // Debounce timer for input processing
        this.inputDebounceTimer = null;
        this.debounceDelay = 300;
        
        // Toast timeout tracking
        this.toastTimeouts = new Set();
    }

    /**
     * Initialize the popup
     */
    async init() {
        try {
            this.showLoading(true);
            
            // Cache DOM elements
            this.cacheElements();
            // Sort timezone options alphabetically (after elements are cached)
            this.sortTimezoneOptions();
            
            // Initialize storage
            await this.storage.init();
            
            // Load saved preferences
            await this.loadPreferences();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Load history
            await this.loadHistory();
            
            // Initialize with current date if no input
            this.setCurrentDateTime();
            
            this.isInitialized = true;
            this.showLoading(false);
            
            // Focus on input
            this.elements.textInput?.focus();
            
        } catch (error) {
            console.error('Failed to initialize popup:', error);
            this.showToast('Failed to initialize extension', 'error');
            this.showLoading(false);
        }
    }

    /**
     * Sort timezone dropdown options alphabetically by label, keeping
     * 'Auto Detect' first and 'UTC' second.
     */
    sortTimezoneOptions() {
        const select = this.elements.timezoneSelect;
        if (!select) return;

        // Preserve selection to reapply after sorting if needed
        const prevValue = select.value;

        const options = Array.from(select.options);
        const autoOpt = options.find(o => o.value === 'auto');
        const utcOpt = options.find(o => o.value === 'UTC');
        const rest = options.filter(o => o !== autoOpt && o !== utcOpt);

        rest.sort((a, b) => a.text.localeCompare(b.text));

        // Rebuild options
        select.innerHTML = '';
        if (autoOpt) select.appendChild(autoOpt);
        if (utcOpt) select.appendChild(utcOpt);
        rest.forEach(o => select.appendChild(o));

        // Re-apply previous selection if present
        if (prevValue) select.value = prevValue;
    }

    /**
     * Cache frequently used DOM elements
     */
    cacheElements() {
        const selectors = {
            // Input elements
            textInput: '#textInput',
            flatpickrInput: '#flatpickrInput',
            timezoneSelect: '#timezoneSelect',
            
            // Mode controls
            localToUtc: '#localToUtc',
            utcToLocal: '#utcToLocal',
            textModeBtn: '#textModeBtn',
            calendarModeBtn: '#calendarModeBtn',
            
            // Input sections
            textInputSection: '#textInputSection',
            calendarInputSection: '#calendarInputSection',
            
            // Output
            outputFormats: '#outputFormats',
            copyAllBtn: '#copyAllBtn',
            
            // Tab navigation
            converterTabBtn: '#converterTabBtn',
            historyTabBtn: '#historyTabBtn',
            converterTab: '#converterTab',
            historyTab: '#historyTab',
            
            // History
            historyContent: '#historyContent',
            clearHistoryBtn: '#clearHistoryBtn',
            historySection: '#historySection',
            
            // Preset buttons
            presetBtns: '.preset-btn',
            
            // Loading and toast
            loadingOverlay: '#loadingOverlay',
            toastContainer: '#toastContainer',
            
            // Theme toggle
            themeToggle: '#themeToggle'
        };

        for (const [key, selector] of Object.entries(selectors)) {
            if (selector.startsWith('.')) {
                this.elements[key] = document.querySelectorAll(selector);
            } else {
                this.elements[key] = document.querySelector(selector);
            }
        }
    }

    /**
     * Set up all event listeners
     */
    setupEventListeners() {
        // Initialize Tempus Dominus (Bootstrap) dropdown picker
        this.initializeTempusDominus();
        
        // Input mode toggle
        this.elements.textModeBtn?.addEventListener('click', () => this.setInputMode('text'));
        this.elements.calendarModeBtn?.addEventListener('click', () => this.setInputMode('calendar'));
        
        // Mode selection
        this.elements.localToUtc?.addEventListener('change', () => this.setConversionMode('local-to-utc'));
        this.elements.utcToLocal?.addEventListener('change', () => this.setConversionMode('utc-to-local'));
        
        // Timezone selection
        this.elements.timezoneSelect?.addEventListener('change', (e) => this.setTimezone(e.target.value));
        
        // Input events
        this.elements.textInput?.addEventListener('input', (e) => this.handleTextInput(e.target.value));
        
        // Preset buttons
        this.elements.presetBtns?.forEach(btn => {
            btn.addEventListener('click', (e) => this.handlePreset(e.target.dataset.preset));
        });
        
        // Copy all button
        this.elements.copyAllBtn?.addEventListener('click', () => this.copyAllFormats());
        
        // Tab navigation
        this.elements.converterTabBtn?.addEventListener('click', () => this.switchTab('converter'));
        this.elements.historyTabBtn?.addEventListener('click', () => this.switchTab('history'));
        
        // History actions
        this.elements.clearHistoryBtn?.addEventListener('click', () => this.clearHistory());
        
        // Theme toggle
        this.elements.themeToggle?.addEventListener('click', () => this.toggleTheme());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    /**
     * Initialize Flatpickr date/time picker
     */
    initializeFlatpickr() { /* deprecated - flatpickr removed */ }

    /**
     * Initialize Tempus Dominus (Bootstrap) as dropdown picker
     */
    initializeTempusDominus() {
        try {
            const input = document.getElementById('tdInput');
            const group = document.getElementById('tdGroup');
            if (!input || !group || typeof tempusDominus === 'undefined') return;

            const options = {
                allowInputToggle: true,
                localization: {
                    hourCycle: 'h23'
                },
                display: {
                    components: {
                        calendar: true,
                        clock: true,
                        seconds: true
                    },
                    buttons: {
                        today: true,
                        clear: true,
                        close: true
                    },
                    sideBySide: true,
                },
                useCurrent: true,
                container: document.body
            };

            // Initialize on the group so the toggle button targeting the group works correctly
            this.tdInstance = new tempusDominus.TempusDominus(group, options);

            // Change event wiring
            group.addEventListener('change.td', (e) => {
                try {
                    const luxonDt = e?.detail?.date || e?.date; // support different event shapes
                    const jsDate = luxonDt?.toJSDate ? luxonDt.toJSDate() : (luxonDt ? new Date(luxonDt) : null);
                    if (jsDate instanceof Date && !isNaN(jsDate)) {
                        this.handleCalendarInput(jsDate);
                    }
                } catch (err) {
                    console.warn('TD change handler error:', err);
                }
            });

            // Ensure toolbar icons render without external fonts
            const refreshIcons = () => this.customizeTDIcons();
            group.addEventListener('show.td', refreshIcons);
            // Also try immediately (in case it is already shown)
            setTimeout(refreshIcons, 0);
        } catch (error) {
            console.warn('Failed to initialize Tempus Dominus:', error);
        }
    }

    /**
     * Replace Tempus Dominus toolbar icons with inline SVGs (no icon font required)
     */
    customizeTDIcons() {
        try {
            const widget = document.querySelector('.tempus-dominus-widget.show') || document.querySelector('.tempus-dominus-widget');
            if (!widget) return;

            const icons = {
                previous: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>',
                next: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>',
                today: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M9 14l2 2 4-4"/></svg>',
                clear: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>',
                close: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
                time: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>',
                date: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
                up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>',
                down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>'
            };

            const setBtnIcon = (action, svg) => {
                const btn = widget.querySelector(`[data-action="${action}"]`);
                if (btn) {
                    btn.innerHTML = svg;
                }
            };

            ['previous','next','today','clear','close','time','date','up','down'].forEach(key => setBtnIcon(key, icons[key]));

            // Also replace any FA placeholders by class name to be robust
            const classMap = new Map([
                ['fa-chevron-left', icons.previous],
                ['fa-angle-left', icons.previous],
                ['fa-chevron-right', icons.next],
                ['fa-angle-right', icons.next],
                ['fa-calendar', icons.date],
                ['fa-calendar-days', icons.date],
                ['fa-calendar-day', icons.today],
                ['fa-clock', icons.time],
                ['fa-xmark', icons.close],
                ['fa-times', icons.close],
                ['fa-trash', icons.clear],
                ['fa-chevron-up', icons.up],
                ['fa-angle-up', icons.up],
                ['fa-chevron-down', icons.down],
                ['fa-angle-down', icons.down],
            ]);

            widget.querySelectorAll('i, span').forEach(el => {
                for (const cls of el.classList) {
                    const svg = classMap.get(cls);
                    if (svg) {
                        el.outerHTML = svg;
                        break;
                    }
                }
            });
        } catch (err) {
            console.warn('Failed to customize TD icons:', err);
        }
    }

    /**
     * Apply additional Catppuccin styling to Flatpickr
     */
    applyFlatpickrStyling(instance) {
        // Additional styling can be applied here if needed
        const calendar = instance.calendarContainer;
        if (calendar) {
            calendar.style.fontFamily = "'Segoe UI', system-ui, sans-serif";
        }
    }

    /**
     * Load user preferences
     */
    async loadPreferences() {
        try {
            const preferences = await this.storage.getPreferences();
            
            // Set timezone
            if (preferences.defaultTimezone && this.elements.timezoneSelect) {
                this.elements.timezoneSelect.value = preferences.defaultTimezone;
                this.currentTimezone = preferences.defaultTimezone;
            }
            
            // Set mode
            if (preferences.defaultMode) {
                this.currentMode = preferences.defaultMode;
                const modeElement = preferences.defaultMode === 'local-to-utc' 
                    ? this.elements.localToUtc 
                    : this.elements.utcToLocal;
                if (modeElement) modeElement.checked = true;
            }
            
        } catch (error) {
            console.error('Failed to load preferences:', error);
        }
    }

    /**
     * Set input mode (text or calendar)
     */
    setInputMode(mode) {
        this.currentInputMode = mode;
        
        // Update button states
        this.elements.textModeBtn?.classList.toggle('active', mode === 'text');
        this.elements.calendarModeBtn?.classList.toggle('active', mode === 'calendar');
        
        // Show/hide input sections
        this.elements.textInputSection?.classList.toggle('active', mode === 'text');
        this.elements.calendarInputSection?.classList.toggle('active', mode === 'calendar');
        
        // Focus appropriate input
        if (mode === 'text') {
            this.elements.textInput?.focus();
            // Close dropdown if open
            if (this.tdInstance && this.tdInstance.hide) {
                try { this.tdInstance.hide(); } catch {}
            }
        } else {
            document.getElementById('tdInput')?.focus();
            // Open the dropdown calendar to make it visible immediately
            if (this.tdInstance && this.tdInstance.show) {
                try { this.tdInstance.show(); } catch {}
            }
        }
        
        // Trigger conversion if there's existing input
        if (mode === 'calendar') {
            this.handleCalendarInput();
        } else {
            this.handleTextInput(this.elements.textInput?.value || '');
        }
    }

    /**
     * Set conversion mode
     */
    setConversionMode(mode) {
        this.currentMode = mode;
        this.triggerConversion();
        
        // Save preference
        this.storage.savePreferences({ defaultMode: mode });
    }

    /**
     * Set timezone
     */
    setTimezone(timezone) {
        this.currentTimezone = timezone;
        this.triggerConversion();
        
        // Save preference
        this.storage.savePreferences({ defaultTimezone: timezone });
    }

    /**
     * Handle text input changes
     */
    handleTextInput(value) {
        // Clear existing timer
        if (this.inputDebounceTimer) {
            clearTimeout(this.inputDebounceTimer);
        }
        
        // Debounce the conversion
        this.inputDebounceTimer = setTimeout(() => {
            this.processInput(value);
        }, this.debounceDelay);
    }

    /**
     * Handle calendar input changes
     */
    handleCalendarInput(selectedDate) {
        if (selectedDate instanceof Date) {
            // Convert Date object to ISO string for processing
            const dateTimeString = selectedDate.toISOString();
            this.processInput(dateTimeString);
        } else if (this.tdInstance) {
            // Fallback: get current value from Tempus Dominus
            const last = this.tdInstance.dates?.lastPicked || this.tdInstance.viewDate;
            const jsDate = last?.toJSDate ? last.toJSDate() : null;
            if (jsDate) this.processInput(jsDate.toISOString());
        }
    }

    /**
     * Handle preset button clicks
     */
    handlePreset(preset) {
        const presets = this.converter.getPresets();
        const presetDate = presets[preset];
        
        if (presetDate) {
            // Update inputs based on current mode
            if (this.currentInputMode === 'text') {
                this.elements.textInput.value = presetDate.toISOString();
            } else if (this.tdInstance) {
                // Set Tempus Dominus value from JS Date
                try {
                    const dt = tempusDominus.DateTime.convert(presetDate);
                    this.tdInstance.dates.setValue(dt);
                } catch {}
            }
            
            this.processInput(presetDate.toISOString());
        }
    }

    /**
     * Process input and perform conversion
     */
    async processInput(input) {
        if (!input || !input.trim()) {
            this.clearOutputs();
            return;
        }

        try {
            this.showLoading(true);
            
            let convertedDate;
            
            // Perform conversion based on mode
            if (this.currentMode === 'local-to-utc') {
                convertedDate = this.converter.convertLocalToUTC(input, this.currentTimezone);
            } else {
                convertedDate = this.converter.convertUTCToLocal(input, this.currentTimezone);
            }
            
            // Generate all formats
            const formats = this.converter.generateFormats(convertedDate);
            
            // Display results
            this.displayFormats(formats);
            
            // Save to history
            await this.saveToHistory({
                input: input.trim(),
                mode: this.currentMode,
                timezone: this.currentTimezone,
                outputDate: convertedDate.toISOString(),
                formats: formats
            });
            
        } catch (error) {
            console.error('Conversion error:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }

    /**
     * Trigger conversion with current input
     */
    triggerConversion() {
        if (this.currentInputMode === 'text') {
            const value = this.elements.textInput?.value;
            if (value) this.processInput(value);
        } else {
            this.handleCalendarInput();
        }
    }

    /**
     * Display conversion formats
     */
    displayFormats(formats) {
        const container = this.elements.outputFormats;
        if (!container) return;
        
        container.innerHTML = '';
        
        for (const [key, format] of Object.entries(formats)) {
            const card = this.createFormatCard(key, format);
            container.appendChild(card);
        }
    }

    /**
     * Create format card element
     */
    createFormatCard(key, format) {
        const card = document.createElement('div');
        card.className = 'format-card';
        
        card.innerHTML = `
            <div class="format-header">
                <span class="format-name" style="color: ${format.color}">${format.name}</span>
                <button class="copy-btn" data-format="${key}" data-value="${format.value}">
                    Copy
                </button>
            </div>
            <div class="format-value" data-format="${key}">${format.value}</div>
        `;
        
        // Add copy functionality
        const copyBtn = card.querySelector('.copy-btn');
        copyBtn.addEventListener('click', () => this.copyFormat(format.value, format.name));
        
        // Add click to select functionality
        const valueDiv = card.querySelector('.format-value');
        valueDiv.addEventListener('click', () => this.selectText(valueDiv));
        
        return card;
    }

    /**
     * Copy format value to clipboard
     */
    async copyFormat(value, formatName) {
        try {
            await navigator.clipboard.writeText(value);
            this.showToast(`${formatName} copied!`, 'success');
        } catch (error) {
            console.error('Copy failed:', error);
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }

    /**
     * Copy all formats to clipboard
     */
    async copyAllFormats() {
        const formatElements = document.querySelectorAll('.format-value');
        if (formatElements.length === 0) return;
        
        try {
            const allFormats = Array.from(formatElements).map(el => {
                const formatName = el.parentElement.querySelector('.format-name').textContent;
                return `${formatName}: ${el.textContent}`;
            }).join('\n');
            
            await navigator.clipboard.writeText(allFormats);
            this.showToast('All formats copied!', 'success');
        } catch (error) {
            console.error('Copy all failed:', error);
            this.showToast('Failed to copy all formats', 'error');
        }
    }

    /**
     * Select text in element
     */
    selectText(element) {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(element);
        selection.removeAllRanges();
        selection.addRange(range);
    }

    /**
     * Save conversion to history
     */
    async saveToHistory(conversionData) {
        try {
            const preferences = await this.storage.getPreferences();
            if (preferences.autoSave !== false) {
                await this.storage.saveConversion(conversionData);
                await this.updateHistoryDisplay();
            }
        } catch (error) {
            console.error('Failed to save to history:', error);
        }
    }

    /**
     * Load and display history
     */
    async loadHistory() {
        await this.updateHistoryDisplay();
    }

    /**
     * Update history display
     */
    async updateHistoryDisplay() {
        try {
            const history = await this.storage.getHistory();
            const container = this.elements.historyContent;
            if (!container) return;
            
            if (history.length === 0) {
                container.innerHTML = '<div class="history-empty">No conversion history yet</div>';
                return;
            }
            
            container.innerHTML = history.slice(0, 10).map(item => {
                const formatted = this.storage.formatHistoryItem(item);
                return `
                    <div class="history-item" data-item-id="${item.id}">
                        <div class="history-item-date">${formatted.displayTime}</div>
                        <div class="history-item-conversion">
                            <strong>${formatted.displayInput}</strong>
                            <br><small>${item.mode === 'local-to-utc' ? 'LOCAL → UTC' : 'UTC → LOCAL'}</small>
                        </div>
                    </div>
                `;
            }).join('');
            
            // Add click handlers for history items
            container.querySelectorAll('.history-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    const itemId = e.currentTarget.dataset.itemId;
                    this.loadHistoryItem(itemId);
                });
            });
            
        } catch (error) {
            console.error('Failed to update history display:', error);
        }
    }

    /**
     * Load history item into inputs
     */
    async loadHistoryItem(itemId) {
        try {
            const history = await this.storage.getHistory();
            const item = history.find(h => h.id === itemId);
            
            if (item) {
                // First switch to the converter tab
                this.switchTab('converter');
                
                // Set mode and timezone
                this.setConversionMode(item.mode);
                this.setTimezone(item.timezone);
                
                // Update UI
                document.querySelector(`input[value="${item.mode}"]`)?.click();
                if (this.elements.timezoneSelect) {
                    this.elements.timezoneSelect.value = item.timezone;
                }
                
                // Set input
                if (this.currentInputMode === 'text') {
                    this.elements.textInput.value = item.input;
                } else {
                    const date = new Date(item.input);
                    const dateStr = date.toISOString().split('T')[0];
                    const timeStr = date.toTimeString().split(' ')[0];
                    
                    if (this.elements.dateInput) this.elements.dateInput.value = dateStr;
                    if (this.elements.timeInput) this.elements.timeInput.value = timeStr;
                    
                    // Update Tempus Dominus if it exists
                    if (this.tdInstance && window.tempusDominus?.DateTime) {
                        try {
                            const dt = tempusDominus.DateTime.convert(date);
                            this.tdInstance.dates.setValue(dt);
                        } catch {}
                    }
                }
                
                // Process the input
                this.processInput(item.input);
                
                this.showToast('History item loaded', 'info');
            }
        } catch (error) {
            console.error('Failed to load history item:', error);
            this.showToast('Failed to load history item', 'error');
        }
    }

    /**
     * Switch between tabs
     */
    switchTab(tabName) {
        // Update tab buttons
        this.elements.converterTabBtn?.classList.toggle('active', tabName === 'converter');
        this.elements.historyTabBtn?.classList.toggle('active', tabName === 'history');
        
        // Update tab content
        this.elements.converterTab?.classList.toggle('active', tabName === 'converter');
        this.elements.historyTab?.classList.toggle('active', tabName === 'history');
        
        // If switching to history tab, refresh the history display
        if (tabName === 'history') {
            this.updateHistoryDisplay();
        }
    }

    /**
     * Clear all history
     */
    async clearHistory() {
        if (confirm('Are you sure you want to clear all conversion history?')) {
            try {
                await this.storage.clearHistory();
                await this.updateHistoryDisplay();
                this.showToast('History cleared', 'info');
            } catch (error) {
                console.error('Failed to clear history:', error);
                this.showToast('Failed to clear history', 'error');
            }
        }
    }

    /**
     * Set current date and time
     */
    setCurrentDateTime() {
        const now = new Date();
        
        if (this.currentInputMode === 'calendar') {
            if (this.tdInstance && window.tempusDominus?.DateTime) {
                try {
                    const dt = tempusDominus.DateTime.convert(now);
                    this.tdInstance.dates.setValue(dt);
                } catch {}
            }
        }
    }

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(e) {
        // Escape - Clear inputs
        if (e.key === 'Escape') {
            this.clearInputs();
            return;
        }
        
        // Ctrl+Shift+C - Copy all formats
        if (e.ctrlKey && e.shiftKey && e.key === 'C') {
            e.preventDefault();
            this.copyAllFormats();
            return;
        }
        
        // Ctrl+C - Copy focused format (if any format is selected)
        if (e.ctrlKey && e.key === 'c' && !e.shiftKey) {
            const selectedFormat = document.querySelector('.format-value:focus');
            if (selectedFormat) {
                e.preventDefault();
                const value = selectedFormat.textContent;
                const formatName = selectedFormat.parentElement.querySelector('.format-name').textContent;
                this.copyFormat(value, formatName);
            }
        }
    }

    /**
     * Handle clicks outside of history section
     * Note: No longer needed with tabbed interface
     */

    /**
     * Clear all inputs
     */
    clearInputs() {
        if (this.elements.textInput) this.elements.textInput.value = '';
        if (this.tdInstance && this.tdInstance.dates) {
            try { this.tdInstance.dates.clear(); } catch {}
        }
        this.clearOutputs();
    }

    /**
     * Clear output displays
     */
    clearOutputs() {
        if (this.elements.outputFormats) {
            this.elements.outputFormats.innerHTML = '';
        }
    }

    /**
     * Show error message
     */
    showError(message) {
        this.showToast(message, 'error');
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info', duration = 3000) {
        const container = this.elements.toastContainer;
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        const timeout = setTimeout(() => {
            toast.remove();
            this.toastTimeouts.delete(timeout);
        }, duration);
        
        this.toastTimeouts.add(timeout);
    }

    /**
     * Show/hide loading overlay
     */
    showLoading(show) {
        const overlay = this.elements.loadingOverlay;
        if (overlay) {
            overlay.classList.toggle('show', show);
        }
    }

    /**
     * Toggle theme (placeholder for future implementation)
     */
    async toggleTheme() {
        // This could be implemented to switch between themes
        // For now, just show a toast
        this.showToast('Theme toggle coming soon!', 'info');
    }

    /**
     * Clean up resources
     */
    destroy() {
        // Clear any pending timeouts
        if (this.inputDebounceTimer) {
            clearTimeout(this.inputDebounceTimer);
        }
        
        // Dispose Tempus Dominus instance
        if (this.tdInstance && this.tdInstance.dispose) {
            try { this.tdInstance.dispose(); } catch {}
            this.tdInstance = null;
        }
        
        this.toastTimeouts.forEach(timeout => clearTimeout(timeout));
        this.toastTimeouts.clear();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const popup = new DateConverterPopup();
    popup.init();
    
    // Store reference for cleanup
    window.dateConverterPopup = popup;
});

// Cleanup on unload
window.addEventListener('beforeunload', () => {
    if (window.dateConverterPopup) {
        window.dateConverterPopup.destroy();
    }
});