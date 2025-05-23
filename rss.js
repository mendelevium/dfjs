// RSS Reader Functionality

// Store RSS feeds
let rssFeeds = [];
let rssItems = [];

// Initialize the RSS reader
function initializeRSSReader() {
    console.log("Initializing RSS Reader");
    
    // Make sure dfData is defined in the global scope
    if (!window.dfData) {
        window.dfData = [];
    }
    
    // Make sure dfDir is defined for sorting
    if (!window.dfDir) {
        window.dfDir = {};
    }
    
    // Create view buttons in df-sort area
    updateFilters();
    
    // Load saved feeds from localStorage and update feeds list display
    loadSavedFeeds();
    
    // Set up event listeners for the feed URL input
    const feedUrlInput = document.getElementById('feed-url');
    if (feedUrlInput) {
        feedUrlInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addFeed();
            }
        });
    }
    
    // Override df.js display functions to customize RSS item display
    overrideDfJsFunctions();
    
    // If we have feeds, fetch them
    if (rssFeeds.length > 0) {
        refreshFeeds();
    } else {
        // Show instructions if no feeds are available
        document.getElementById('df-grid').innerHTML = '<div class="loading">Enter an RSS feed URL and click Add to get started</div>';
        document.getElementById('df-list').innerHTML = '<div class="loading">Enter an RSS feed URL and click Add to get started</div>';
        if (document.getElementById('df-table')) {
            document.getElementById('df-table').innerHTML = '<div class="loading">Enter an RSS feed URL and click Add to get started</div>';
        }
    }
}

// Add a new RSS feed
function addFeed() {
    const feedUrl = document.getElementById('feed-url').value.trim();
    
    if (!feedUrl) {
        alert('Please enter a feed URL');
        return;
    }
    
    // Check if feed already exists
    if (rssFeeds.some(feed => feed.url === feedUrl)) {
        alert('This feed already exists');
        return;
    }
    
    // Add feed to the list
    rssFeeds.push({
        url: feedUrl,
        name: feedUrl // Will be updated when we fetch the feed title
    });
    
    // Save feeds to localStorage
    saveFeeds();
    
    // Update the feeds list display
    updateFeedsList();
    
    // Clear input
    document.getElementById('feed-url').value = '';
    
    // Fetch the feed
    fetchFeed(feedUrl);
}

// Remove a feed
function removeFeed(feedUrl) {
    rssFeeds = rssFeeds.filter(feed => feed.url !== feedUrl);
    rssItems = rssItems.filter(item => item.feedUrl !== feedUrl);
    
    // Save updated feeds
    saveFeeds();
    
    // Update the feeds list display
    updateFeedsList();
    
    // Update the UI
    updateUIWithItems();
}

// Refresh all feeds
function refreshFeeds() {
    // Clear existing items
    rssItems = [];
    
    // Update UI to show loading state
    document.getElementById('df-list').innerHTML = '<div class="loading">Loading feeds...</div>';
    document.getElementById('df-grid').innerHTML = '<div class="loading">Loading feeds...</div>';
    
    if (document.getElementById('df-table')) {
        document.getElementById('df-table').innerHTML = '<div class="loading">Loading feeds...</div>';
    }
    
    // Fetch each feed
    if (rssFeeds.length === 0) {
        // No feeds to refresh
        document.getElementById('df-list').innerHTML = '<div class="loading">No feeds to display. Add a feed URL first.</div>';
        document.getElementById('df-grid').innerHTML = '<div class="loading">No feeds to display. Add a feed URL first.</div>';
        return;
    }
    
    const fetchPromises = rssFeeds.map(feed => fetchFeed(feed.url));
    
    Promise.all(fetchPromises)
        .then(() => {
            console.log('All feeds refreshed');
            updateUIWithItems();
        })
        .catch(error => {
            console.error('Error refreshing feeds:', error);
            updateUIWithItems();
        });
}

// Fetch a single RSS feed
function fetchFeed(feedUrl) {
    return new Promise((resolve, reject) => {
        // CORS proxy to bypass cross-origin restrictions
        const corsProxy = 'https://api.allorigins.win/raw?url=';
        const fetchUrl = corsProxy + encodeURIComponent(feedUrl);
        
        fetch(fetchUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.text();
            })
            .then(data => {
                const parsedItems = parseRSS(data, feedUrl);
                
                // Add items to our global items array
                rssItems = [...rssItems, ...parsedItems];
                
                resolve();
            })
            .catch(error => {
                console.error('Error fetching feed:', feedUrl, error);
                alert(`Failed to fetch feed: ${feedUrl}. ${error.message}`);
                reject(error);
            });
    });
}

