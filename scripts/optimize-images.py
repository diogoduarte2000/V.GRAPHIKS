from pathlib import Path
from PIL import Image
import json
ROOT=Path(__file__).resolve().parents[1]
SOURCES={
 'forest-clearing':'public/projects/bosque/architecture-lossless.webp',
 'forest-root':'public/projects/forest/root-house.webp',
 'forest-woodland':'public/projects/forest/forest-immersive.webp',
 'forest-aerial':'public/projects/forest/forest-aerial.webp',
 'lexora-courtyard':'public/projects/lexora/courtyard.webp',
 'forma-residence':'public/projects/forma/residence.webp',
 'forma-urban':'public/projects/forma/urban.webp',
 'forma-interior':'public/projects/forma/interior.webp',
 'lisbon-tram':'public/images/lisbon-tram-cutout.png',
 'vgraphiks-logo':'public/images/vgraphiks-logo-transparent-lossless.webp',
}
output=ROOT/'public/media';output.mkdir(exist_ok=True)
manifest={}
for name,source in SOURCES.items():
 source_path=ROOT/source
 if not source_path.exists():source_path=ROOT/'assets/source-images'/source.removeprefix('public/')
 image=Image.open(source_path);width,height=image.size
 sizes=sorted(set([min(width,w) for w in ([360,720,1440,width] if name=='vgraphiks-logo' else [480,960,1440,width])]))
 files=[]
 for size in sizes:
  target=output/f'{name}-{size}.webp'
  resized=image if size==width else image.resize((size,round(height*size/width)),Image.Resampling.LANCZOS)
  resized.save(target,format='WEBP',lossless=name in ['vgraphiks-logo','lisbon-tram'],quality=94,method=6)
  files.append({'width':size,'url':f'/media/{target.name}','bytes':target.stat().st_size})
 manifest['/'+source.removeprefix('public/')]={'src':files[-1]['url'],'srcset':', '.join(f'{x["url"]} {x["width"]}w' for x in files),'width':width,'height':height,'files':files,'sourceBytes':source_path.stat().st_size}
(output/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
(ROOT/'src/shared/media-map.json').write_text(json.dumps({k:{field:v[field] for field in ['src','srcset','width','height']} for k,v in manifest.items()},separators=(',',':')),encoding='utf-8')
print(json.dumps({'sourceBytes':sum(x['sourceBytes'] for x in manifest.values()),'fullSizeOptimizedBytes':sum(x['files'][-1]['bytes'] for x in manifest.values())}))
