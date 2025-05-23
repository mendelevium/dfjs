// BUG : Search
// Filter - btn active vs btn
// paginator
// fuzzy filter (search)
// dark mode

let dfNewData = "";
let dfDir = {};
let dfCurrentPage = 0;  // Current page for pagination
let dfTotalPages = 1;   // Total number of pages

// Dark Mode functionality
let darkMode = false;
let prefersDarkMode = false;

// Function to toggle dark mode
function toggleDarkMode() {
    darkMode = !darkMode;
    updateDarkMode();
    saveUserPreference();
}

// Function to update the UI based on dark mode setting
function updateDarkMode() {
    const button = document.getElementById('theme-toggle-btn');
    
    if (darkMode) {
        document.body.classList.add('dark-mode');
        button.innerHTML = '<i class="fa fa-sun-o"></i>';
    } else {
        document.body.classList.remove('dark-mode');
        button.innerHTML = '<i class="fa fa-moon-o"></i>';
    }
}

// Function to save user preference
function saveUserPreference() {
    if (darkMode === prefersDarkMode) {
        // If user's choice matches system preference, we can clear the setting
        localStorage.removeItem('darkMode');
    } else {
        // Save user's explicit choice
        localStorage.setItem('darkMode', darkMode ? 'true' : 'false');
    }
}

// Function to detect system preference for dark mode
function detectSystemPreference() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        prefersDarkMode = true;
        console.log('System prefers dark mode');
    } else {
        prefersDarkMode = false;
        console.log('System prefers light mode');
    }
    
    // Watch for changes in system preference
    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
            prefersDarkMode = event.matches;
            console.log('System preference changed to:', prefersDarkMode ? 'dark' : 'light');
            
            // If user hasn't set a preference, follow system
            if (localStorage.getItem('darkMode') === null) {
                darkMode = prefersDarkMode;
                updateDarkMode();
            }
        });
    }
}

// Initialize dark mode
function initializeDarkMode() {
    detectSystemPreference();
    
    // Check for user preference in localStorage
    const storedPreference = localStorage.getItem('darkMode');
    if (storedPreference !== null) {
        darkMode = storedPreference === 'true';
    } else {
        // If no stored preference, use system preference
        darkMode = prefersDarkMode;
    }
    
    updateDarkMode();
}

// Helper function to check if a feature is enabled
function isFeatureEnabled(feature) {
    if (typeof dfSetFeatures === 'undefined') return true;
    return dfSetFeatures.includes(feature);
}

// Helper function to check if a view is enabled
function isViewEnabled(view) {
    if (typeof dfSetViews === 'undefined') return true;
    return dfSetViews.includes(view);
}

// Helper function to get the default view
function getDefaultView() {
    if (typeof dfSetViews !== 'undefined' && dfSetViews.length > 0) {
        return dfSetViews[0];
    }
    return "grid"; // Default to grid if not specified
}

// Helper function to get the default sort direction
function getDefaultSortDirection() {
    if (typeof dfSetSort !== 'undefined') {
        // If dfSetSort is a string, it should be 'asc' or 'desc'
        if (typeof dfSetSort === 'string') {
            return dfSetSort.toLowerCase();
        }
        // If dfSetSort is an object with a key property, use the value
        else if (typeof dfSetSort === 'object' && dfSetSort !== null) {
            if (typeof dfSetSort.dir !== 'undefined') {
                return dfSetSort.dir.toLowerCase();
            }
        }
    }
    return "asc"; // Default to ascending if not specified
}

// Pagination functions
function getCurrentViewMode() {
    if (document.getElementById("df-grid").style.display != "none") {
        return "grid";
    } else if (document.getElementById("df-list").style.display != "none") {
        return "list";
    } else if (document.getElementById("df-table").style.display != "none") {
        return "table";
    } else {
        return getDefaultView();  // Default to the first view in dfSetViews
    }
}

function getItemsPerPage() {
    const viewMode = getCurrentViewMode();
    
    if (viewMode === "grid") {
        return typeof dfMaxCards !== 'undefined' ? dfMaxCards : 4;
    } else {
        return typeof dfMaxLines !== 'undefined' ? dfMaxLines : 3;
    }
}

