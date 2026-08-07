import os
import re

directory = "d:\\Sanna Web 2"

# 1. Read index.html and extract footer
index_path = os.path.join(directory, "index.html")
with open(index_path, 'r', encoding='utf-8') as f:
    index_content = f.read()

# Extract footer block
footer_match = re.search(r'(<footer class="footer">.*?</footer>)', index_content, re.DOTALL)
if not footer_match:
    print("Could not find footer in index.html")
    exit(1)

new_footer = footer_match.group(1)
# Update email in the new footer
new_footer = new_footer.replace('hello@sannainnovations.com', 'connect@sannainnovations.com')

# 2. Iterate over all html files
def process_html_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    # Replace footer
    content = re.sub(r'<footer class="footer">.*?</footer>', new_footer, content, flags=re.DOTALL)
    
    # Replace email globally in the file just in case
    content = content.replace('hello@sannainnovations.com', 'connect@sannainnovations.com')
    
    # Remove .html from local hrefs (only for non-admin files)
    if "admin" not in filepath.split(os.sep):
        content = re.sub(r'href="index\.html(#.*?)?"', r'href="/\1"', content)
        content = re.sub(r'href="([a-zA-Z0-9_-]+)\.html(#.*?)?"', r'href="\1\2"', content)

    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, _, files in os.walk(directory):
    # skip .git or node_modules if any
    if '.git' in root or 'node_modules' in root:
        continue
    for file in files:
        if file.endswith(".html"):
            process_html_file(os.path.join(root, file))

print("Done processing HTML files.")
