"""Extract to a new private temporary directory only. Never expand nested archives."""
from pathlib import Path
from zipfile import ZipFile
import shutil
import stat
import sys

root = Path(sys.argv[2])
seen = set()
with ZipFile(sys.argv[1]) as archive:
    entries = archive.infolist()
    if len(entries) > 5000 or sum(item.file_size for item in entries) > 1024**3:
        raise ValueError("Pack exceeds 5,000 entries or 1 GiB. Supply a reviewed directory.")
    for item in entries:
        name = item.filename.rstrip("/")
        parts = name.split("/")
        mode = item.external_attr >> 16
        if (any(part in ("", ".", "..") for part in parts) or "\\" in name
                or ":" in name or name.casefold() in seen or stat.S_ISLNK(mode)
                or item.flag_bits & 1):
            raise ValueError("Unsafe or repeated ZIP member")
        seen.add(name.casefold())
        if item.is_dir():
            continue
        target = root.joinpath(*parts)
        target.parent.mkdir(exist_ok=True, parents=True)
        with archive.open(item) as src, target.open("xb") as dest:
            shutil.copyfileobj(src, dest)
