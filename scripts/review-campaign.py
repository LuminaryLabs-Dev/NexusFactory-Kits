#!/usr/bin/env python3
"""Independently reopen campaign exports and produce a reviewable gallery.
Dependencies: Python 3.10+, Pillow and NumPy. Technical checks never grant art approval.
"""
import argparse, hashlib, html, io, json, re, struct
from pathlib import Path
from PIL import Image, ImageOps
import numpy as np

def sha(data): return hashlib.sha256(data).hexdigest()
def image_check(data, thumbnail=None):
    with Image.open(io.BytesIO(data)) as im:
        im.verify()
    with Image.open(io.BytesIO(data)) as im:
        if im.format!='PNG': raise ValueError('Not PNG')
        im.load(); rgba=im.convert('RGBA'); a=np.asarray(rgba); mask=a[:,:,3]>0
        if not mask.any(): raise ValueError('Empty alpha channel')
        # Crop only the REVIEW thumbnail; original asset bytes are untouched.
        crop=rgba.crop(rgba.getchannel('A').getbbox()); crop.thumbnail((180,140),Image.Resampling.NEAREST)
        if thumbnail:
            bg=Image.new('RGBA',(200,160),(29,37,49,255)); bg.alpha_composite(crop,((200-crop.width)//2,(160-crop.height)//2));bg.convert('RGB').save(thumbnail,'JPEG',quality=88)
        return {'width':im.width,'height':im.height,'visiblePixels':int(mask.sum()),'alphaCoverage':round(float(mask.mean()),6),'pixelHash':sha(a.tobytes())}

def glb_check(data, receipt):
    if len(data)<28 or struct.unpack_from('<4sII',data)!=(b'glTF',2,len(data)):raise ValueError('Invalid GLB header')
    n,t=struct.unpack_from('<I4s',data,12); end=20+n
    if t!=b'JSON' or end+8>len(data):raise ValueError('Invalid GLB JSON chunk')
    j=json.loads(data[20:end]);size,typ=struct.unpack_from('<I4s',data,end); buf=data[end+8:]
    if typ!=b'BIN\0' or len(buf)!=size or j['asset']['version']!='2.0' or len(j['buffers'])!=1 or j['buffers'][0]['byteLength']>size:raise ValueError('Invalid GLB binary buffer')
    if j.get('extras',{}).get('deterministicHash')!=receipt['artifactHash']:raise ValueError('GLB artifact hash mismatch')
    views=j['bufferViews']; acc=j['accessors']; types={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}; dtypes={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}
    for v in views:
        off=v.get('byteOffset',0); n=v['byteLength']
        if v['buffer']!=0 or off<0 or n<0 or off+n>len(buf):raise ValueError('BufferView out of bounds')
    def array(i):
        a=acc[i];v=views[a['bufferView']];dtype=np.dtype(dtypes[a['componentType']]);count=a['count'];dim=types[a['type']];off=a.get('byteOffset',0); length=count*dim*dtype.itemsize
        if count<=0 or off<0 or off+length>v['byteLength'] or v.get('byteStride',dim*dtype.itemsize)!=dim*dtype.itemsize:raise ValueError('Invalid accessor extent/stride')
        arr=np.frombuffer(buf,dtype=dtype,count=count*dim,offset=v.get('byteOffset',0)+off).reshape(count,dim)
        if not np.isfinite(arr).all():raise ValueError('Nonfinite accessor')
        return arr
    tris=0;vertices=0
    for mesh in j['meshes']:
        for p in mesh['primitives']:
            pos=array(p['attributes']['POSITION']); idx=array(p['indices']).ravel()
            if pos.shape[1]!=3 or len(idx)%3 or int(idx.max())>=len(pos):raise ValueError('Invalid triangle index')
            for name,i in p['attributes'].items():
                if len(array(i))!=len(pos):raise ValueError(f'{name} vertex count mismatch')
            if p.get('material',0)>=len(j['materials']):raise ValueError('Invalid material index')
            tris+=len(idx)//3;vertices+=len(pos)
    if not tris:raise ValueError('No triangles')
    for im in j.get('images',[]):
        v=views[im['bufferView']];off=v.get('byteOffset',0);image_check(buf[off:off+v['byteLength']])
    if tris!=receipt['statistics'].get('triangleCount',tris):raise ValueError('Triangle count mismatch')
    return {'triangles':tris,'vertices':vertices,'embeddedImages':len(j.get('images',[]))}

def main():
    p=argparse.ArgumentParser();p.add_argument('campaign',type=Path);p.add_argument('--out',type=Path,required=True);p.add_argument('--mesh-previews',type=Path);a=p.parse_args();root=a.campaign;out=a.out;out.mkdir(); thumbs=out/'thumbs';thumbs.mkdir()
    campaign=json.loads((root/'campaign.json').read_text());plan=campaign['plan'];rows=[];counts={};seen=set();renders={}
    if a.mesh_previews:
        report=json.loads((a.mesh_previews/'render-receipts.json').read_text())
        if report['planHash']!=plan['planHash']:raise ValueError('Render review plan mismatch')
        renders={r['id']:r for r in report['rows'] if r['status']=='rendered'}
    for path in sorted((root/'receipts').glob('*.json')):
        r=json.loads(path.read_text());row={'id':r['id'],'kitId':r['kitId'],'status':r['status'],'review':'pending','checks':{},'thumb':None,'exportSha256':r.get('exportSha256'),'artifactHash':(r.get('receipt') or {}).get('artifactHash')}
        if r['status']=='validated':
            try:
                file=r['file']; assert re.fullmatch(r'[A-Za-z0-9_-]+\.(png|glb|json)',file) and file.startswith(r['id']+'.'),'Unsafe filename'; data=(root/'assets'/file).read_bytes()
                if sha(data)!=r['exportSha256']:raise ValueError('Export SHA-256 mismatch')
                content=r['receipt']['contentHash'];
                if content in seen:raise ValueError('Duplicate content receipt')
                seen.add(content)
                if file.endswith('.png'):
                    row['checks']=image_check(data,thumbs/(r['id']+'.jpg'));row['thumb']='thumbs/'+r['id']+'.jpg'
                elif file.endswith('.glb'):
                    row['checks']=glb_check(data,r['receipt']);preview=(a.mesh_previews/(r['id']+'.png')) if a.mesh_previews else None
                    if preview and preview.is_file() and r['id'] in renders:
                        pix=preview.read_bytes();proof=renders[r['id']]
                        if proof['artifactHash']!=r['receipt']['artifactHash'] or proof['pixelFileSha256']!=sha(pix):raise ValueError('Mesh preview receipt mismatch')
                        image_check(pix,thumbs/(r['id']+'.jpg'));row['thumb']='thumbs/'+r['id']+'.jpg'
                else:json.loads(data);row['checks']={'json':'decoded'}
                row['status']='export-verified'
            except Exception as e:row['status']='export-rejected';row['error']=str(e)
        counts[row['status']]=counts.get(row['status'],0)+1;rows.append(row)
    result={'schemaVersion':'nexusfactory.campaign-review/1','planHash':plan['planHash'],'sourceFingerprint':campaign['sourceFingerprint'],'totalPlanned':plan['total'],'reviewedExports':counts.get('export-verified',0),'counts':counts,'artApprovals':0,'rows':rows};(out/'review.json').write_text(json.dumps(result,indent=2))
    page_size=100;pages=max(1,(len(rows)+page_size-1)//page_size)
    for i in range(pages):
        cards=[]
        for row in rows[i*page_size:(i+1)*page_size]:
            caption=html.escape(row['id']); status=html.escape(row['status']); thumb=row['thumb'];body=f'<img loading="lazy" src="{html.escape(thumb)}" alt="{caption}">' if thumb else '<div class="placeholder">No rendered preview</div>';cards.append(f'<article>{body}<strong>{caption}</strong><p>{status} · Art review pending</p></article>')
        nav=' '.join(f'<a href="page-{n+1:03}.html">{n+1}</a>' for n in range(pages));(out/f'page-{i+1:03}.html').write_text('<!doctype html><meta charset="utf-8"><title>Factory campaign review</title><style>body{background:#121923;color:#e4eaf2;font:14px system-ui;margin:24px}a{color:#78d9f3;margin:5px}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}article{background:#202b39;padding:10px;border-radius:7px;overflow-wrap:anywhere}img,.placeholder{width:100%;height:160px;object-fit:contain;background:#1d2531}p{color:#b1c2ce;font-size:12px}</style><h1>Campaign review</h1><p>'+html.escape(str(counts))+' · no automatic art approvals</p><nav>'+nav+'</nav><main>'+''.join(cards)+'</main>')
    (out/'index.html').write_text('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=page-001.html"><a href="page-001.html">Open gallery</a>')
    print(json.dumps({'counts':counts,'total':len(rows),'artApprovals':0,'pages':pages}))
    if counts.get('export-rejected',0):raise SystemExit(1)
if __name__=='__main__':main()
