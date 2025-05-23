# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build/Lint/Test Commands
- No specific build process required - static JavaScript files
- Test: Open `index.html` in a browser to view changes
- Lint: Use ESLint with `npx eslint js/*.js`

## Code Style Guidelines
- **Formatting**: 2-space indentation, semicolons at end of statements
- **Naming**: camelCase for variables/functions, PascalCase for constants
- **Variables**: Prefix variables with `df` for library-specific variables
- **DOM Access**: Use getElementById/querySelector, not jQuery
- **Features**: Use feature detection with helper functions like `isFeatureEnabled`
- **Error Handling**: Use console.log for debugging messages
- **Dark Mode**: Support dark mode via CSS classes and localStorage

## Project Structure
- `js/df.js` - Main data formatting library
- `css/style.css` - Styling for components
- `db.js` - Sample data source
- `index.html` - Example implementation