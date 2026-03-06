import glob
import os
import re

src_dir = 'd:/VIIT/TY/Semester 6/Generative AI/PBL/PostSips/src/pages'
files = glob.glob(f'{src_dir}/*.tsx')

for file_path in files:
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip files that don't import AppLayout
    if 'AppLayout' not in content:
        continue

    # Remove import { AppLayout } from '@/components/layout/AppLayout';
    content = re.sub(r'import\s+{\s*AppLayout\s*}\s+from\s+[\'\"].?/?components/layout/AppLayout[\'\"]\s*;\n?', '', content)
    content = re.sub(r'import\s+{\s*AppLayout\s*}\s+from\s+[\'\"]@/components/layout/AppLayout[\'\"]\s*;\n?', '', content)

    # Remove <AppLayout> and </AppLayout>
    content = content.replace('<AppLayout>', '<>')
    content = content.replace('</AppLayout>', '</>')

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
print('Done!')
