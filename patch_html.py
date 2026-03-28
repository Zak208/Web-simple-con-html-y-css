import os
from bs4 import BeautifulSoup
import re

html_files = [f for f in os.listdir('.') if f.endswith('.html')]

script_tags = """
    <!-- Animaciones -->
    <script src="assets/js/transitions.js"></script>
    <script src="assets/js/scroll-animations.js"></script>
"""

for file in html_files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Añadir scripts si no están
    if "transitions.js" not in content:
        content = content.replace("</body>", script_tags + "\n</body>")
        
    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)

print("Añadidos scripts a todos los archivos HTML.")
