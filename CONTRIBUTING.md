# Contributing to df.js

First off, thank you for considering contributing to df.js! It's people like you that make df.js such a great tool.

## Code of Conduct

By participating in this project, you are expected to uphold our Code of Conduct (see CODE_OF_CONDUCT.md).

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

* **Use a clear and descriptive title** for the issue to identify the problem.
* **Describe the exact steps which reproduce the problem** in as many details as possible.
* **Provide specific examples to demonstrate the steps**. Include links to files or GitHub projects, or copy/pasteable snippets.
* **Describe the behavior you observed after following the steps** and point out what exactly is the problem with that behavior.
* **Explain which behavior you expected to see instead and why.**
* **Include screenshots and animated GIFs** if possible.
* **Include browser information** (Chrome, Firefox, Safari, etc.) and version.

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

* **Use a clear and descriptive title** for the issue to identify the suggestion.
* **Provide a step-by-step description of the suggested enhancement** in as many details as possible.
* **Provide specific examples to demonstrate the steps**.
* **Describe the current behavior** and **explain which behavior you expected to see instead** and why.
* **Explain why this enhancement would be useful** to most df.js users.

### Pull Requests

* Fill in the required template
* Do not include issue numbers in the PR title
* Follow the JavaScript styleguide (see below)
* Include thoughtfully-worded, well-structured tests when applicable
* Document new code
* End all files with a newline

## Styleguides

### JavaScript Styleguide

* Use 2 spaces for indentation (no tabs)
* Use camelCase for variable and function names
* Prefix df.js specific variables with `df`
* Use semicolons at the end of statements
* Use single quotes for strings (except to avoid escaping)
* No trailing whitespace
* Add spaces around operators (e.g., `x = 1 + 2`, not `x=1+2`)
* Place opening braces on the same line as the statement
* Use strict equality checks (`===` and `!==`)
* Avoid global variables whenever possible

Example:
```javascript
function dfCalculateTotal(items) {
  let total = 0;
  
  for (let i = 0; i < items.length; i++) {
    if (items[i].active === true) {
      total += items[i].value;
    }
  }
  
  return total;
}
```

### Git Commit Messages

* Use the present tense ("Add feature" not "Added feature")
* Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
* Limit the first line to 72 characters or less
* Reference issues and pull requests liberally after the first line
* Consider starting the commit message with an applicable emoji:
    * 🎨 `:art:` when improving the format/structure of the code
    * 🐛 `:bug:` when fixing a bug
    * 🔥 `:fire:` when removing code or files
    * 📝 `:memo:` when writing docs
    * 🚀 `:rocket:` when improving performance
    * ✨ `:sparkles:` when adding a new feature

### Documentation Styleguide

* Use Markdown for documentation
* Reference functions and variables in backticks: \`dfSort()\`
* Include code examples when explaining features
* Keep line length to 80 characters when possible

## Development Process

1. Fork the repo and create your branch from `main`
2. Make your changes in your fork
3. If you've added code that should be tested, add tests
4. Ensure your code follows the styleguide
5. Make sure your code lints (if applicable)
6. Issue your pull request!

## Project Structure

When contributing, please maintain the existing project structure:

```
dfjs/
├── assets/          # Images and static assets
├── css/            # Stylesheets
├── js/             # JavaScript source files
├── examples/       # Example implementations
└── tests/          # Test files (future)
```

## Testing

Currently, testing is manual via browser. When adding features:

1. Test in multiple browsers (Chrome, Firefox, Safari, Edge)
2. Test with different data sizes (10, 100, 1000+ items)
3. Test all view modes (grid, list, table)
4. Test with all features enabled and disabled
5. Test responsive behavior on different screen sizes

## Any Questions?

Feel free to open an issue with the "question" tag if you need any clarification!

Thank you for your contributions! 🎉