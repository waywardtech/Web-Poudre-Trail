#!/usr/bin/env python3
"""Build a static web distribution using an activated Emscripten SDK."""
from pathlib import Path
import os, shutil, stat, subprocess, zipfile
root=Path(__file__).resolve().parent
emcc=shutil.which('em++') or shutil.which('em++.bat')
if not emcc: raise SystemExit('Activate Emscripten first: em++ was not found on PATH.')
out=root/'dist'
def clear_readonly(func, path, _error):
 os.chmod(path, stat.S_IWRITE | stat.S_IREAD)
 func(path)
if out.exists(): shutil.rmtree(out, onerror=clear_readonly)
shutil.copytree(root/'web',out,ignore=shutil.ignore_patterns('bridge.cpp'))
cmd=[emcc,str(root/'web/bridge.cpp'),str(root/'vendor/cyd/src/poudre_trail_engine.cpp'),'-I'+str(root/'vendor/cyd/include'),'-std=c++17','-O2','-sALLOW_MEMORY_GROWTH=1','-sEXPORTED_RUNTIME_METHODS=["ccall","UTF8ToString"]','-o',str(out/'engine.js')]
subprocess.run(cmd,check=True)
with zipfile.ZipFile(root/'poudre-trail-web.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(out.rglob('*')):
  if p.is_file(): z.write(p,p.relative_to(out))
shutil.copy2(root/'poudre-trail-web.zip', out/'poudre-trail-web.zip')
print('Built dist/ and poudre-trail-web.zip')
