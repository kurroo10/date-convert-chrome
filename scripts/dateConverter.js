/**
 * Date Converter Pro - Core Conversion Logic
 * Handles bidirectional date/time conversion between LOCAL and UTC
 * with support for multiple input/output formats
 * Using Day.js for consistent timezone handling
 */

class DateConverter {
    constructor() {
        // Initialize Day.js plugins
        dayjs.extend(window.dayjs_plugin_utc)
        dayjs.extend(window.dayjs_plugin_timezone)
        
        this.supportedFormats = [
            {
                name: 'ISO 8601',
                key: 'iso',
                description: 'International standard format',
                generator: (date) => dayjs(date).toISOString(),
                color: '#89b4fa' // ctp-blue
            },
            {
                name: 'Unix Timestamp',
                key: 'unix',
                description: 'Seconds since epoch',
                generator: (date) => dayjs(date).unix().toString(),
                color: '#a6e3a1' // ctp-green
            },
            {
                name: 'Unix Milliseconds',
                key: 'unixMs',
                description: 'Milliseconds since epoch',
                generator: (date) => dayjs(date).valueOf().toString(),
                color: '#94e2d5' // ctp-teal
            },
            {
                name: 'RFC 2822',
                key: 'rfc2822',
                description: 'Email standard format',
                generator: (date) => dayjs(date).toDate().toUTCString(),
                color: '#cba6f7' // ctp-mauve
            },
            {
                name: 'Human Readable',
                key: 'human',
                description: 'Easy to read format',
                generator: (date) => {
                    // Use Day.js for consistent formatting
                    return dayjs(date).format('dddd, MMMM D, YYYY [at] h:mm A z');
                },
                color: '#f9e2af' // ctp-yellow
            },
            {
                name: 'Relative Time',
                key: 'relative',
                description: 'Time relative to now',
                generator: (date) => this.getRelativeTime(date),
                color: '#fab387' // ctp-peach
            },
            {
                name: 'Custom Format',
                key: 'custom',
                description: 'YYYY-MM-DD HH:mm:ss',
                generator: (date) => this.formatCustom(date),
                color: '#f5c2e7' // ctp-pink
            },
            {
                name: 'JSON Format',
                key: 'json',
                description: 'JSON serializable format',
                generator: (date) => {
                    // Use Day.js for consistent ISO string generation
                    return JSON.stringify(dayjs(date).toISOString());
                },
                color: '#b4befe' // ctp-lavender
            }
        ];
    }

    /**
     * Parse various date formats into a Day.js object
     */
    parseDate(input, timezone = 'auto') {
        if (!input || typeof input !== 'string') {
            throw new Error('Invalid input: Please provide a valid date string');
        }

        const trimmedInput = input.trim();
        
        // Try different parsing strategies
        let parsedDate = null;
        let parseError = null;

        try {
            // Try parsing as Unix timestamp (seconds or milliseconds)
            const num = parseInt(trimmedInput, 10);
            if (!isNaN(num)) {
                // Detect if it's seconds or milliseconds
                if (num > 946684800 && num < 32503680000) {
                    // Likely seconds
                    parsedDate = dayjs.unix(num);
                } else if (num > 946684800000 && num < 32503680000000) {
                    // Likely milliseconds
                    parsedDate = dayjs(num);
                }
            }
            
            // If not a timestamp, try ISO format
            if (!parsedDate || !parsedDate.isValid()) {
                parsedDate = dayjs(trimmedInput);
            }
            
            // Try relative time expressions if still not valid
            if (!parsedDate.isValid()) {
                parsedDate = this.parseRelative(trimmedInput);
            }
            
            // If still not valid, throw error
            if (!parsedDate || !parsedDate.isValid()) {
                throw new Error(`Unable to parse date: "${input}". Please check the format and try again.`);
            }
            
            // Apply timezone if specified
            if (timezone !== 'auto' && timezone !== 'UTC') {
                parsedDate = parsedDate.tz(timezone);
            }
            
            return parsedDate;
            
        } catch (error) {
            throw new Error(`Unable to parse date: "${input}". ${error.message}`);
        }
    }

