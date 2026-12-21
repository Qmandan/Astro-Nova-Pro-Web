"""Build a self-contained staging directory from exact R48 www + approved DL-06C shell."""
import argparse, pathlib, shutil, re, hashlib, json
p=argparse.ArgumentParser();p.add_argument('--native',default='www');p.add_argument('--output',default='design-preview');a=p.parse_args()
native=pathlib.Path(a.native);out=pathlib.Path(a.output);src=pathlib.Path(__file__).resolve().parents[1]/'src'
if out.exists(): shutil.rmtree(out)
shutil.copytree(native,out)
original=(native/'index.html').read_bytes()
runtime=original.decode('utf-8')
# insert only after final original module statements; leave all original module bytes intact
m=list(re.finditer(r'<script\s+type=["\']?module["\']?\s*>(.*?)</script>',runtime,re.S))
assert len(m)==1, 'expected one native module'
bridge=(src/'engine-bridge.js').read_text(encoding='utf-8')
runtime=runtime[:m[0].end(1)]+'\n'+bridge+'\n'+runtime[m[0].end(1):]
runtime=re.sub(r'<script\s+src=["\']\./pwa\.js["\']\s*></script>','',runtime)
# Runtime is passive: only the approved top-level shell registers the worker.
(out/'runtime.html').write_bytes(runtime.encode('utf-8'))
for name in ('index.html','design.css','catalog.js','design.js'): shutil.copy2(src/name,out/name)
# Preserve the existing installed application's manifest ID, scope and icons.
manifest_path=out/'manifest.webmanifest'
manifest=json.loads(manifest_path.read_text(encoding='utf-8')) if manifest_path.exists() else {"id":"./","name":"Astro Nova Pro","short_name":"Astro Nova","lang":"tr","start_url":"./index.html","scope":"./","display":"standalone"}
manifest.update(background_color="#151820",theme_color="#151820")
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
# All release assets are local. Generate a deterministic release hash from every
# asset and template, not from a wall-clock timestamp or a manually maintained list.
assets=sorted('./'+f.relative_to(out).as_posix() for f in out.rglob('*') if f.is_file() and f.name not in ('sw.js','pwa.js'))
assets.append('./pwa.js')
hashed=hashlib.sha256()
for path in assets:
    hashed.update(path.encode('utf-8'))
    hashed.update((src/'pwa.js' if path=='./pwa.js' else out/path[2:]).read_bytes())
hashed.update((src/'sw.js').read_bytes())
release=hashed.hexdigest()[:20]
(out/'pwa.js').write_text((src/'pwa.js').read_text(encoding='utf-8').replace('__DL06C_RELEASE__',release),encoding='utf-8')
(out/'sw.js').write_text((src/'sw.js').read_text(encoding='utf-8').replace('__DL06C_RELEASE__',release).replace('__DL06C_ASSETS__',json.dumps(assets)),encoding='utf-8')
print('Offline release:',release,'assets:',len(assets))
print('Original index SHA256:',hashlib.sha256(original).hexdigest())
assert m[0][1].encode('utf-8') in (out/'runtime.html').read_bytes(), 'Native module changed'
print('Verified: original native calculation/rendering module is unchanged.')