function updateTotalPages(dataLength) {
    const itemsPerPage = getItemsPerPage();
    dfTotalPages = Math.ceil(dataLength / itemsPerPage);
    if (dfTotalPages === 0) dfTotalPages = 1;  // Ensure at least one page
    
    // Adjust current page if needed
    if (dfCurrentPage >= dfTotalPages) {
        dfCurrentPage = dfTotalPages - 1;
    }
}

function updatePaginationStatus() {
    // Update the pagination status text
    const paginatorStatus = document.getElementById("df-paginator-status");
    if (paginatorStatus) {
        paginatorStatus.textContent = `Page ${dfCurrentPage + 1} of ${dfTotalPages}`;
    }
    
    // Update button states (disabled/enabled)
    const firstPageBtn = document.querySelector('.btn[data-action="first-page"]');
    const prevPageBtn = document.querySelector('.btn[data-action="prev-page"]');
    const nextPageBtn = document.querySelector('.btn[data-action="next-page"]');
    const lastPageBtn = document.querySelector('.btn[data-action="last-page"]');
    
    if (firstPageBtn && prevPageBtn) {
        firstPageBtn.disabled = dfCurrentPage === 0;
        prevPageBtn.disabled = dfCurrentPage === 0;
        firstPageBtn.classList.toggle('disabled', dfCurrentPage === 0);
        prevPageBtn.classList.toggle('disabled', dfCurrentPage === 0);
    }
    
    if (nextPageBtn && lastPageBtn) {
        nextPageBtn.disabled = dfCurrentPage >= dfTotalPages - 1;
        lastPageBtn.disabled = dfCurrentPage >= dfTotalPages - 1;
        nextPageBtn.classList.toggle('disabled', dfCurrentPage >= dfTotalPages - 1);
        lastPageBtn.classList.toggle('disabled', dfCurrentPage >= dfTotalPages - 1);
    }
}

function dfPage(action) {
    switch (action) {
        case 'first':
            dfCurrentPage = 0;
            break;
        case 'prev':
            if (dfCurrentPage > 0) dfCurrentPage--;
            break;
        case 'next':
            if (dfCurrentPage < dfTotalPages - 1) dfCurrentPage++;
            break;
        case 'last':
            dfCurrentPage = dfTotalPages - 1;
            break;
    }
    
    dfRefresh(dfNewData);
}

function getPaginatedData(data) {
    if (!data || data.length === 0) return [];
    
    const itemsPerPage = getItemsPerPage();
    const startIndex = dfCurrentPage * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, data.length);
    
    return data.slice(startIndex, endIndex);
}

function dfRefresh(data) {
    if (data === "") dfNewData = dfData; 
    
    // Update pagination info
    updateTotalPages(dfNewData.length);
    
    // Get paginated data
    const paginatedData = getPaginatedData(dfNewData);
    
    if (document.getElementById("df-grid").style.display != "none" ) {
        dfMakeGrid(paginatedData);
    } else if (document.getElementById("df-list").style.display != "none") {
        dfMakeList(paginatedData);
    } else if (document.getElementById("df-table").style.display != "none") {
        dfMakeTable(paginatedData);
    } else {
        // Set the default view based on dfSetViews
        let activeView = getDefaultView();
        if (activeView === "grid") {
            document.getElementById("df-grid").style.display = "grid";
            document.getElementById("df-list").style.display = "none";
            document.getElementById("df-table").style.display = "none";
            dfMakeGrid(paginatedData);
        } else if (activeView === "list") {
            document.getElementById("df-grid").style.display = "none";
            document.getElementById("df-list").style.display = "grid";
            document.getElementById("df-table").style.display = "none";
            dfMakeList(paginatedData);
        } else if (activeView === "table") {
            document.getElementById("df-grid").style.display = "none";
            document.getElementById("df-list").style.display = "none";
            document.getElementById("df-table").style.display = "grid";
            dfMakeTable(paginatedData);
        }
    }
    
    // Update pagination controls if the feature is enabled
    if (isFeatureEnabled("paginator")) {
        updatePaginationStatus();
    }
}

