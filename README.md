# df.js - Data Formatting JavaScript Library

A lightweight, vanilla JavaScript library for displaying and manipulating data in multiple views (grid, list, table) with built-in search, filter, sort, and pagination features. No dependencies required!

## 🚀 Features

- **Multiple View Modes**: Display data as cards (grid), list items, or table
- **Search**: Real-time search with fuzzy matching support
- **Filtering**: Dynamic category-based filtering
- **Sorting**: Click-to-sort functionality for any data column
- **Pagination**: Built-in pagination for large datasets
- **Dark Mode**: System-aware dark mode with manual toggle
- **RSS Reader**: Bonus RSS feed reader implementation
- **Zero Dependencies**: Pure vanilla JavaScript - no jQuery or other libraries needed
- **Responsive Design**: Mobile-friendly layouts that adapt to screen size
- **Lightweight**: Under 20KB unminified

## 📦 Installation

Simply include the CSS and JavaScript files in your HTML:

```html
<link rel="stylesheet" href="css/style.css" />
<script src="js/df.js"></script>
```

## 🔧 Basic Usage

### 1. HTML Structure

Add the required container elements to your HTML:

```html
<div id="df-wrapper">
  <div id="df-search"></div>
  <div id="df-filter"></div>
  <div id="df-sort"></div>
  <div id="df-grid"></div>
  <div id="df-list"></div>
  <div id="df-table"></div>
  <div id="df-paginator"></div>
</div>
```

### 2. Data Format

Prepare your data as an array of JavaScript objects:

```javascript
const data = [
  {
    Model: "Fireblade",
    Capacity: 1000,
    Power: 175,
    Abs: true,
    Category: "Sport"
  },
  {
    Model: "Blackbird",
    Capacity: 1100,
    Power: 165,
    Abs: false,
    Category: "SportTourer"
  }
  // ... more items
];
```

### 3. Configuration

Configure df.js parameters in your script:

```javascript
// Required: Set your data source
const dfData = data;

// Optional: Configure features (all enabled by default)
const dfSetFeatures = ["search", "filter", "sort", "paginator"];

// Optional: Set available views (first is default)
const dfSetViews = ["grid", "list", "table"];

// Optional: Set filter key
const dfSetFilter = "Category";

// Optional: Set default sort
const dfSetSort = { key: "Power", dir: "desc" };

// Optional: Pagination settings
const dfMaxCards = 10;  // Cards per page in grid view
const dfMaxLines = 10;  // Rows per page in table/list view

// Optional: Fuzzy search sensitivity (1-5, higher = more fuzzy)
const dfFuzzySensitivity = 2;
```

## 🎨 Customization

### Dark Mode

df.js includes automatic dark mode support that:
- Detects system preferences
- Allows manual toggle via button
- Persists user preference in localStorage

### Custom Templates (Coming Soon)

Future versions will support custom templates for cards and list items:

```javascript
const dfCardTemplate = {
  photo: "assets/photos/",
  title: "Model",
  subtitle: "Category",
  content: "Power",
  custom: "<span>Custom HTML</span>",
  button: "View Details"
};
```

## 📱 Responsive Design

The library automatically adjusts layouts based on screen size:
- **Mobile** (<600px): Single column layout
- **Tablet/Desktop** (≥600px): Two-column layout for controls

## 🎯 API Methods

### Public Functions

- `dfSearch()` - Triggers search based on input value
- `dfFilter(key, value)` - Filters data by specified key/value
- `dfSort(key)` - Sorts data by specified key (toggles direction)
- `dfPage(action)` - Navigate pages ('first', 'prev', 'next', 'last')
- `dfGridView()` - Switch to grid view
- `dfListView()` - Switch to list view
- `dfTableView()` - Switch to table view
- `toggleDarkMode()` - Toggle dark mode on/off

### Helper Functions

- `isFeatureEnabled(feature)` - Check if a feature is enabled
- `isViewEnabled(view)` - Check if a view mode is enabled
- `fuzzyMatch(source, target)` - Fuzzy string matching

## 📋 Examples

### Basic Example

See `index.html` for a complete working example with motorcycle data.

### RSS Reader Example

Check out `rss.html` for an implementation of df.js as an RSS feed reader with:
- Multiple feed support
- Feed management (add/remove)
- Article filtering by source
- Date-based sorting

## 🛠️ Development

### Project Structure

```
dfjs/
├── assets/          # Images and icons
├── css/
│   └── style.css    # All styles
├── js/
│   └── df.js        # Main library
├── db.js            # Sample data
├── index.html       # Basic example
├── rss.html         # RSS reader example
├── rss.js           # RSS reader logic
└── CLAUDE.md        # AI assistant guidelines
```

### Code Style

- 2-space indentation
- camelCase for variables/functions
- Prefix library variables with `df`
- Use feature detection for optional features
- No external dependencies

### Testing

Currently, testing is done by opening the HTML files in a browser. Future versions may include automated tests.

## 🐛 Known Issues

- Search functionality may need refinement for complex queries
- Table view sort indicators need consistent updates
- Pagination state could be preserved when switching views

## 🚧 Roadmap

- [ ] Custom templates for cards and lists
- [ ] Export functionality (CSV, JSON)
- [ ] Advanced filtering (multiple filters, custom operators)
- [ ] Keyboard navigation support
- [ ] Touch gestures for mobile
- [ ] NPM package distribution
- [ ] TypeScript definitions
- [ ] Unit tests

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 👏 Acknowledgments

- Inspired by the need for a simple, dependency-free data display library
- Dark mode implementation inspired by modern web best practices
- Fuzzy search algorithm based on Levenshtein distance

## 📧 Contact

For questions, issues, or suggestions, please open an issue on GitHub.

---

Made with ❤️ using vanilla JavaScript