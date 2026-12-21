"""Build a self-contained staging directory from exact R48 www + approved DL-06C shell."""
import argparse, pathlib, shutil, re, hashlib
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
# Keep the original PWA off the preview until the new shell's offline tests pass.
(out/'runtime.html').write_bytes(runtime.encode('utf-8'))
for name in ('index.html','design.css','catalog.js','design.js'): shutil.copy2(src/name,out/name)
print('Original index SHA256:',hashlib.sha256(original).hexdigest())
assert m[0][1].encode('utf-8') in (out/'runtime.html').read_bytes(), 'Native module changed'
print('Verified: original native calculation/rendering module is unchanged.')