function dfSearch(){
    let input = document.getElementById("df-srch");
    let searchText = input.value.toLowerCase();
    
    // If search text is empty, show all data
    if (searchText.trim() === "") {
        dfNewData = dfData;
        // Reset to first page when search is cleared
        dfCurrentPage = 0;
        dfRefresh(dfNewData);
        return;
    }
    
    // Use fuzzy search to find matching items
    dfNewData = fuzzySearch(dfData, searchText);
    
    // If no results found, show a message or handle empty state
    if (dfNewData.length === 0) {
        console.log("No results found for:", searchText);
    }
    
    // Reset to first page when search results change
    dfCurrentPage = 0;
    dfRefresh(dfNewData);
    
    // Reset filter buttons - remove active class from all, add to "All" button
    let filterContainer = document.getElementById("filterContainer");
    if (filterContainer) {
        let filterButtons = filterContainer.getElementsByClassName("fbtn");
        for (let i = 0; i < filterButtons.length; i++) {
            filterButtons[i].classList.remove("active");
            if (filterButtons[i].textContent === "All") {
                filterButtons[i].classList.add("active");
            }
        }
    }
}

// Levenshtein distance calculation for fuzzy matching
function levenshteinDistance(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    const matrix = [];

    // Initialize matrix
    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    // Fill in the rest of the matrix
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    matrix[i][j - 1] + 1,     // insertion
                    matrix[i - 1][j] + 1      // deletion
                );
            }
        }
    }

    return matrix[b.length][a.length];
}

// Check if two strings match with fuzzy matching
function fuzzyMatch(source, target) {
    // Convert to lowercase for case-insensitive comparison
    source = String(source).toLowerCase();
    target = String(target).toLowerCase();
    
    // For very short strings, be more strict
    if (target.length <= 3) {
        return target === source || source.includes(target);
    }
    
    // Check if the string contains the target (traditional search)
    if (source.includes(target)) {
        return true;
    }
    
    // Calculate Levenshtein distance for fuzzy matching
    const distance = levenshteinDistance(source, target);
    
    // Allow matching if the edit distance is less than or equal to the sensitivity parameter
    // Use a dynamic threshold based on string length if not configured
    const sensitivity = typeof dfFuzzySensitivity !== 'undefined' ? dfFuzzySensitivity : 2;
    const percentageThreshold = Math.min(sensitivity, Math.floor(target.length * 0.3));
    return distance <= percentageThreshold;
}

function fuzzySearch(items, searchText) {
    // If search text is empty or no items, return all items
    if (!searchText || !items || items.length === 0) {
        return items;
    }
    
    // Split search text into words for multi-term search
    let searchTerms = searchText.trim().toLowerCase().split(' ');
    
    // Filter items that match all search terms with fuzzy matching
    return items.filter(item => {
        // Convert all item values to lowercase strings for searching
        let searchableItem = {};
        for (let key in item) {
            searchableItem[key] = String(item[key]).toLowerCase();
        }
        
        // Check if all search terms are found in at least one property with fuzzy matching
        return searchTerms.every(term => {
            return Object.values(searchableItem).some(value => 
                fuzzyMatch(value, term)
            );
        });
    });
}

function dfFilter(key, value) {
    // Update active button state in filter container
    let btnContainer = document.getElementById("filterContainer");
    if (btnContainer) {
        let btns = btnContainer.getElementsByClassName("fbtn");
        for (let i = 0; i < btns.length; i++) {
            btns[i].classList.remove("active");
            // Check if this button corresponds to the selected filter
            if ((value === 'all' && btns[i].textContent === 'All') || 
                (btns[i].textContent === value)) {
                btns[i].classList.add("active");
            }
        }
    }

    if (value === 'all') {
        dfNewData = dfData;
    } else {
        // Apply fuzzy filter matching instead of strict equality
        dfNewData = dfData.filter(element => {
            const elementValue = String(element[key]).toLowerCase();
            const filterValue = String(value).toLowerCase();
            return fuzzyMatch(elementValue, filterValue);
        });
    }
    
    // Clear the search field when filter changes
    const searchInput = document.getElementById("df-srch");
    if (searchInput) {
        searchInput.value = "";
    }
    
    // Reset to first page when filter changes
    dfCurrentPage = 0;
    dfRefresh(dfNewData);
}

