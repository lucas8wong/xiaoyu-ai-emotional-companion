"""Apply a pinned Xiaoyu source update to an offline checkout (Python 3.9+)."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import stat
import sys
from tempfile import NamedTemporaryFile


def source_path(root, name):
    path = root.joinpath(name)
    if root not in path.resolve().parents or path.is_symlink():
        raise ValueError(f"Unexpected source path: {name}")
    return path


def read_source(path):
    if not path.exists():
        return None, None
    raw = path.read_bytes()
    newline = "\r\n" if b"\r\n" in raw and b"\n" not in raw.replace(b"\r\n", b"") else "\n"
    return raw.decode("utf-8").replace("\r\n", "\n"), newline


def digest(text):
    return None if text is None else hashlib.sha256(text.encode("utf-8")).hexdigest()


def replace_file(path, text, newline):
    if text is None:
        path.unlink()
        return
    replacement = None
    try:
        with NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
            replacement = Path(tmp.name)
            tmp.write(text.replace("\n", newline or "\n").encode("utf-8"))
        if path.exists():
            replacement.chmod(stat.S_IMODE(path.stat().st_mode))
        os.replace(replacement, path)
    finally:
        if replacement is not None:
            replacement.unlink(missing_ok=True)


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="offline copy of the matching deployed source")
    parser.add_argument("--full", action="store_true", help="include regression tests and test commands")
    parser.add_argument("--private", type=Path, help="directory of updated private test fixtures")
    parser.add_argument("--apply", action="store_true", help="apply after validating the complete selection")
    args = parser.parse_args()
    root = args.root.resolve(strict=True)
    manifest = json.loads(Path(__file__).with_name("changes.json").read_text(encoding="utf-8"))
    pending = []
    checked = 0
    for name, entry in manifest.items():
        if entry["group"] == "verification" and not args.full:
            continue
        checked += 1
        path = source_path(root, name)
        before, newline = read_source(path)
        fingerprint = digest(before)
        if fingerprint == entry["result"]:
            continue
        omitted_line = entry.get("remove_once_before_check")
        if omitted_line:
            if before is None or before.count(omitted_line) != 1:
                raise ValueError(f"Expected one retired setting: {name}")
            before = before.replace(omitted_line, "")
        if digest(before) != entry["base"]:
            raise ValueError(f"Source version mismatch: {name}")
        if entry["result"] is None:
            after = None
        elif entry.get("private"):
            if args.private is None:
                raise ValueError(f"Supply the updated test file under --private: {name}")
            after, _ = read_source(source_path(args.private.resolve(strict=True), name))
        else:
            after = before or ""
            for start, stop, addition in reversed(entry["edits"]):
                after = after[:start] + addition + after[stop:]
        if digest(after) != entry["result"]:
            raise ValueError(f"Update result mismatch: {name}")
        pending.append((path, fingerprint, after, newline))

    if args.apply:
        for path, fingerprint, after, newline in pending:
            if digest(read_source(path)[0]) != fingerprint:
                raise ValueError(f"Source changed during update: {path.relative_to(root)}")
            replace_file(path, after, newline)
    status = "updated" if args.apply else "pending"
    print(f"Verified {checked} paths, {len(pending)} {status}.")


if __name__ == "__main__":
    try:
        run()
    except (OSError, ValueError) as exc:
        sys.exit(str(exc))
