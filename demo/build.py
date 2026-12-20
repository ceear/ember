"""Build the static demo outside the checkout. Copy only public assets."""

from pathlib import Path
import shutil
import sys

root = Path(__file__).resolve().parents[1]
dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
for name in ["style.css", "app.js", "hosts.js", "icons.json", "favicon.svg"]:
    shutil.copy(root / "web" / name, dest / name)
shutil.copy(root / "demo/demo.js", dest)
html = (root / "web/index.html").read_text()
(dest / "index.html").write_text(
    html.replace("<head>", '<head><script src="demo.js" defer></script>')
)
(dest / ".nojekyll").touch()
