"""Parse raw DOMjudge snapshot HTML JSON files into a clean structured JSON schema.

Reads:  frontend/public/question_snapshots/contents/<pid>.json
Writes: frontend/public/question_snapshots/parsed/<pid>.json

Uses only Python standard library so no third-party dependencies are required.
"""

from __future__ import annotations

import html
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
INPUT_DIR = ROOT / "frontend" / "public" / "question_snapshots" / "contents"
OUTPUT_DIR = ROOT / "frontend" / "public" / "question_snapshots" / "parsed"

H2_LINK_RE = re.compile(
    r'<h2[^>]*>\s*<a[^>]*href="([^"]*)"[^>]*>(.*?)</a>\s*</h2>',
    re.IGNORECASE | re.DOTALL,
)
H2_PLAIN_RE = re.compile(r"<h2[^>]*>(.*?)</h2>", re.IGNORECASE | re.DOTALL)
TIME_LIMIT_RE = re.compile(r"Time\s*Limit\s*:\s*([^<\r\n]+)", re.IGNORECASE)
SAMPLE_DIV_RE = re.compile(
    r'<div[^>]*id=["\']sampleinputoutput["\'][^>]*>.*?</div>',
    re.IGNORECASE | re.DOTALL,
)
SAMPLE_PRE_RE = re.compile(
    r'<pre[^>]*class=["\'][^"\']*sampleio[^"\']*["\'][^>]*>(.*?)</pre>',
    re.IGNORECASE | re.DOTALL,
)
META_TABLE_RE = re.compile(
    r"<table[^>]*>\s*<tr>\s*<td>\s*(?:Source|Keyword)\s*:.*?</table>",
    re.IGNORECASE | re.DOTALL,
)
META_ROW_RE = re.compile(
    r"<tr>\s*<td[^>]*>\s*(Source|Keyword)\s*:?\s*</td>\s*<td[^>]*>(.*?)</td>\s*</tr>",
    re.IGNORECASE | re.DOTALL,
)
H3_SPLIT_RE = re.compile(r"(<h3[^>]*>.*?</h3>)", re.IGNORECASE | re.DOTALL)
TAG_RE = re.compile(r"<[^>]+>")


def strip_tags(raw: str) -> str:
    return html.unescape(TAG_RE.sub("", raw)).strip()


def clean_html_fragment(fragment: str) -> str:
    """Remove legacy inline alignment styles, empty paragraphs, and trailing wrappers."""
    cleaned = fragment
    # Strip trailing </div></body></html><html ...></html> wrappers from #problemtext
    cleaned = re.sub(r"(?:</div>\s*)?</body>.*$", "", cleaned, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"</div>\s*$", "", cleaned, flags=re.IGNORECASE)
    # Remove <hr> separators
    cleaned = re.sub(r"<hr\s*/?>", "", cleaned, flags=re.IGNORECASE)
    # Remove inline style attributes from paragraphs/headings/divs that break dark mode & layout
    cleaned = re.sub(r'\s+style="[^"]*"', "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s+style='[^']*'", "", cleaned, flags=re.IGNORECASE)
    # Remove empty <p></p> or <p>&nbsp;</p>
    cleaned = re.sub(r"<p[^>]*>(?:\s|&nbsp;|&#160;)*</p>", "", cleaned, flags=re.IGNORECASE)
    # Normalize CRLF
    cleaned = cleaned.replace("\r\n", "\n").replace("&#13;\n", "\n").replace("&#13;", "\n")
    return cleaned.strip()


def parse_snapshot(pid: str, raw_html: str) -> dict:
    title = f"Problem {pid}"
    source_url = f"https://gpe3.acm-icpc.tw/domjudge2/pct/showproblem.php?probid={pid}&cid=5"
    time_limit = ""

    # 1. Extract title & sourceUrl from <h2>
    h2_link = H2_LINK_RE.search(raw_html)
    if h2_link:
        source_url = html.unescape(h2_link.group(1)).strip()
        title = strip_tags(h2_link.group(2))
        body = raw_html[h2_link.end() :]
    else:
        h2_plain = H2_PLAIN_RE.search(raw_html)
        if h2_plain:
            title = strip_tags(h2_plain.group(1))
            body = raw_html[h2_plain.end() :]
        else:
            body = raw_html

    # 2. Extract Time Limit
    tl_match = TIME_LIMIT_RE.search(body)
    if tl_match:
        time_limit = html.unescape(tl_match.group(1)).strip()
        body = body[: tl_match.start()] + body[tl_match.end() :]

    # 3. Extract Sample Input / Output pairs
    samples: list[dict[str, str]] = []
    sample_block = SAMPLE_DIV_RE.search(body)
    if sample_block:
        pres = [
            html.unescape(m).replace("\r\n", "\n").replace("\r", "\n").strip("\n")
            for m in SAMPLE_PRE_RE.findall(sample_block.group(0))
        ]
        for idx in range(0, len(pres), 2):
            inp = pres[idx] if idx < len(pres) else ""
            out = pres[idx + 1] if idx + 1 < len(pres) else ""
            if inp or out:
                samples.append({"input": inp, "output": out})
        body = body[: sample_block.start()] + body[sample_block.end() :]

    # 4. Extract Metadata (Source / Keyword)
    metadata: dict[str, str] = {"source": "", "keyword": ""}
    meta_match = META_TABLE_RE.search(body)
    if meta_match:
        for key, val in META_ROW_RE.findall(meta_match.group(0)):
            metadata[key.lower()] = strip_tags(val)
        body = body[: meta_match.start()] + body[meta_match.end() :]

    # 5. Clean remaining HTML and split into structured sections by <h3>
    body = clean_html_fragment(body)
    parts = H3_SPLIT_RE.split(body)

    sections: list[dict[str, str]] = []
    preamble = clean_html_fragment(parts[0]) if parts else ""
    if preamble:
        sections.append({"heading": "Description", "html": preamble})

    for i in range(1, len(parts), 2):
        heading = strip_tags(parts[i])
        sec_html = clean_html_fragment(parts[i + 1]) if i + 1 < len(parts) else ""
        if heading or sec_html:
            sections.append({"heading": heading, "html": sec_html})

    return {
        "pid": pid,
        "title": title,
        "sourceUrl": source_url,
        "timeLimit": time_limit,
        "sections": sections,
        "samples": samples,
        "metadata": metadata,
    }


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    files = sorted(INPUT_DIR.glob("*.json"))
    parsed_count = 0

    for file_path in files:
        pid = file_path.stem
        data = json.loads(file_path.read_text(encoding="utf-8"))
        raw_html = data.get("content", "")
        parsed = parse_snapshot(pid, raw_html)
        out_path = OUTPUT_DIR / f"{pid}.json"
        out_path.write_text(
            json.dumps(parsed, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        parsed_count += 1

    print(f"Parsed {parsed_count} snapshots into {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
