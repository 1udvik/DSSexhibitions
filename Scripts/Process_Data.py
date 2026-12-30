
import csv
import json
from pathlib import Path

# Project paths
ROOT = Path(__file__).resolve().parent.parent

SOURCE_FILE = ROOT / "Data" / "Source" / "Test File.csv"
OUTPUT_DIR = ROOT / "Data" / "Processed"
OUTPUT_FILE = OUTPUT_DIR / "Exhibitions.json"

# Create output directory if it does not exist
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Read CSV and preserve original column names and values
with open(SOURCE_FILE, "r", encoding="utf-8-sig", newline="") as file:
    header = file.readline()
    print("First line:", repr(header))

    file.seek(0)
    reader = csv.DictReader(file, delimiter=";")
    data = list(reader)

# Save data as JSON
with open(OUTPUT_FILE, "w", encoding="utf-8") as file:
    json.dump(
        data,
        file,
        ensure_ascii=False,
        indent=2
    )

print("Data processing completed.")
print(f"Rows processed: {len(data)}")
print(f"Columns: {len(reader.fieldnames)}")
print(f"Output file: {OUTPUT_FILE}")