// Parse RSS feed content
function parseRSS(xmlString, feedUrl) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "text/xml");
    
    // Get feed title
    let feedTitle = xmlDoc.querySelector('channel > title')?.textContent || 
                    xmlDoc.querySelector('feed > title')?.textContent || 
                    feedUrl;
    
    // Update feed name in our feeds list
    const feedIndex = rssFeeds.findIndex(feed => feed.url === feedUrl);
    if (feedIndex >= 0) {
        rssFeeds[feedIndex].name = feedTitle;
        saveFeeds();
        // Update the feeds list display when we get the actual feed name
        updateFeedsList();
    }
    
    const items = [];
    
    // Handle RSS 2.0
    const rssItems = xmlDoc.querySelectorAll('item');
    rssItems.forEach(item => {
        items.push({
            Title: item.querySelector('title')?.textContent || 'No Title',
            Description: item.querySelector('description')?.textContent || '',
            Link: item.querySelector('link')?.textContent || '',
            Date: new Date(item.querySelector('pubDate')?.textContent || '').getTime(),
            FeedName: feedTitle,
            feedUrl: feedUrl,
            Image: extractImageFromContent(item.querySelector('description')?.textContent || ''),
            IsRead: false
        });
    });
    
    // Handle Atom
    const atomItems = xmlDoc.querySelectorAll('entry');
    atomItems.forEach(item => {
        items.push({
            Title: item.querySelector('title')?.textContent || 'No Title',
            Description: item.querySelector('summary')?.textContent || item.querySelector('content')?.textContent || '',
            Link: item.querySelector('link')?.getAttribute('href') || '',
            Date: new Date(item.querySelector('updated')?.textContent || item.querySelector('published')?.textContent || '').getTime(),
            FeedName: feedTitle,
            feedUrl: feedUrl,
            Image: extractImageFromContent(item.querySelector('content')?.textContent || ''),
            IsRead: false
        });
    });
    
    return items;
}

// Extract image from content if available
function extractImageFromContent(content) {
    if (!content) return 'assets/dummy.jpg';
    
    const div = document.createElement('div');
    div.innerHTML = content;
    
    const img = div.querySelector('img');
    return img ? img.src : 'assets/dummy.jpg';
}

// Update UI with RSS items
function updateUIWithItems() {
    // Sort items by date (newest first)
    rssItems.sort((a, b) => b.Date - a.Date);
    
    // Update dfData to use rssItems
    window.dfData = rssItems;
    
    // Update filters with feed names
    updateFilters();
    
    // Refresh the UI
    if (typeof dfRefresh === 'function') {
        dfRefresh("");
    }
}

// Update filters based on available feeds
function updateFilters() {
    // Update feed filters
    const feedNames = [...new Set(rssItems.map(item => item.FeedName))];
    const filterContainer = document.getElementById('df-filter');
    
    if (!filterContainer) return;
    
    let filters = '<div id="filterContainer">';
    filters += '<button class="fbtn active" onclick="dfFilter(\'FeedName\',\'all\');">All</button>';
    
    feedNames.forEach(name => {
        filters += ` <button class="fbtn" onclick="dfFilter('FeedName','${name}');">${name}</button>`;
    });
    
    filters += '</div>';
    filterContainer.innerHTML = filters;
    
    // Add view switcher buttons to df-sort
    const sortContainer = document.getElementById('df-sort');
    if (sortContainer && !sortContainer.querySelector('#viewContainer')) {
        sortContainer.innerHTML = `
            <div id="viewContainer">
                <button class="vbtn list-view active" data-view="list" onclick="dfListView()"><i class="fa fa-bars"></i></button>
                <button class="vbtn grid-view" data-view="grid" onclick="dfGridView()"><i class="fa fa-th-large"></i></button>
            </div>
        `;
    }
}

// Mark item as read
function markAsRead(itemLink) {
    const itemIndex = rssItems.findIndex(item => item.Link === itemLink);
    if (itemIndex >= 0) {
        rssItems[itemIndex].IsRead = true;
        // Update dfData
        window.dfData = rssItems;
    }
}

// Open RSS item
function openRssItem(itemLink) {
    markAsRead(itemLink);
    window.open(itemLink, '_blank');
}

// Save feeds to localStorage
function saveFeeds() {
    try {
        localStorage.setItem('rssFeeds', JSON.stringify(rssFeeds));
    } catch (e) {
        console.error('Failed to save feeds to localStorage:', e);
    }
}

// Load saved feeds from localStorage
function loadSavedFeeds() {
    try {
        const savedFeeds = localStorage.getItem('rssFeeds');
        if (savedFeeds) {
            rssFeeds = JSON.parse(savedFeeds);
            updateFeedsList();
        } else {
            // Initialize empty feeds list
            updateFeedsList();
        }
    } catch (e) {
        console.error('Failed to load feeds from localStorage:', e);
        updateFeedsList();
    }
}

