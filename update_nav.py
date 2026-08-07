import os
import re

directory = "d:\\Sanna Web 2"

# Canonical nav links (href, label) — matches index.html homepage nav
NAV_LINKS = [
    ("/",           "Home"),
    ("solutions",   "Solutions"),
    ("astra",       "Astra Suite"),
    ("hipapa",      "Hi Papa"),
    ("digital",     "Digital"),
    ("lab",         "Lab"),
    ("services",    "Services"),
    ("industries",  "Industries"),
    ("blog",        "Blog"),
    ("portfolio",   "Portfolio"),
    ("case-studies","Case Studies"),
]
CTA = ("solutions#contact", "Architects")

# Map filename -> which nav item should be active
PAGE_ACTIVE = {
    "index.html":        "/",
    "solutions.html":    "solutions",
    "astra.html":        "astra",
    "hipapa.html":       "hipapa",
    "digital.html":      "digital",
    "lab.html":          "lab",
    "services.html":     "services",
    "industries.html":   "industries",
    "blog.html":         "blog",
    "blog-post.html":    "blog",
    "portfolio.html":    "portfolio",
    "case-studies.html": "case-studies",
}

def build_nav(active_href):
    items = []
    for href, label in NAV_LINKS:
        cls = "nav-link active" if href == active_href else "nav-link"
        items.append(f'      <li><a href="{href}" class="{cls}">{label}</a></li>')
    # CTA button
    items.append(f'      <li><a href="{CTA[0]}" class="nav-cta">{CTA[1]}</a></li>')
    
    nav_html = """  <header class="header-nav">
    <div class="logo-container">
      <a href="/">
        <img src="sanna_logo_new_trans.png" alt="Sanna Innovations Logo" class="logo-img">
      </a>
    </div>
    <button class="nav-toggle" aria-label="Toggle Menu" id="hamburger-menu">
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
    </button>
    <ul class="nav-menu">
""" + "\n".join(items) + """
    </ul>
  </header>"""
    return nav_html

def process_file(filepath):
    fname = os.path.basename(filepath)
    active = PAGE_ACTIVE.get(fname, "/")
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original = content
    
    # Replace any existing header.header-nav block
    new_nav = build_nav(active)
    content = re.sub(
        r'<header class="header-nav">.*?</header>',
        new_nav,
        content,
        flags=re.DOTALL
    )
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated nav in: {filepath}")
    else:
        print(f"No change (or no nav found): {filepath}")

# Process all HTML files in root (skip admin/)
for fname in os.listdir(directory):
    if fname.endswith(".html"):
        process_file(os.path.join(directory, fname))

print("Done.")
