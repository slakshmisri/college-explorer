const searchInput = document.getElementById("searchInput");
const stateFilter = document.getElementById("stateFilter");
const cityFilter = document.getElementById("cityFilter");
const courseFilter = document.getElementById("courseFilter");
const typeFilter = document.getElementById("typeFilter");
const clearFilters = document.getElementById("clearFilters");
const darkModeToggle = document.getElementById("darkModeToggle");
const collegeGrid = document.getElementById("collegeGrid");
const loader = document.getElementById("loader");
const emptyState = document.getElementById("emptyState");
const resultCount = document.getElementById("resultCount");
const favoritesCount = document.getElementById("favoritesCount");
const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");

let currentPage = 1;
let totalPages = 1;
const perPage = 9;

function getFavorites() {
    return JSON.parse(localStorage.getItem("favoriteColleges") || "[]");
}

function saveFavorites(favorites) {
    localStorage.setItem("favoriteColleges", JSON.stringify(favorites));
    updateFavoritesCount();
}

function updateFavoritesCount() {
    const count = getFavorites().length;
    favoritesCount.textContent = `${count} favorite${count === 1 ? "" : "s"}`;
}

function collegeKey(college) {
    return `${college.name}-${college.city}-${college.state}`;
}

function fillSelect(select, options, firstLabel) {
    select.innerHTML = `<option value="">${firstLabel}</option>`;
    options.forEach((option) => {
        const item = document.createElement("option");
        item.value = option;
        item.textContent = option;
        select.appendChild(item);
    });
}

async function loadOptions() {
    const response = await fetch("/api/options");
    const options = await response.json();

    fillSelect(stateFilter, options.states, "All States");
    fillSelect(cityFilter, options.cities, "All Cities");
    fillSelect(courseFilter, options.courses, "All Courses");
    fillSelect(typeFilter, options.types, "Government or Private");
}

function getQueryParams() {
    const params = new URLSearchParams({
        search: searchInput.value,
        state: stateFilter.value,
        city: cityFilter.value,
        course: courseFilter.value,
        type: typeFilter.value,
        page: currentPage,
        per_page: perPage,
    });

    return params.toString();
}

function showLoading(isLoading) {
    loader.classList.toggle("active", isLoading);
    collegeGrid.style.display = isLoading ? "none" : "grid";
}

async function loadColleges() {
    showLoading(true);

    try {
        const response = await fetch(`/api/colleges?${getQueryParams()}`);
        const data = await response.json();
        totalPages = data.total_pages;
        renderColleges(data.colleges);
        updatePagination(data.page, data.total_pages);
        resultCount.textContent = `${data.total} college${data.total === 1 ? "" : "s"} found`;
    } catch (error) {
        collegeGrid.innerHTML = "";
        resultCount.textContent = "Could not load colleges. Please try again.";
        console.error(error);
    } finally {
        showLoading(false);
    }
}

function renderColleges(colleges) {
    collegeGrid.innerHTML = "";
    emptyState.hidden = colleges.length > 0;

    const favorites = getFavorites();

    colleges.forEach((college) => {
        const key = collegeKey(college);
        const isFavorite = favorites.includes(key);
        const courses = String(college.courses || "Not available")
            .split(",")
            .map((course) => course.trim())
            .filter(Boolean);

        const card = document.createElement("article");
        card.className = "college-card";
        card.innerHTML = `
            <div class="card-top">
                <div>
                    <h2>${college.name || "Unnamed College"}</h2>
                    <p class="location">${college.city || "City not listed"}, ${college.state || "State not listed"}</p>
                </div>
                <button class="favorite-btn ${isFavorite ? "active" : ""}" type="button" aria-label="Toggle favorite">
                    ${isFavorite ? "★" : "☆"}
                </button>
            </div>
            <div class="stats">
                <div class="stat">
                    <span>NAAC Grade</span>
                    <strong>${college.naac_grade || "N/A"}</strong>
                </div>
                <div class="stat">
                    <span>NIRF Rank</span>
                    <strong>${college.nirf_rank || "N/A"}</strong>
                </div>
            </div>
            <div>
                <span class="course-label">Courses</span>
                <div class="course-tags">
                    ${courses.map((course) => `<span>${course}</span>`).join("") || "<span>N/A</span>"}
                </div>
            </div>
            <a class="website-link" href="${college.website || "#"}" target="_blank" rel="noopener">Official Website</a>
        `;

        card.querySelector(".favorite-btn").addEventListener("click", () => {
            toggleFavorite(college);
            renderColleges(colleges);
        });

        collegeGrid.appendChild(card);
    });
}

function toggleFavorite(college) {
    const key = collegeKey(college);
    const favorites = getFavorites();
    const updatedFavorites = favorites.includes(key)
        ? favorites.filter((favorite) => favorite !== key)
        : [...favorites, key];

    saveFavorites(updatedFavorites);
}

function updatePagination(page, pages) {
    pageInfo.textContent = `Page ${page} of ${pages}`;
    prevPage.disabled = page <= 1;
    nextPage.disabled = page >= pages;
}

function resetAndLoad() {
    currentPage = 1;
    loadColleges();
}

function applySavedTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        darkModeToggle.textContent = "☀";
    }
}

let searchTimer;
searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(resetAndLoad, 300);
});

[stateFilter, cityFilter, courseFilter, typeFilter].forEach((filter) => {
    filter.addEventListener("change", resetAndLoad);
});

clearFilters.addEventListener("click", () => {
    searchInput.value = "";
    stateFilter.value = "";
    cityFilter.value = "";
    courseFilter.value = "";
    typeFilter.value = "";
    resetAndLoad();
});

prevPage.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage -= 1;
        loadColleges();
    }
});

nextPage.addEventListener("click", () => {
    if (currentPage < totalPages) {
        currentPage += 1;
        loadColleges();
    }
});

darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    darkModeToggle.textContent = isDark ? "☀" : "☾";
});

applySavedTheme();
updateFavoritesCount();
loadOptions().then(loadColleges);