    /**
     * Parse relative time expressions
     */
    parseRelative(input) {
        const now = dayjs();
        const lowerInput = input.toLowerCase();

        // Handle "now"
        if (lowerInput === 'now') {
            return now;
        }

        // Handle "today", "yesterday", "tomorrow"
        if (lowerInput === 'today') {
            return dayjs().startOf('day');
        }

        if (lowerInput === 'yesterday') {
            return dayjs().subtract(1, 'day').startOf('day');
        }

        if (lowerInput === 'tomorrow') {
            return dayjs().add(1, 'day').startOf('day');
        }

        // Handle relative expressions like "2 hours ago", "in 3 days"
        const relativeRegex = /^(in\s+)?(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+(ago)?$/i;
        const match = input.match(relativeRegex);

        if (match) {
            const [, inPrefix, amount, unit, agoSuffix] = match;
            const multiplier = (inPrefix && !agoSuffix) ? 1 : -1;
            const quantity = parseInt(amount, 10) * multiplier;

            switch (unit.toLowerCase()) {
                case 'second':
                    return now.add(quantity, 'second');
                case 'minute':
                    return now.add(quantity, 'minute');
                case 'hour':
                    return now.add(quantity, 'hour');
                case 'day':
                    return now.add(quantity, 'day');
                case 'week':
                    return now.add(quantity, 'week');
                case 'month':
                    return now.add(quantity, 'month');
                case 'year':
                    return now.add(quantity, 'year');
            }
        }

        return null;
    }

    /**
     * Convert LOCAL to UTC
     */
    convertLocalToUTC(input, timezone = 'auto') {
        const localDate = this.parseDate(input, timezone);
        
        // If timezone is specified and not 'auto', adjust accordingly
        if (timezone !== 'auto') {
            return localDate.utc().toDate();
        }
        
        // For 'auto', assume input is in local timezone
        return dayjs(localDate).utc().toDate();
    }

    /**
     * Convert UTC to LOCAL
     */
    convertUTCToLocal(input, timezone = 'auto') {
        // Parse as UTC
        const utcDate = dayjs.utc(this.parseDate(input, 'UTC'));
        
        // If timezone is specified and not 'auto', adjust accordingly
        if (timezone !== 'auto') {
            return utcDate.tz(timezone).toDate();
        }
        
        // For 'auto', convert to local timezone
        return utcDate.local().toDate();
    }

    /**
     * Generate all supported output formats for a date
     */
    generateFormats(date) {
        // Convert to Day.js object if it's a Date object
        const dayjsDate = dayjs.isDayjs(date) ? date : dayjs(date);
        const formats = {};
        
        for (const format of this.supportedFormats) {
            try {
                formats[format.key] = {
                    name: format.name,
                    value: format.generator(dayjsDate),
                    description: format.description,
                    color: format.color
                };
            } catch (error) {
                formats[format.key] = {
                    name: format.name,
                    value: `Error: ${error.message}`,
                    description: format.description,
                    color: '#f38ba8' // ctp-red for errors
                };
            }
        }
        
        return formats;
    }

    /**
     * Get relative time string
     */
    getRelativeTime(date) {
        const dayjsDate = dayjs.isDayjs(date) ? date : dayjs(date);
        const now = dayjs();
        
        const diffMs = dayjsDate.valueOf() - now.valueOf();
        const diffSeconds = Math.floor(Math.abs(diffMs) / 1000);
        const diffMinutes = Math.floor(diffSeconds / 60);
        const diffHours = Math.floor(diffMinutes / 60);
        const diffDays = Math.floor(diffHours / 24);
        const diffWeeks = Math.floor(diffDays / 7);
        const diffMonths = Math.floor(diffDays / 30);
        const diffYears = Math.floor(diffDays / 365);

        const future = diffMs > 0;
        const prefix = future ? 'in ' : '';
        const suffix = future ? '' : ' ago';

        if (diffSeconds < 60) {
            return diffSeconds === 0 ? 'now' : `${prefix}${diffSeconds} second${diffSeconds !== 1 ? 's' : ''}${suffix}`;
        } else if (diffMinutes < 60) {
            return `${prefix}${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''}${suffix}`;
        } else if (diffHours < 24) {
            return `${prefix}${diffHours} hour${diffHours !== 1 ? 's' : ''}${suffix}`;
        } else if (diffDays < 7) {
            return `${prefix}${diffDays} day${diffDays !== 1 ? 's' : ''}${suffix}`;
        } else if (diffWeeks < 4) {
            return `${prefix}${diffWeeks} week${diffWeeks !== 1 ? 's' : ''}${suffix}`;
        } else if (diffMonths < 12) {
            return `${prefix}${diffMonths} month${diffMonths !== 1 ? 's' : ''}${suffix}`;
        } else {
            return `${prefix}${diffYears} year${diffYears !== 1 ? 's' : ''}${suffix}`;
        }
    }

    /**
     * Format date in custom YYYY-MM-DD HH:mm:ss format
     */
    formatCustom(date) {
        const dayjsDate = dayjs.isDayjs(date) ? date : dayjs(date);
        return dayjsDate.format('YYYY-MM-DD HH:mm:ss');
    }

    /**
     * Validate date input
     */
    isValidDate(date) {
        return dayjs(date).isValid();
    }

    /**
     * Get current date for preset functions
     */
    getCurrentDate() {
        return new Date();
    }

    /**
     * Get date presets
     */
    getPresets() {
        const now = new Date();
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);
        
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        
        return {
            now: now,
            today: today,
            yesterday: yesterday,
            tomorrow: tomorrow
        };
    }
}

// Export for use in popup.js
if (typeof window !== 'undefined') {
    window.DateConverter = DateConverter;
}