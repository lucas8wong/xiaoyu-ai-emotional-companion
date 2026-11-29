"""Check or apply the pinned Small WeChat update to an offline source copy."""

import argparse
import hashlib
import json
import os
from pathlib import Path
from shutil import copymode
from tempfile import NamedTemporaryFile


def sha(data):
    return hashlib.sha256(data).hexdigest()


def checked_path(root, name):
    path = (root / name).resolve()
    if root not in path.parents:
        raise ValueError(f"Path outside source directory: {name}")
    return path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="offline copy of the production source tree")
    parser.add_argument("--private", type=Path, help="privately provisioned updated source files")
    parser.add_argument("--apply", action="store_true", help="write after all inputs pass validation")
    args = parser.parse_args()
    root = args.root.resolve()
    manifest = json.loads(Path(__file__).with_name("update.json").read_text("utf-8"))
    pending = []
    for name, spec in manifest["files"].items():
        path = checked_path(root, name)
        before = path.read_bytes()
        if sha(before) == spec["result"]:
            continue
        if sha(before) != spec["base"]:
            raise ValueError(f"Unexpected pre-update source: {name}")
        if spec.get("private"):
            if not args.private:
                raise ValueError(f"Supply the updated private file with --private: {name}")
            after = checked_path(args.private.resolve(), name).read_bytes()
        else:
            lines = before.splitlines(keepends=True)
            for start, stop, replacement in reversed(spec["edits"]):
                lines[start:stop] = [replacement.encode("utf-8")]
            after = b"".join(lines)
        if sha(after) != spec["result"]:
            raise ValueError(f"Result digest mismatch: {name}")
        pending.append((path, after))
    if args.apply:
        for path, after in pending:
            # Atomic replacement per file. A stopped application can be resumed
            # because both exact input and exact completed output are accepted.
            with NamedTemporaryFile(dir=path.parent, delete=False) as out:
                temporary = Path(out.name)
            try:
                temporary.write_bytes(after)
                copymode(path, temporary)
                os.replace(temporary, path)
            finally:
                temporary.unlink(missing_ok=True)
    print(f"Verified {len(manifest['files'])} files; "
          f"{len(pending)} {'updated' if args.apply else 'would change'}.")


if __name__ == "__main__":
    main()