function dfSort(key) {
    if (dfNewData === "") dfNewData = dfData; 

    // Create direction for key if it doesn't exist     
    if (!(key in dfDir)) {
        // Use the default sort direction from dfSetSort
        dfDir[key] = getDefaultSortDirection();
    } else {
        // Toggle the direction if the key exists
        dfDir[key] = dfDir[key] === "asc" ? "desc" : "asc";
    }

    // Check if there's a custom sort function for this key
    if (dfDir[key] === "asc") {
        // check data type
        if (typeof dfNewData[0][key] === 'string') {
            // Fuzzy sort for strings - similar strings should be grouped together
            dfNewData.sort((a, b) => {
                const aVal = String(a[key]).toLowerCase();
                const bVal = String(b[key]).toLowerCase();
                
                // If strings are exactly equal, no need for fuzzy matching
                if (aVal === bVal) return 0;
                
                // Check for fuzzy matches
                if (fuzzyMatch(aVal, bVal)) {
                    // If they fuzzy match, sort by traditional compare for consistency
                    return aVal.localeCompare(bVal);
                }
                
                // Traditional string comparison for non-fuzzy matches
                return aVal.localeCompare(bVal);
            });
        } else {
            // numeric, boolean sort ascending
            dfNewData.sort((a, b) => a[key] - b[key]);
        }
    } else {
        // check data type
        if (typeof dfNewData[0][key] === 'string') {
            // Descending fuzzy sort for strings
            dfNewData.sort((a, b) => {
                const aVal = String(a[key]).toLowerCase();
                const bVal = String(b[key]).toLowerCase();
                
                // If strings are exactly equal, no need for fuzzy matching
                if (aVal === bVal) return 0;
                
                // Check for fuzzy matches
                if (fuzzyMatch(aVal, bVal)) {
                    // If they fuzzy match, sort by traditional compare for consistency
                    return bVal.localeCompare(aVal);
                }
                
                // Traditional string comparison for non-fuzzy matches
                return bVal.localeCompare(aVal);
            });
        } else {
            // numeric, boolean sort descending
            dfNewData.sort((b, a) => a[key] - b[key]);
        }
    }

    // Update sort indicator in the UI
    updateSortIndicator(key, dfDir[key]);
    
    dfRefresh(dfNewData);
}

// Helper function to update sort indicators in the UI
function updateSortIndicator(key, direction) {
    const table = document.querySelector('.df-table');
    if (table) {
        const headers = table.querySelectorAll('th');
        headers.forEach(header => {
            // Extract the column key from the header text
            const headerKey = header.textContent.trim().split(' ')[0];
            
            // Find the sort icon element
            const sortIcon = header.querySelector('.fa-sort, .fa-sort-asc, .fa-sort-desc');
            
            if (sortIcon) {
                // Reset all icons to default
                sortIcon.className = 'fa fa-fw fa-sort';
                
                // If this is the sorted column, update its icon
                if (headerKey === key) {
                    sortIcon.className = direction === 'asc' ? 
                        'fa fa-fw fa-sort-asc' : 
                        'fa fa-fw fa-sort-desc';
                }
            }
        });
    }
}

function dfGridView() {
    // Only run if grid view is enabled
    if (!isViewEnabled("grid")) return;
    
    // Update active button state in view container
    let btnContainer = document.getElementById("viewContainer");
    if (btnContainer) {
        let btns = btnContainer.getElementsByClassName("vbtn");
        for (let i = 0; i < btns.length; i++) {
            btns[i].classList.remove("active");
            // Find the grid view button by class or data attribute
            const isGridButton = btns[i].classList.contains("grid-view") || 
                               btns[i].getAttribute("data-view") === "grid";
            if (isGridButton) {
                btns[i].classList.add("active");
            }
        }
    }

    document.getElementById("df-grid").style.display = "grid";
    document.getElementById("df-list").style.display = "none";
    document.getElementById("df-table").style.display = "none";
    
    // Reset to first page when view changes (if items per page is different)
    dfCurrentPage = 0;
    dfRefresh(dfNewData);
}

