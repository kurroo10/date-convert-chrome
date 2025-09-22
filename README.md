# Date Converter Chrome Extension

A modern, sleek Chrome extension for converting dates and times between LOCAL and UTC timezones with multiple output formats and a beautiful Catppuccin dark theme.

## Features

- **Dual Conversion Modes**:
  - LOCAL → UTC
  - UTC → LOCAL
- **Multiple Input Methods**:
  - Text input with flexible parsing
  - Calendar picker with time selection (Tempus Dominus)
- **Timezone Support**:
  - Auto-detect local timezone
  - 15+ common IANA timezones
- **Rich Output Formats**:
  - ISO 8601
  - Unix timestamps
  - Human-readable formats
  - Programming language formats (JavaScript, Python, SQL)
- **History Tracking**:
  - Save recent conversions
  - Quick load from history
- **Preset Buttons**:
  - Now
  - Today 00:00
  - Yesterday
  - Tomorrow
- **Responsive Design**:
  - Works in narrow popup
  - Tabbed interface
- **Keyboard Shortcuts**:
  - `Ctrl+C` to copy focused format
  - `Ctrl+Shift+C` to copy all formats
  - `Esc` to clear inputs

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select the `build` directory

## Development

### Prerequisites

- Node.js (v14 or higher)

### Setup

```bash
npm install
```

### Build

```bash
# Minify CSS/JS
npm run minify-all

# Full build (minify + copy to build/)
npm run build
```

### Directory Structure

```
├── build/          # Production-ready extension
├── popup/          # HTML popup UI
├── scripts/        # JavaScript logic
├── styles/         # CSS styling
├── lib/            # Third-party libraries
├── icons/          # Extension icons
├── manifest.json   # Chrome extension manifest
└── package.json    # Build scripts and dependencies
```

## Libraries Used

- [Tempus Dominus](https://getdatepicker.com/) - Date/time picker
- [Day.js](https://day.js.org/) - Date manipulation
- [Bootstrap](https://getbootstrap.com/) - CSS framework
- [Font Awesome](https://fontawesome.com/) - Icons

## License

MIT

## Author

Created by Culz
