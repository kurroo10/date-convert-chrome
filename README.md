# Date Converter Pro

A modern, sleek Chrome extension for converting dates and times between LOCAL and UTC timezones with multiple output formats and a beautiful Catppuccin dark theme.

## Features

🎨 **Modern UI**: Beautiful Catppuccin Mocha dark theme with smooth animations  
🔄 **Bidirectional Conversion**: Convert between LOCAL ↔ UTC effortlessly  
📅 **Advanced Date Picker**: Choose between text input or Flatpickr calendar with time selection  
📋 **Multiple Formats**: Output in 8+ popular formats in side-by-side grid layout:
- ISO 8601 (2025-01-15T14:30:00.000Z)
- Unix Timestamp (1737039000)
- Unix Milliseconds (1737039000000)
- RFC 2822 (Wed, 15 Jan 2025 14:30:00 GMT)
- Human Readable (Wednesday, January 15, 2025 at 2:30 PM)
- Relative Time (in 3 months)
- Custom Format (2025-01-15 14:30:00)
- JSON Format

📝 **Smart History**: Automatically saves your last 20 conversions  
⌚ **Enhanced Timezone Support**: Detailed timezone list with UTC offsets (e.g., Asia/Jakarta UTC+7)  
⌨️ **Keyboard Shortcuts**: Power user shortcuts for efficiency  
📱 **Large Interface**: Optimized 800x700px popup with side-by-side results display  
🔧 **Third-party Integration**: Uses Flatpickr for advanced date/time selection

## Installation

### Load as Unpacked Extension (Development)

1. **Download the Extension**:
   - Clone or download this repository
   - Extract to a folder on your computer

2. **Open Chrome Extensions**:
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)

3. **Load Extension**:
   - Click "Load unpacked"
   - Select the `dateConvert` folder
   - The extension should now appear in your toolbar

### Chrome Web Store (Coming Soon)
The extension will be published to the Chrome Web Store for easy installation.

## Usage

### Basic Conversion

1. **Click the extension icon** in your toolbar to open the popup
2. **Choose conversion mode**: LOCAL → UTC or UTC → LOCAL  
3. **Select input method**: Text field or calendar picker
4. **Enter your date/time**:
   - Text: `2025-01-15 14:30:00`, `Jan 15, 2025 2:30 PM`, `1737039000`, etc.
   - Calendar: Use the date and time pickers
5. **View results**: All formats appear automatically with individual copy buttons

### Quick Actions

- **Preset Buttons**: Click "Now", "Today", "Yesterday", or "Tomorrow" for instant conversion
- **Copy Individual Format**: Click the "Copy" button next to any format
- **Copy All Formats**: Click "Copy All" to copy all formats at once
- **History**: Click the history toggle to view and reuse previous conversions

### Keyboard Shortcuts

- **Alt+D**: Open the extension popup
- **Ctrl+Shift+C**: Copy all formats to clipboard
- **Escape**: Clear all input fields (when popup is open)
- **Tab/Shift+Tab**: Navigate between fields

### Supported Input Formats

The extension intelligently parses various date formats:

- **ISO 8601**: `2025-01-15T14:30:00.000Z`
- **Unix Timestamps**: `1737039000` (seconds) or `1737039000000` (milliseconds)
- **US Format**: `01/15/2025 2:30 PM`
- **European Format**: `15/01/2025 14:30:00`
- **Natural Language**: `now`, `today`, `yesterday`, `tomorrow`
- **Relative Time**: `2 hours ago`, `in 3 days`, `1 week ago`
- **Custom Formats**: `2025-01-15 14:30:00`, `Jan 15, 2025`

### Timezone Support

Choose from expanded timezone list with UTC offsets:
- Auto Detect (Local Timezone)
- UTC (UTC+0)
- America/New_York (UTC-5/-4)
- America/Los_Angeles (UTC-8/-7)
- Europe/London (UTC+0/+1)
- Europe/Berlin (UTC+1/+2)
- Asia/Dubai (UTC+4)
- Asia/Jakarta (UTC+7)
- Asia/Shanghai (UTC+8)
- Asia/Tokyo (UTC+9)
- Australia/Sydney (UTC+10/+11)
- And more!

## Screenshots

> Note: Screenshots will be added once icons are created

## Technical Details

### Architecture
- **Manifest V3**: Uses the latest Chrome extension API
- **Modern JavaScript**: ES2020+ with classes and async/await
- **Modular Design**: Separate modules for conversion, storage, and UI
- **Local Storage**: All data stored locally using Chrome Storage API

### File Structure
```
dateConvert/
├── manifest.json          # Extension configuration
├── popup/
│   └── popup.html         # Main popup interface
├── scripts/
│   ├── dateConverter.js   # Core conversion logic
│   ├── storage.js         # Storage management
│   └── popup.js           # UI interaction handlers
├── styles/
│   └── popup.css          # Catppuccin theme styling
├── icons/                 # Extension icons (16x16 to 128x128)
└── README.md             # This file
```

### Privacy
- **No External Requests**: All processing happens locally
- **No Data Collection**: Your conversions and preferences stay on your device
- **Chrome Storage Only**: Uses Chrome's secure local storage API

## Development

### Requirements
- Node.js (for development tools, optional)
- Chrome browser for testing

### Building
The extension is ready to use without any build process. For development with Tailwind CSS:

```bash
npm install
npm run build-css-prod
```

### Contributing
Contributions are welcome! Please feel free to submit pull requests or open issues.

## Changelog

### Version 1.0.0 (Current)
- Initial release with core functionality
- Bidirectional LOCAL ↔ UTC conversion
- 8 output formats with individual copy buttons
- Text and calendar input modes
- History with 20-item storage
- Timezone selection
- Catppuccin dark theme
- Keyboard shortcuts
- Responsive design

## License

This project is open source. Feel free to use, modify, and distribute.

## Support

If you encounter any issues or have feature requests:
1. Check the browser console for error messages
2. Ensure you're using a supported Chrome version (90+)
3. Try disabling other extensions to rule out conflicts
4. Clear the extension's storage and reload

## Roadmap

Future enhancements planned:
- [ ] Light theme option
- [ ] Custom format templates
- [ ] Export/import settings
- [ ] Additional timezone support
- [ ] Date calculation features
- [ ] Batch conversion support
- [ ] Chrome Web Store publication

---

**Date Converter Pro** - Making date conversion simple, fast, and beautiful. ⏰