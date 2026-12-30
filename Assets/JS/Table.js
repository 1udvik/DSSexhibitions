
import {
    loadExhibitions,
    getColumnNames
} from "./Data.js";

let allRecords = [];
let filteredRecords = [];
let currentPage = 1;
let rowsPerPage = 5;
let sortColumn = null;
let sortDirection = "asc";
let activeFilters = {};

/**
 * Initialize the table.
 */
export async function initializeTable() {
    const container = document.getElementById("database-table");

    if (!container) {
        console.error("Database table container not found.");
        return;
    }

    container.innerHTML = "<p>Loading research data...</p>";

    try {
        allRecords = await loadExhibitions();
        filteredRecords = [...allRecords];

        if (allRecords.length === 0) {
            container.innerHTML = "<p>No records found.</p>";
            return;
        }

        renderTableInterface();
        applyFilters();

    } catch (error) {
        container.innerHTML =
            "<p>Unable to load the research database.</p>";

        console.error(error);
    }
}

/**
 * Build the table interface.
 */
function renderTableInterface() {
    const container = document.getElementById("database-table");

    container.innerHTML = `
        <div class="table-controls">

            <input
                type="search"
                id="table-search"
                placeholder="Search the database..."
                aria-label="Search the database"
            >

            <div id="table-filters"></div>

            <label for="rows-per-page">
                Records per page:
            </label>

            <select id="rows-per-page">
            <option value="5" selected>5</option>
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
            </select>

        </div>

        <div class="table-scroll">
            <table id="exhibitions-table">
                <thead></thead>
                <tbody></tbody>
            </table>
        </div>

        <div id="table-information"></div>

        <div id="table-pagination"></div>

        <div class="database-download">
    <a
        href="https://doi.org/10.18710/SY6PV2"
        target="_blank"
        rel="noopener noreferrer"
    >
        View dataset in Dataverse
    </a>
    <div id="table-information"></div>
</div>
    `;

    createHeaders();
    createFilters();
    attachEvents();
}

/**
 * Create table headers using original column names.
 */
function createHeaders() {
    const header = document.querySelector(
        "#exhibitions-table thead"
    );

    const columns = Object.keys(allRecords[0]);

    header.innerHTML = `
        <tr>
            ${columns.map(column => `
                <th>
                    <button
                        type="button"
                        class="sort-button"
                        data-column="${escapeHTML(column)}"
                    >
                        ${escapeHTML(column)}
                        <span class="sort-indicator"></span>
                    </button>
                </th>
            `).join("")}
        </tr>
    `;
}

/**
 * Create filters for selected columns.
 */
function createFilters() {
    const filterContainer =
        document.getElementById("table-filters");

    const filterColumns = [
        "Decade",
        "Country",
        "Exhibition Type"
    ];

    filterContainer.innerHTML = filterColumns
        .filter(column =>
            Object.hasOwn(allRecords[0], column)
        )
        .map(column => {

            const values = [
                ...new Set(
                    allRecords
                        .map(record => record[column])
                        .filter(value =>
                            value !== null &&
                            value !== undefined &&
                            String(value).trim() !== ""
                        )
                )
            ].sort((a, b) =>
                String(a).localeCompare(String(b))
            );

            return `
                <label>
                    ${escapeHTML(column)}

                    <select data-filter="${escapeHTML(column)}">
                        <option value="">All</option>

                        ${values.map(value => `
                            <option value="${escapeHTML(String(value))}">
                                ${escapeHTML(String(value))}
                            </option>
                        `).join("")}

                    </select>
                </label>
            `;
        })
        .join("");
}

/**
 * Attach event listeners.
 */
