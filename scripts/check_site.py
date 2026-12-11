from html.parser import HTMLParser
from pathlib import Path
from sys import argv
from urllib.parse import unquote, urlsplit


class SiteParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: set[str] = set()
        self.local_references: list[str] = []
        self.headings: list[tuple[int, str]] = []
        self._heading_level: int | None = None
        self._heading_text: list[str] = []
        self.has_main = False
        self.has_footer = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = dict(attrs)
        if "id" in attributes:
            self.ids.add(attributes["id"] or "")
        if tag in {"main", "footer"}:
            self.has_main |= tag == "main"
            self.has_footer |= tag == "footer"
        if tag in {"script", "link", "img"}:
            reference = attributes.get("src") if tag == "script" else attributes.get("href")
            if reference:
                self.local_references.append(reference)
        if tag in {"h1", "h2", "h3"}:
            self._heading_level = int(tag[1])
            self._heading_text = []

    def handle_endtag(self, tag: str) -> None:
        if self._heading_level is not None and tag == f"h{self._heading_level}":
            self.headings.append((self._heading_level, " ".join(self._heading_text).strip()))
            self._heading_level = None

    def handle_data(self, data: str) -> None:
        if self._heading_level is not None:
            self._heading_text.append(data)


def fail(message: str) -> None:
    raise SystemExit(f"Site check failed: {message}")


root = Path(argv[1] if len(argv) > 1 else ".").resolve()
html_file = root / "index.html"
if not html_file.is_file():
    fail(f"{html_file} does not exist")

parser = SiteParser()
parser.feed(html_file.read_text(encoding="utf-8"))

if not parser.has_main or not parser.has_footer:
    fail("index.html must include semantic main and footer elements")
if not any(level == 1 and text for level, text in parser.headings):
    fail("index.html must include a non-empty h1")
if not {"timer", "plan", "methods"}.issubset(parser.ids):
    fail("index.html is missing a required timer, plan, or methods section")

for reference in parser.local_references:
    parsed = urlsplit(reference)
    if parsed.scheme or parsed.netloc or reference.startswith("//"):
        continue
    local_path = unquote(parsed.path)
    if not local_path:
        continue
    target = (root / local_path).resolve()
    if not target.is_relative_to(root) or not target.is_file():
        fail(f"local asset {reference!r} does not exist under {root}")

print(f"Site check passed for {root}.")
