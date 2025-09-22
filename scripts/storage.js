/**
 * Date Converter Pro - Storage Management
 * Handles Chrome storage API integration for history and user preferences
 */

class StorageManager {
    constructor() {
        this.storageKeys = {
            HISTORY: 'dateConverter_history',
            PREFERENCES: 'dateConverter_preferences',
            THEME: 'dateConverter_theme'
        };
        
        this.defaultPreferences = {
            defaultTimezone: 'auto',
            defaultMode: 'local-to-utc',
            maxHistoryItems: 20,
            autoSave: true,
            showRelativeTime: true,
            preferredFormats: ['iso', 'unix', 'human', 'relative']
        };
        
        this.maxHistoryItems = 20;
    }

    /**
     * Initialize storage with default values
     */
    async init() {
        try {
            const preferences = await this.getPreferences();
            if (!preferences || Object.keys(preferences).length === 0) {
                await this.savePreferences(this.defaultPreferences);
            }
        } catch (error) {
            console.error('Failed to initialize storage:', error);
        }
    }

    /**
     * Save conversion to history
     */
    async saveConversion(conversionData) {
        try {
            const history = await this.getHistory();
            const newEntry = {
                id: this.generateId(),
                timestamp: new Date().toISOString(),
                input: conversionData.input,
                mode: conversionData.mode,
                timezone: conversionData.timezone,
                outputDate: conversionData.outputDate,
                formats: conversionData.formats
            };

            // Add to beginning of array
            history.unshift(newEntry);
            
            // Keep only the latest maxHistoryItems
            const trimmedHistory = history.slice(0, this.maxHistoryItems);
            
            await chrome.storage.local.set({
                [this.storageKeys.HISTORY]: trimmedHistory
            });

            return newEntry;
        } catch (error) {
            console.error('Failed to save conversion:', error);
            throw new Error('Failed to save conversion to history');
        }
    }

    /**
     * Get conversion history
     */
    async getHistory() {
        try {
            const result = await chrome.storage.local.get([this.storageKeys.HISTORY]);
            return result[this.storageKeys.HISTORY] || [];
        } catch (error) {
            console.error('Failed to get history:', error);
            return [];
        }
    }

    /**
     * Clear all conversion history
     */
    async clearHistory() {
        try {
            await chrome.storage.local.set({
                [this.storageKeys.HISTORY]: []
            });
            return true;
        } catch (error) {
            console.error('Failed to clear history:', error);
            throw new Error('Failed to clear history');
        }
    }

    /**
     * Remove specific history item
     */
    async removeHistoryItem(itemId) {
        try {
            const history = await this.getHistory();
            const filteredHistory = history.filter(item => item.id !== itemId);
            
            await chrome.storage.local.set({
                [this.storageKeys.HISTORY]: filteredHistory
            });
            
            return true;
        } catch (error) {
            console.error('Failed to remove history item:', error);
            throw new Error('Failed to remove history item');
        }
    }

    /**
     * Save user preferences
     */
    async savePreferences(preferences) {
        try {
            const currentPrefs = await this.getPreferences();
            const updatedPrefs = { ...currentPrefs, ...preferences };
            
            await chrome.storage.local.set({
                [this.storageKeys.PREFERENCES]: updatedPrefs
            });
            
            return updatedPrefs;
        } catch (error) {
            console.error('Failed to save preferences:', error);
            throw new Error('Failed to save preferences');
        }
    }

    /**
     * Get user preferences
     */
    async getPreferences() {
        try {
            const result = await chrome.storage.local.get([this.storageKeys.PREFERENCES]);
            return result[this.storageKeys.PREFERENCES] || this.defaultPreferences;
        } catch (error) {
            console.error('Failed to get preferences:', error);
            return this.defaultPreferences;
        }
    }

    /**
     * Reset preferences to defaults
     */
    async resetPreferences() {
        try {
            await chrome.storage.local.set({
                [this.storageKeys.PREFERENCES]: this.defaultPreferences
            });
            return this.defaultPreferences;
        } catch (error) {
            console.error('Failed to reset preferences:', error);
            throw new Error('Failed to reset preferences');
        }
    }

    /**
     * Save theme preference
     */
    async saveTheme(theme) {
        try {
            await chrome.storage.local.set({
                [this.storageKeys.THEME]: theme
            });
            return theme;
        } catch (error) {
            console.error('Failed to save theme:', error);
            throw new Error('Failed to save theme preference');
        }
    }

    /**
     * Get theme preference
     */
    async getTheme() {
        try {
            const result = await chrome.storage.local.get([this.storageKeys.THEME]);
            return result[this.storageKeys.THEME] || 'dark';
        } catch (error) {
            console.error('Failed to get theme:', error);
            return 'dark';
        }
    }

    /**
     * Get storage usage statistics
     */
    async getStorageStats() {
        try {
            const all = await chrome.storage.local.get(null);
            const stats = {
                totalItems: Object.keys(all).length,
                historyItems: 0,
                storageUsed: 0
            };

            // Calculate approximate storage usage
            const dataString = JSON.stringify(all);
            stats.storageUsed = new Blob([dataString]).size;

            // Count history items
            if (all[this.storageKeys.HISTORY]) {
                stats.historyItems = all[this.storageKeys.HISTORY].length;
            }

            return stats;
        } catch (error) {
            console.error('Failed to get storage stats:', error);
            return {
                totalItems: 0,
                historyItems: 0,
                storageUsed: 0
            };
        }
    }

