import csv
import json
import sys
import os

def csv_to_json(csv_path):
    if not os.path.exists(csv_path):
        print(json.dumps({"error": "CSV file not found"}))
        sys.exit(1)

    result = []

    with open(csv_path, newline='', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)

        for row in reader:
            result.append({
                "time": float(row["Time"]),
                "speed": float(row["Speed"])
            })

    print(json.dumps(result))


if __name__ == "__main__":
    # Usage:
    # python processing.py UploadedFiles/data.csv

    if len(sys.argv) < 2:
        print(json.dumps({"error": "CSV file path is required"}))
        sys.exit(1)

    csv_file = sys.argv[1]
    csv_to_json(csv_file)
