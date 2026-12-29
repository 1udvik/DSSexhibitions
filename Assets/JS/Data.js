
/**
 * Dead Sea Scrolls Exhibitions
 * Central data loader
 *
 * Loads the processed research dataset from JSON.
 */

const DATA_URL = "/DSSexhibitions/Data/Processed/Exhibitions.json";

let exhibitionsData = null;

/**
 * Load exhibition data.
 */
async function loadExhibitions() {
    if (exhibitionsData !== null) {
        return exhibitionsData;
    }

    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error(
                `Unable to load dataset: HTTP ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("The dataset is not a JSON array.");
        }

        exhibitionsData = data;

        console.log(
            `Loaded ${exhibitionsData.length} exhibition records.`
        );

        return exhibitionsData;

    } catch (error) {
        console.error("Error loading exhibition data:", error);
        throw error;
    }
}

/**
 * Return all original column names.
 */
async function getColumnNames() {
    const data = await loadExhibitions();

    return data.length > 0
        ? Object.keys(data[0])
        : [];
}

/**
 * Return all exhibition records.
 */
async function getExhibitions() {
    return await loadExhibitions();
}

/**
 * Return unique values from a selected column.
 */
async function getUniqueValues(columnName) {
    const data = await loadExhibitions();

    return [
        ...new Set(
            data
                .map(record => record[columnName])
                .filter(value => value !== null && value !== "")
        )
    ].sort();
}

// Export functions for other visualization modules.
export {
    loadExhibitions,
    getColumnNames,
    getExhibitions,
    getUniqueValues
};