    /**
     * Export all data for backup
     */
    async exportData() {
        try {
            const history = await this.getHistory();
            const preferences = await this.getPreferences();
            const theme = await this.getTheme();
            
            const exportData = {
                version: '1.0.0',
                exportDate: new Date().toISOString(),
                data: {
                    history,
                    preferences,
                    theme
                }
            };
            
            return exportData;
        } catch (error) {
            console.error('Failed to export data:', error);
            throw new Error('Failed to export data');
        }
    }

    /**
     * Import data from backup
     */
    async importData(importData) {
        try {
            if (!importData || !importData.data) {
                throw new Error('Invalid import data format');
            }

            const { history, preferences, theme } = importData.data;
            
            if (history) {
                await chrome.storage.local.set({
                    [this.storageKeys.HISTORY]: history.slice(0, this.maxHistoryItems)
                });
            }
            
            if (preferences) {
                await this.savePreferences(preferences);
            }
            
            if (theme) {
                await this.saveTheme(theme);
            }
            
            return true;
        } catch (error) {
            console.error('Failed to import data:', error);
            throw new Error('Failed to import data: ' + error.message);
        }
    }

    /**
     * Clear all stored data
     */
    async clearAllData() {
        try {
            await chrome.storage.local.clear();
            await this.init(); // Reinitialize with defaults
            return true;
        } catch (error) {
            console.error('Failed to clear all data:', error);
            throw new Error('Failed to clear all data');
        }
    }

    /**
     * Search history by input text
     */
    async searchHistory(query) {
        try {
            const history = await this.getHistory();
            const lowerQuery = query.toLowerCase();
            
            return history.filter(item => 
                item.input.toLowerCase().includes(lowerQuery) ||
                item.mode.includes(lowerQuery) ||
                item.timezone.toLowerCase().includes(lowerQuery)
            );
        } catch (error) {
            console.error('Failed to search history:', error);
            return [];
        }
    }

    /**
     * Get recent conversions (last N items)
     */
    async getRecentConversions(count = 5) {
        try {
            const history = await this.getHistory();
            return history.slice(0, count);
        } catch (error) {
            console.error('Failed to get recent conversions:', error);
            return [];
        }
    }

    /**
     * Get conversion statistics
     */
    async getConversionStats() {
        try {
            const history = await this.getHistory();
            const stats = {
                totalConversions: history.length,
                mostUsedMode: null,
                mostUsedTimezone: null,
                averagePerDay: 0,
                modeBreakdown: {},
                timezoneBreakdown: {}
            };

            if (history.length === 0) {
                return stats;
            }

            // Count modes and timezones
            history.forEach(item => {
                stats.modeBreakdown[item.mode] = (stats.modeBreakdown[item.mode] || 0) + 1;
                stats.timezoneBreakdown[item.timezone] = (stats.timezoneBreakdown[item.timezone] || 0) + 1;
            });

            // Find most used
            stats.mostUsedMode = Object.keys(stats.modeBreakdown).reduce((a, b) => 
                stats.modeBreakdown[a] > stats.modeBreakdown[b] ? a : b
            );
            
            stats.mostUsedTimezone = Object.keys(stats.timezoneBreakdown).reduce((a, b) => 
                stats.timezoneBreakdown[a] > stats.timezoneBreakdown[b] ? a : b
            );

            // Calculate average per day
            if (history.length > 0) {
                const firstConversion = new Date(history[history.length - 1].timestamp);
                const lastConversion = new Date(history[0].timestamp);
                const daysDiff = Math.max(1, Math.ceil((lastConversion - firstConversion) / (1000 * 60 * 60 * 24)));
                stats.averagePerDay = Math.round((history.length / daysDiff) * 100) / 100;
            }

            return stats;
        } catch (error) {
            console.error('Failed to get conversion stats:', error);
            return {
                totalConversions: 0,
                mostUsedMode: null,
                mostUsedTimezone: null,
                averagePerDay: 0,
                modeBreakdown: {},
                timezoneBreakdown: {}
            };
        }
    }

    /**
     * Listen for storage changes
     */
    onStorageChange(callback) {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
            chrome.storage.onChanged.addListener((changes, namespace) => {
                if (namespace === 'local') {
                    callback(changes);
                }
            });
        }
    }

    /**
     * Generate unique ID for history items
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Format history item for display
     */
    formatHistoryItem(item) {
        const date = new Date(item.timestamp);
        const timeAgo = this.getTimeAgo(date);
        
        return {
            ...item,
            displayTime: timeAgo,
            displayDate: date.toLocaleDateString(),
            displayInput: item.input.length > 30 ? item.input.substring(0, 30) + '...' : item.input
        };
    }

    /**
     * Get human-readable time ago string
     */
    getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffSeconds = Math.floor(diffMs / 1000);
        const diffMinutes = Math.floor(diffSeconds / 60);
        const diffHours = Math.floor(diffMinutes / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffSeconds < 60) {
            return 'just now';
        } else if (diffMinutes < 60) {
            return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
        } else if (diffDays < 7) {
            return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
}

// Export for use in popup.js
if (typeof window !== 'undefined') {
    window.StorageManager = StorageManager;
}