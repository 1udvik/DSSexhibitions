import io

import json

import urllib.request

import urllib.parse

import zipfile

from pathlib import Path

# DataverseNO configuration

SERVER = "https://dataverse.no"

DOI = "doi:10.18710/SY6PV2"

FILENAME = (

    "A Database of Dead Sea Scrolls Exhibitions "

    "in the 20th and 21st Centuries.xlsx"

)

# Repository paths

ROOT = Path(__file__).resolve().parent.parent

SOURCE_DIR = ROOT / "data" / "source"

SOURCE_DIR.mkdir(parents=True, exist_ok=True)

# Retrieve metadata for the latest published version

params = urllib.parse.urlencode({

    "persistentId": DOI,

    "excludeFiles": "false"

})

metadata_url = (

    f"{SERVER}/api/datasets/:persistentId/"

    f"versions/:latest-published?{params}"

)

print("Retrieving Dataverse metadata...")

metadata_request = urllib.request.Request(
    metadata_url,
    headers={
        "User-Agent": "DSSexhibtions-data-sync/1.0",
        "Accept": "application/json"
    }
)

with urllib.request.urlopen(metadata_request) as response:
    metadata = json.loads(response.read().decode("utf-8"))

# Find the Excel file

files = metadata["data"]["files"]

matching_file = next(

    (

        item["dataFile"]

        for item in files

        if item["dataFile"]["filename"] == FILENAME

    ),

    None

)

if matching_file is None:

    available = [

        item["dataFile"]["filename"]

        for item in files

    ]

    raise RuntimeError(

        f"File not found: {FILENAME}. "

        f"Available files: {available}"

    )

file_id = matching_file["id"]

# Download the original Excel file

download_url = f"{SERVER}/api/access/datafile/{file_id}"

output_path = SOURCE_DIR / FILENAME

print(f"Downloading: {FILENAME}")

request = urllib.request.Request(

    download_url,

    headers={"User-Agent": "DSSexhibtions-data-sync"}

)

with urllib.request.urlopen(request) as response:

    file_data = response.read()

# Validate the downloaded Excel file

if not zipfile.is_zipfile(io.BytesIO(file_data)):

    raise RuntimeError(

        "Downloaded file is not a valid XLSX workbook."

    )

output_path.write_bytes(file_data)

print("Download successful!")

print(f"Saved to: {output_path}")

print(f"File size: {len(file_data):,} bytes")
