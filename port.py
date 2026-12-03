#!/usr/bin/env python3
"""Import a CYD checkout. Fail on missing required inputs; never alter the source."""
import argparse, pathlib, shutil, subprocess, json, sys
p=argparse.ArgumentParser();p.add_argument('source',type=pathlib.Path);a=p.parse_args();src=a.source.resolve();root=pathlib.Path(__file__).resolve().parent
required=['src/poudre_trail_engine.cpp','include/poudre_trail_engine.hpp','include/world_data.hpp','data/v2/scenes','tools/embed_world.py']
missing=[x for x in required if not (src/x).exists()]
if missing: raise SystemExit('Missing CYD inputs: '+', '.join(missing))
# Generate the embedded world in a temporary copy so uncommitted CSV edits are included.
import tempfile
with tempfile.TemporaryDirectory() as tmp:
 t=pathlib.Path(tmp);shutil.copytree(src/'data',t/'data');(t/'tools').mkdir();(t/'include').mkdir();shutil.copy2(src/'tools/embed_world.py',t/'tools/embed_world.py');subprocess.run([sys.executable,str(t/'tools/embed_world.py')],check=True)
 for f in ['src/poudre_trail_engine.cpp','include/poudre_trail_engine.hpp']:
  dest=root/'vendor/cyd'/f;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src/f,dest)
 shutil.copy2(t/'include/world_data.hpp',root/'vendor/cyd/include/world_data.hpp')
 dest=root/'web/assets/scenes';dest.mkdir(parents=True,exist_ok=True)
 # Prefer the artist's 1280x960 bases, not the 320x240 device exports.
 from PIL import Image
 inputs=sorted((src/'data/v2/scenes').glob('*.png'))
 if not inputs: raise SystemExit('No device scene PNGs found')
 for old in list(dest.glob('*.png'))+list(dest.glob('*.jpg')):old.unlink()
 for device in inputs:
  master=src/'art/v2'/device.stem/(device.stem+'_base.png')
  chosen=master if master.exists() else device
  if chosen==device: print('Warning: no master for',device.stem,'— using 320x240 device image')
  with Image.open(chosen) as image:image.convert('RGB').save(dest/(device.stem+'.jpg'),quality=88,optimize=True,progressive=True)
 try: rev=subprocess.check_output(['git','-c',f'safe.directory={src.as_posix()}','-C',str(src),'rev-parse','HEAD'],text=True).strip();dirty=bool(subprocess.check_output(['git','-c',f'safe.directory={src.as_posix()}','-C',str(src),'status','--porcelain'],text=True).strip())
 except Exception:rev='unknown';dirty=None
 (root/'vendor/cyd/source.json').write_text(json.dumps({'commit':rev,'dirty':dirty},indent=2)+'\n')
print('Imported CYD engine, generated story and v2 scene images. Run build.py and review compatibility.')
