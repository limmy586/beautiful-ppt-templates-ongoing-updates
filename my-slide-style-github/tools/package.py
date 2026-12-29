"""Build a reproducible, single-directory skill archive."""
import hashlib
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
skill = root/'skills/my-slide-style'
out = root/'dist/my-slide-style-v1.0.0.zip'
out.parent.mkdir(exist_ok=True)
with ZipFile(out,'w') as z:
    for f in sorted(skill.rglob('*')):
        if f.is_symlink() or not f.is_file() or f.suffix not in {'.md','.py','.yaml','.svg','.json','.css','.js'}:
            continue
        item = ZipInfo(f.relative_to(skill.parent).as_posix())
        item.create_system = 3
        item.external_attr = 0o100644 << 16
        z.writestr(item,f.read_bytes(),compress_type=ZIP_DEFLATED)
with ZipFile(out) as z:
    assert z.testzip() is None and 'my-slide-style/SKILL.md' in z.namelist()
print(hashlib.sha256(out.read_bytes()).hexdigest(), out.name)
