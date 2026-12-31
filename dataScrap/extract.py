import os
from io import StringIO
import requests
import pandas as pd
from selectolax.lexbor import LexborHTMLParser as HTMLParser

def getData():
    url = "https://www.trainhelp.in/mumbai-local-train-time-table/"
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }

    res = requests.get(url, headers=headers)
    res.raise_for_status()

    parser = HTMLParser(res.content)
    selector = "table.tablepress"
    nodes = parser.css(selector)

    print(f"Found {len(nodes)} tables.")
    if not nodes:
        print("No tables matched the selector.")
        return

    os.makedirs("./data", exist_ok=True)

    for i, node in enumerate(nodes, start=1):
        # Use the table's ID (e.g., tablepress-1092) or a fallback number for the filename
        table_id = node.attributes.get("id", f"table_{i}")
        data = pd.read_html(StringIO(node.html))[0]
        output_path = f"./data/{table_id}.csv"
        data.to_csv(output_path, index=False)
        print(f"Saved {output_path}")

if __name__ == "__main__":
    getData()