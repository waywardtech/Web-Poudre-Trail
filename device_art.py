"""Read published CYD sprites when the artist's working files are absent."""
import struct
from PIL import Image

def decode(path, staging):
    modes = ['loop','pingpong','random','code-sway','code-flicker']
    with path.open('rb') as stream:
        if stream.read(4) != b'LPS1':
            raise ValueError(path)
        for index in range(stream.read(1)[0]):
            x,y,w,h,count,fps,mode,_ = struct.unpack('<4H4B',stream.read(12))
            if not (w and h and x+w<=320 and y+h<=240 and count and fps):
                raise ValueError(path)
            sheet = Image.new('RGBA',(w*count,h))
            for frame in range(count):
                data = stream.read(w*h*3)
                if len(data)!=w*h*3:
                    raise ValueError(path)
                image = Image.new('RGBA',(w,h))
                image.putdata([(c>>11<<3,(c>>5&63)<<2,(c&31)<<3,a)
                               for c,a in struct.iter_unpack('<HB',data)])
                sheet.paste(image,(frame*w,0))
            name = f'device-{index}'
            filename = f'{path.stem}--{name}.png'
            sheet.resize((w*count*4,h*4),Image.Resampling.NEAREST).save(staging/filename)
            yield dict(name=name,file='assets/loops/'+filename,x=x*4,y=y*4,
                       width=w*4,height=h*4,frames=count,fps=fps,mode=modes[mode])

def supplies(src, dest):
    with Image.open(src/'assets/household-supplies-atlas.png') as atlas:
        atlas.thumbnail((768,768),Image.Resampling.LANCZOS)
        atlas.save(dest/'supplies.png')