function dfListView() {
    // Only run if list view is enabled
    if (!isViewEnabled("list")) return;
    
    // Update active button state in view container
    let btnContainer = document.getElementById("viewContainer");
    if (btnContainer) {
        let btns = btnContainer.getElementsByClassName("vbtn");
        for (let i = 0; i < btns.length; i++) {
            btns[i].classList.remove("active");
            // Find the list view button by class or data attribute
            const isListButton = btns[i].classList.contains("list-view") || 
                               btns[i].getAttribute("data-view") === "list";
            if (isListButton) {
                btns[i].classList.add("active");
            }
        }
    }

    document.getElementById("df-grid").style.display = "none";
    document.getElementById("df-list").style.display = "grid";
    document.getElementById("df-table").style.display = "none";
    
    // Reset to first page when view changes (if items per page is different)
    dfCurrentPage = 0;
    dfRefresh(dfNewData);
}

function dfTableView() {
    // Only run if table view is enabled
    if (!isViewEnabled("table")) return;
    
    // Update active button state in view container
    let btnContainer = document.getElementById("viewContainer");
    if (btnContainer) {
        let btns = btnContainer.getElementsByClassName("vbtn");
        for (let i = 0; i < btns.length; i++) {
            btns[i].classList.remove("active");
            // Find the table view button by class or data attribute
            const isTableButton = btns[i].classList.contains("table-view") || 
                                btns[i].getAttribute("data-view") === "table";
            if (isTableButton) {
                btns[i].classList.add("active");
            }
        }
    }

    document.getElementById("df-grid").style.display = "none";
    document.getElementById("df-list").style.display = "none";
    document.getElementById("df-table").style.display = "grid";
    
    // Reset to first page when view changes (if items per page is different)
    dfCurrentPage = 0;
    dfRefresh(dfNewData);
}

function dfMakeGrid(obj) {
    //dfMakeGrid
    let k = '';

    //k += '<div id="df-grid">';
    let j = obj.length;
    for (i = 0; i < j; i++) {
        k += '<div class="df-card">'
        k += '<img src="assets/dummy.jpg" alt="dummy">';
        k += '<div class="df-card-content">';
        k += '<h2>' + obj[i].Model + '</h2>';
        k += '<p>' + obj[i].Category + '</p>';
        k += '<p>' + obj[i].Power + '</p>';
        k += '<p>' + obj[i].Capacity + '</p>';
        k += '<p>' + obj[i].Abs + '</p>';
        k += '</div>';
        k += '</div>';
    }
    //k += '</div>';

    document.getElementById("df-grid").innerHTML = k;
    //$('#df-grig').replaceWith(k);
}

function dfMakeList(obj) {
    //dfMakeList
    let k = '';

    //k += '<div id="df-list">';
    let j = obj.length;
    for (i = 0; i < j; i++) {
        k += '<div class="df-list">'
        k += '<img src="assets/dummy.jpg" alt="dummy">';
        k += '<div class="df-list-content">';
        k += '<h2>' + obj[i].Model + '</h2>';
        k += '<p>' + obj[i].Category + '</p>';
        k += '<p>' + obj[i].Power + '</p>';
        k += '<p>' + obj[i].Capacity + '</p>';
        k += '<p>' + obj[i].Abs + '</p>';
        k += '</div>';
        k += '</div>';
    }
    //k += '</div>';

    document.getElementById("df-list").innerHTML = k;
    //$('#df-grig').replaceWith(k);
}

