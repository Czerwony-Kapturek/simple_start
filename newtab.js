
let g_links = [];



/**
 * Recursively processes a list of bookmarks.
 *
 * @param {Array} bookmarks The list of bookmarks to process.
 * @param {number} level The current level of the bookmark tree - we start
 *     counting from tha bookmarks-bar - until then it is passed as 0.
 */
function processBookmarks(bookmarks, level = 0) {
    for (let i = 0; i < bookmarks.length; i++) {
        console.log("---");
        console.log("level", level);
        let bookmark = bookmarks[i];
        // log all own properties of bookmark
        for (let key in bookmark) {
            console.log(key, bookmark[key]);
        }
        if (bookmark.children) {
            level = level ? level + 1 : (bookmark.folderType == "bookmarks-bar" ? 1 : 0);
            processBookmarks(bookmark.children, level);
        }
    }
}


function findBookmarksBar(bookmarks) {
    for (let i = 0; i < bookmarks.length; i++) {
        let bookmark = bookmarks[i];
        if (bookmark.folderType == "bookmarks-bar") {
            return bookmark;
        }
        if (bookmark.children) {
            let bar = findBookmarksBar(bookmark.children);
            if (bar) {
                return bar;
            }
        }
    }
    return null;
}


async function initializeLinksFromBookmarks() {
    // Get bookmarks form Chrome.
    const bookmarks = await chrome.bookmarks.getTree();
    // Find in the bookmarks the node with is bookmarks-bar,
    const bar = findBookmarksBar(bookmarks);
    console.log(bar);
    // Everything under the bookmarks-bar is either a group or independent link.
    // Groups wil be display among with links under them.
    // Individual links will be displayed under the Top Level Links fake group.
    // Now isolate them from bar by using the fact that they have url.
    const topLevelLinks = bar.children.filter(b => b.url);
    console.log(topLevelLinks);
    if (topLevelLinks.length > 0) {
        let group = {
            title: "Top Level Links",
            children: []
        }
        //addGroup(group.links, topLevelLinks);
        for (var link of topLevelLinks) {
            group.children.push({
                title: link.title,
                url: link.url});
        }
        createLinksGroup(group);
    }
    let groups = bar.children.filter(b => !b.url);
    console.log(groups);
    for (let group of groups) {
        console.log(group);
        createLinksGroup(group);
    }
}


function createLinksGroup(group) {
    const groupDiv = document.createElement("div");
    groupDiv.className = "group";
    groupDiv.innerHTML = `<div class="header">${group.title}</div>`;
    for (let j = 0; j < group.children?.length; j++) {
        const child = group.children[j];
        if (child.url) {
            const link = document.createElement("a");
            link.href = child.url;
            link.target = "_self";
            link.innerText = child.title;
            groupDiv.appendChild(link);
        }
    }
    document.getElementById("frame").appendChild(groupDiv);
}


function saveBookmarks() {
    const json = JSON.stringify(bookmarks);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bookmarks.json";
    a.click();
}


function loadBookmarks() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = () => {
        const file = input.files[0];
        const reader = new FileReader();
        reader.onload = () => {
            const json = reader.result;
            const bookmarks = JSON.parse(json);
            //addGroups(bookmarks);
            alert("Bookmarks loaded");
        }
        reader.readAsText(file);
    }
    input.click();
}



function displayLinks() {
}


/**
 * Initializes the page.
 */
async function initPage() {
    initializeLinksFromBookmarks();
    displayLinks();

    document.getElementById("save").addEventListener("click", saveBookmarks);
    document.getElementById("load").addEventListener("click", loadBookmarks);
}


initPage();