function attachEvents() {
    document.getElementById("table-search")
        .addEventListener("input", applyFilters);

    document.getElementById("rows-per-page")
        .addEventListener("change", event => {
            rowsPerPage = Number(event.target.value);
            currentPage = 1;
            renderRows();
        });

    document.querySelectorAll("[data-filter]")
        .forEach(select => {
            select.addEventListener("change", event => {
                const column = event.target.dataset.filter;

                activeFilters[column] = event.target.value;

                currentPage = 1;
                applyFilters();
            });
        });

    document.querySelectorAll(".sort-button")
        .forEach(button => {
            button.addEventListener("click", () => {
                const column = button.dataset.column;

                if (sortColumn === column) {
                    sortDirection =
                        sortDirection === "asc" ? "desc" : "asc";
                } else {
                    sortColumn = column;
                    sortDirection = "asc";
                }

                sortRecords();
                renderRows();
                updateSortIndicators();
            });
        });
}

/**
 * Search and filter records.
 */
function applyFilters() {
    const searchTerm = document
        .getElementById("table-search")
        .value.toLowerCase()
        .trim();

    filteredRecords = allRecords.filter(record => {

        const matchesSearch = Object.values(record).some(value =>
            String(value ?? "")
                .toLowerCase()
                .includes(searchTerm)
        );

        const matchesFilters = Object.entries(activeFilters)
            .every(([column, value]) =>
                !value || String(record[column] ?? "") === value
            );

        return matchesSearch && matchesFilters;
    });

    currentPage = 1;

    sortRecords();
    renderRows();
}

/**
 * Sort records.
 */
function sortRecords() {
    if (!sortColumn) return;

    filteredRecords.sort((a, b) => {
        const valueA = String(a[sortColumn] ?? "");
        const valueB = String(b[sortColumn] ?? "");

        const comparison = valueA.localeCompare(
            valueB,
            undefined,
            { numeric: true, sensitivity: "base" }
        );

        return sortDirection === "asc"
            ? comparison
            : -comparison;
    });
}

/**
 * Render table rows.
 */
function renderRows() {
    const body = document.querySelector(
        "#exhibitions-table tbody"
    );

    const start = (currentPage - 1) * rowsPerPage;
    const pageRecords = filteredRecords.slice(
        start,
        start + rowsPerPage
    );

    body.innerHTML = pageRecords.map(record => `
        <tr>
            ${Object.values(record).map(value => `
                <td>${escapeHTML(String(value ?? ""))}</td>
            `).join("")}
        </tr>
    `).join("");

    document.getElementById("table-information").innerHTML = `
    <span>
        Showing ${filteredRecords.length === 0 ? 0 : start + 1}–${Math.min(start + rowsPerPage, filteredRecords.length)} of ${filteredRecords.length} records (total: ${allRecords.length})
    </span>

    <a
        class="database-download"
        href="https://doi.org/10.18710/SY6PV2"
        target="_blank"
        rel="noopener noreferrer"
    >
        View dataset in DataverseNO →
    </a>
`;
`;

    renderPagination();
}

/**
 * Render pagination controls.
 */
function renderPagination() {
    const container =
        document.getElementById("table-pagination");

    const totalPages = Math.ceil(
        filteredRecords.length / rowsPerPage
    );

    container.innerHTML = `
        <button
            type="button"
            id="previous-page"
            ${currentPage <= 1 ? "disabled" : ""}
        >
            Previous
        </button>

        <span>Page ${currentPage} of ${Math.max(totalPages, 1)}</span>

        <button
            type="button"
            id="next-page"
            ${currentPage >= totalPages ? "disabled" : ""}
        >
            Next
        </button>
    `;

    document.getElementById("previous-page")
        .addEventListener("click", () => {
            currentPage--;
            renderRows();
        });

    document.getElementById("next-page")
        .addEventListener("click", () => {
            currentPage++;
            renderRows();
        });
}

/**
 * Update sorting indicators.
 */
function updateSortIndicators() {
    document.querySelectorAll(".sort-indicator")
        .forEach(indicator => {
            const button = indicator.closest("button");

            indicator.textContent =
                button.dataset.column === sortColumn
                    ? (sortDirection === "asc" ? " ↑" : " ↓")
                    : "";
        });
}

/**
 * Escape HTML to safely display research data.
 */
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