function dfMakeTable(obj) {
    //dfMakeTable
    let k = '';

    //k += '<div id="df-table">';
    k += '<table class="df-table">';
    k += '<thead>';
    k += '<tr>';

    let tableKeys = Object.keys(obj[0] || {});
    for(const key of tableKeys){
        // Use .fa-sort-asc or .fa-sort-desc based on the current sort direction for this key
        let iconClass = 'fa-sort';
        if (key in dfDir) {
            iconClass = dfDir[key] === 'asc' ? 'fa-sort-asc' : 'fa-sort-desc';
        }
        
        k += '<th onclick="dfSort(\'' + key + '\');">' + key + ' <i class="fa fa-fw ' + iconClass + '"></i></th>';
    }

    k += '</tr>';  // Fixed closing tag
    k += '</thead>';
    k += '<tbody>';
    
    let j = obj.length;
    for (i = 0; i < j; i++) {
        k += '<tr>';
        for(key of tableKeys){
            k += '<td>' + obj[i][key] + '</td>';
        }
        k += '</tr>';  // Fixed closing tag
    }

    k += '</tbody>';
    k += '</table>';
    //k += '</div>';
    
    document.getElementById("df-table").innerHTML = k;
    //$('#df-table').replaceWith(k);
}

function dfMakePaginator() {
    // Only create paginator if it's in enabled features
    if (!isFeatureEnabled("paginator")) {
        document.getElementById("df-paginator").innerHTML = "";
        return;
    }
    
    //dfMakePaginator
    let page = '';
    page += '<button class="btn" data-action="first-page" onclick="dfPage(\'first\')">\<\<</button>';
    page += '<button class="btn" data-action="prev-page" onclick="dfPage(\'prev\')">\<</button>';
    page += '<span id="df-paginator-status">Page 1 of 1</span>';
    page += '<button class="btn" data-action="next-page" onclick="dfPage(\'next\')">\></button>';
    page += '<button class="btn" data-action="last-page" onclick="dfPage(\'last\')">\>\></button>';
    
    document.getElementById("df-paginator").innerHTML = page;
}

// Function to initialize sorting if dfSetSort specifies a key to sort by
function initializeDefaultSort() {
    // Check if dfSetSort is defined
    if (typeof dfSetSort === 'object' && dfSetSort !== null && typeof dfSetSort.key !== 'undefined') {
        // If dfSetSort is an object with a key property, use it as initial sort
        const sortKey = dfSetSort.key;
        const sortDir = typeof dfSetSort.dir !== 'undefined' ? 
            dfSetSort.dir.toLowerCase() : 'asc';
            
        // Initialize the direction for this key
        dfDir[sortKey] = sortDir;
        
        // Sort the data
        if (sortDir === 'asc') {
            if (typeof dfData[0][sortKey] === 'string') {
                dfNewData.sort((a, b) => a[sortKey].localeCompare(b[sortKey]));
            } else {
                dfNewData.sort((a, b) => a[sortKey] - b[sortKey]);
            }
        } else {
            if (typeof dfData[0][sortKey] === 'string') {
                dfNewData.sort((b, a) => a[sortKey].localeCompare(b[sortKey]));
            } else {
                dfNewData.sort((b, a) => a[sortKey] - b[sortKey]);
            }
        }
    }
}

