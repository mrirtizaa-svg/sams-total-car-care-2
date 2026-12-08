"""Import only owner-approved originals, never downloads or publishes anything."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageOps
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('--confirm-rights',action='store_true');a=p.parse_args()
if not a.confirm_rights:p.error('Confirm reuse rights for these photos before importing.')
root=Path(__file__).resolve().parents[1];manifest=root/'config/photos.json';data=json.loads(manifest.read_text());count=0
for record in data:
 f=a.source/(record['id']+'.jpg')
 if not f.is_file():continue
 im=ImageOps.exif_transpose(Image.open(f)).convert('RGB');im.thumbnail((2200,1600));target=root/'public/photos'/f"{record['id']}.webp";im.save(target,'WEBP',quality=86,method=6);record['permission']='approved';record['local']=str(target.relative_to(root));count+=1;print(record['id'],im.size)
manifest.write_text(json.dumps(data,indent=2)+'\n');print('Imported',count,'approved originals. Restart the local server.')