// Update the feeds list display
function updateFeedsList() {
    const feedsList = document.getElementById('feeds-list');
    if (!feedsList) return;
    
    if (rssFeeds.length === 0) {
        feedsList.innerHTML = '<li class="feed-item">No feeds added yet</li>';
        return;
    }
    
    let feedsHtml = '';
    rssFeeds.forEach((feed, index) => {
        const displayName = feed.name || feed.url;
        const displayUrl = feed.url.length > 40 ? feed.url.substring(0, 37) + '...' : feed.url;
        
        feedsHtml += `
            <li class="feed-item">
                <span class="feed-name">${displayName}</span>
                <span class="feed-url">${displayUrl}</span>
                <button class="feed-remove-btn" onclick="removeFeed('${feed.url}')">
                    <i class="fa fa-times"></i>
                </button>
            </li>
        `;
    });
    
    feedsList.innerHTML = feedsHtml;
}

// Override df.js display functions to customize RSS item display
function overrideDfJsFunctions() {
    // Override card creation function
    window.dfMakeGrid = function(obj) {
        let k = '';
        
        let j = obj.length;
        for (i = 0; i < j; i++) {
            const readClass = obj[i].IsRead ? 'read-item' : '';
            const formattedDate = formatDate(obj[i].Date);
            
            k += `<div class="df-card ${readClass}" onclick="openRssItem('${obj[i].Link}')">`;
            k += `<img src="${obj[i].Image}" alt="thumbnail">`;
            k += '<div class="df-card-content">';
            k += `<h2>${obj[i].Title}</h2>`;
            k += `<p><strong>${obj[i].FeedName}</strong></p>`;
            k += `<p class="item-date">${formattedDate}</p>`;
            k += `<p>${truncateText(obj[i].Description, 100)}</p>`;
            k += '</div>';
            k += '</div>';
        }
        
        document.getElementById("df-grid").innerHTML = k;
    };
    
    // Override list creation function
    window.dfMakeList = function(obj) {
        let k = '';
        
        let j = obj.length;
        for (i = 0; i < j; i++) {
            const readClass = obj[i].IsRead ? 'read-item' : '';
            const formattedDate = formatDate(obj[i].Date);
            
            k += `<div class="df-list ${readClass}" onclick="openRssItem('${obj[i].Link}')">`;
            k += `<img src="${obj[i].Image}" alt="thumbnail">`;
            k += '<div class="df-list-content">';
            k += `<h2>${obj[i].Title}</h2>`;
            k += `<p><strong>${obj[i].FeedName}</strong></p>`;
            k += `<p class="item-date">${formattedDate}</p>`;
            k += `<p>${truncateText(obj[i].Description, 150)}</p>`;
            k += '</div>';
            k += '</div>';
        }
        
        document.getElementById("df-list").innerHTML = k;
    };
    
    // Override table creation function
    window.dfMakeTable = function(obj) {
        let k = '';
        
        k += '<table class="df-table">';
        k += '<thead>';
        k += '<tr>';
        
        // Custom column headers for RSS items
        const tableHeaders = [
            { key: 'Title', label: 'Title' },
            { key: 'FeedName', label: 'Feed' },
            { key: 'Date', label: 'Date' }
        ];
        
        tableHeaders.forEach(header => {
            let iconClass = 'fa-sort';
            if (header.key in window.dfDir) {
                iconClass = window.dfDir[header.key] === 'asc' ? 'fa-sort-asc' : 'fa-sort-desc';
            }
            
            k += `<th onclick="dfSort('${header.key}');">${header.label} <i class="fa fa-fw ${iconClass}"></i></th>`;
        });
        
        k += '</tr>';
        k += '</thead>';
        k += '<tbody>';
        
        let j = obj.length;
        for (i = 0; i < j; i++) {
            const readClass = obj[i].IsRead ? 'read-item' : '';
            const formattedDate = formatDate(obj[i].Date);
            
            k += `<tr class="${readClass}" onclick="openRssItem('${obj[i].Link}')">`;
            k += `<td>${obj[i].Title}</td>`;
            k += `<td>${obj[i].FeedName}</td>`;
            k += `<td>${formattedDate}</td>`;
            k += '</tr>';
        }
        
        k += '</tbody>';
        k += '</table>';
        
        document.getElementById("df-table").innerHTML = k;
    };
}

// Helper function to format date
function formatDate(timestamp) {
    if (!timestamp) return 'Unknown date';
    
    const date = new Date(timestamp);
    const now = new Date();
    
    // If today, show time
    if (date.toDateString() === now.toDateString()) {
        return `Today ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    }
    
    // If yesterday, show "Yesterday"
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
        return `Yesterday ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    }
    
    // Otherwise show date
    return date.toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric'
    });
}

// Helper function to truncate text
function truncateText(text, maxLength) {
    if (!text) return '';
    
    // Strip HTML tags
    const div = document.createElement('div');
    div.innerHTML = text;
    const textOnly = div.textContent || div.innerText || '';
    
    if (textOnly.length <= maxLength) return textOnly;
    
    return textOnly.substr(0, maxLength) + '...';
}