// run once at the first page load
window.onload = function() {
    console.log("Window loaded");
    
    // Initialize dark mode before building UI
    initializeDarkMode();

    // Create search bar if enabled in features
    if (isFeatureEnabled("search")) {
        let search = '';
        search += '<input type="text" id="df-srch" onkeyup="dfSearch()" placeholder="Search.."></input>';
        document.getElementById("df-search").insertAdjacentHTML('afterbegin', search);
    } else {
        // Hide search container if not enabled
        const searchContainer = document.getElementById("df-search");
        if (searchContainer) {
            // Keep only the theme toggle if present
            const themeToggle = searchContainer.querySelector('.theme-toggle');
            if (themeToggle) {
                searchContainer.innerHTML = '';
                searchContainer.appendChild(themeToggle);
            } else {
                searchContainer.style.display = "none";
            }
        }
    }

    // Create sort dropdown if sort is enabled
    let sortContent = '';
    if (isFeatureEnabled("sort")) {
        sortContent += '<select id="sort" onchange="dfSort(document.getElementById(\'sort\').value);">';
        
        let sortKeys = Object.keys(dfData[0]);
        sortContent += '<option value="">-- SORT BY --</option> ';

        for(const key of sortKeys){
            sortContent += '<option value="'+ key +'">' + key + '</option> ';
        }
        sortContent += '</select>';
    }
    
    // Create view buttons container - This is separate from the sort feature
    if (typeof dfSetViews !== 'undefined' && dfSetViews.length > 0) {
        sortContent += '<div id="viewContainer">';
        
        // Add view buttons based on enabled views
        if (isViewEnabled("grid")) {
            sortContent += '<button class="vbtn grid-view" data-view="grid" onclick="dfGridView()"><i class="fa fa-th-large"></i></button>';
        }
        if (isViewEnabled("list")) {
            sortContent += '<button class="vbtn list-view" data-view="list" onclick="dfListView()"><i class="fa fa-bars"></i></button>';
        }
        if (isViewEnabled("table")) {
            sortContent += '<button class="vbtn table-view" data-view="table" onclick="dfTableView()"><i class="fa fa-table"></i></button>';
        }
        
        sortContent += '</div>';
    }

    // Set the sort container content
    if (sortContent) {
        document.getElementById("df-sort").innerHTML = sortContent;
    }
    
    // Hide sort container if both sort and views are not used
    if (!isFeatureEnabled("sort") && (typeof dfSetViews === 'undefined' || dfSetViews.length === 0)) {
        const sortContainer = document.getElementById("df-sort");
        if (sortContainer) {
            sortContainer.style.display = "none";
        }
    }
    
    // Get the default view once
    const activeView = getDefaultView();
    
    // Set active class on the default view button
    const viewButton = document.querySelector(`.vbtn[data-view="${activeView}"]`);
    if (viewButton) {
        viewButton.classList.add("active");
    }

    // Create filter buttons if filter is enabled
    if (isFeatureEnabled("filter") && typeof dfSetFilter !== 'undefined') {
        let filters = '';
        filters += '<div id="filterContainer">';
        filters += '<button class="fbtn active" onclick="dfFilter(\'' + dfSetFilter + '\',\'all\');">All</button>';
        
        const unique = [...new Set(dfData.map(item => item[dfSetFilter]))];
        unique.sort()
        unique.forEach(dfCreateButtons)

        function dfCreateButtons(item) {
            filters += ' <button class="fbtn" onclick="dfFilter(\'' + dfSetFilter + '\',\'' + item + '\');">' + item + '</button>';
        }
        filters += '</div>';
        document.getElementById("df-filter").innerHTML = filters;
    } else {
        // Hide filter container if not enabled
        const filterContainer = document.getElementById("df-filter");
        if (filterContainer) {
            filterContainer.style.display = "none";
        }
    }

    // Create paginator if enabled
    dfMakePaginator();

    // Initialize data
    dfNewData = dfData;
    
    // Apply initial sort if specified
    initializeDefaultSort();
    
    // Initialize pagination
    dfCurrentPage = 0;
    updateTotalPages(dfNewData.length);
    
    // Display the default view
    if (activeView === "grid") {
        document.getElementById("df-grid").style.display = "grid";
        document.getElementById("df-list").style.display = "none";
        document.getElementById("df-table").style.display = "none";
        dfMakeGrid(getPaginatedData(dfNewData));
    } else if (activeView === "list") {
        document.getElementById("df-grid").style.display = "none";
        document.getElementById("df-list").style.display = "grid";
        document.getElementById("df-table").style.display = "none";
        dfMakeList(getPaginatedData(dfNewData));
    } else if (activeView === "table") {
        document.getElementById("df-grid").style.display = "none";
        document.getElementById("df-list").style.display = "none";
        document.getElementById("df-table").style.display = "grid";
        dfMakeTable(getPaginatedData(dfNewData));
    }
    
    // Update pagination status if enabled
    if (isFeatureEnabled("paginator")) {
        updatePaginationStatus();
    }
    
    console.log("Initialization complete");
};

//https://stackoverflow.com/questions/922544/using-variable-keys-to-access-values-in-javascript-objects
//https://stackoverflow.com/questions/16626735/how-to-loop-through-an-array-containing-objects-and-access-their-properties
//https://jasonwatmore.com/post/2018/08/07/javascript-pure-pagination-logic-in-vanilla-js-typescript
//$( ...new markup that contains widgets... ).appendTo( ".ui-page" ).trigger( "create" );
