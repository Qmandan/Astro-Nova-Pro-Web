"""Create / verify a byte-for-byte manifest for the tested Pages payload."""
import argparse
import hashlib
import json
import pathlib
import re
import shutil
import tempfile

FORMAT = "AstroNovaDesignRelease1"
REQUIRED = {"index.html", "runtime.html", "catalog.js", "design.js", "design.css",
            "pwa.js", "sw.js", "manifest.webmanifest"}


def describe(root, commit):
    root = pathlib.Path(root)
    if not root.is_dir():
        raise ValueError("Release directory missing")
    files = {}
    for path in sorted(root.rglob("*")):
        if path.is_symlink():
            raise ValueError("Unexpected symbolic link: " + str(path))
        if path.is_file():
            rel = path.relative_to(root).as_posix()
            data = path.read_bytes()
            files[rel] = {"sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data)}
    if not REQUIRED.issubset(files):
        raise ValueError("Required release assets missing")
    sw = (root / "sw.js").read_text(encoding="utf-8")
    pwa = (root / "pwa.js").read_text(encoding="utf-8")
    release = re.search(r"const RELEASE = '([0-9a-f]{20})';", sw)
    if not release or ("const release='" + release[1] + "';") not in pwa:
        raise ValueError("Worker and PWA release IDs disagree")
    assets = re.search(r"const ASSETS = (\[.*?\]);", sw)
    if not assets:
        raise ValueError("Worker asset list missing")
    listed = json.loads(assets[1])
    expected = {"./" + f for f in files if f != "sw.js"}
    if not isinstance(listed, list) or len(listed) != len(expected) or set(listed) != expected:
        raise ValueError("Worker asset list does not exactly cover release files")
    manifest = json.loads((root / "manifest.webmanifest").read_text(encoding="utf-8"))
    for key, value in {"id": "./", "start_url": "./index.html", "scope": "./", "display": "standalone"}.items():
        if manifest.get(key) != value:
            raise ValueError("Installed PWA identity changed: " + key)
    if not manifest.get("icons"):
        raise ValueError("Manifest icons missing")
    for icon in manifest["icons"]:
        path = icon["src"].removeprefix("./")
        if path not in files:
            raise ValueError("Manifest icon missing: " + path)
    return {"format": FORMAT, "commit": commit, "release": release[1],
            "asset_count": len(files), "files": files}


def verify(root, report, commit):
    expected = json.loads(pathlib.Path(report).read_text(encoding="utf-8"))
    actual = describe(root, commit)
    if expected != actual:
        differing = sorted(k for k in expected.get("files", {}).keys() | actual["files"].keys()
                           if expected.get("files", {}).get(k) != actual["files"].get(k))
        raise ValueError("Release manifest mismatch" + (": " + ", ".join(differing) if differing else " (metadata)"))
    return actual


def reject_tampering(root, report, commit):
    with tempfile.TemporaryDirectory() as tmp:
        copy = pathlib.Path(tmp) / "release"
        shutil.copytree(root, copy)
        target = copy / "design.css"
        target.write_bytes(target.read_bytes() + b"\n/* tamper detection test */")
        try:
            verify(copy, report, commit)
        except ValueError:
            pass
        else:
            raise ValueError("Tampered asset accepted")
        target.unlink()
        try:
            verify(copy, report, commit)
        except ValueError:
            pass
        else:
            raise ValueError("Incomplete release accepted")
    print("PASS modified and missing release asset rejection")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default="design-preview")
    parser.add_argument("--report", default="design-preview-release.json")
    parser.add_argument("--commit", required=True)
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", args.commit):
        raise ValueError("Expected full Git commit SHA")
    if args.write:
        info = describe(args.root, args.commit)
        pathlib.Path(args.report).write_text(json.dumps(info, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    info = verify(args.root, args.report, args.commit)
    if args.self_test:
        reject_tampering(args.root, args.report, args.commit)
    print("PASS release", info["release"], "commit", info["commit"], "files", info["asset_count"])


if __name__ == "__main__":
    main()
