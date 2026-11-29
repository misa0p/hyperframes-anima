import json,subprocess,sys
# (src_start, src_end, dst_start, label)
PLANS={
 'ep1':dict(src='_src/voz-ep1.mp3',total=96.0,segs=[(5.45,8.85,0.35,'hook'),(0.0,4.70,4.40,'title'),(9.80,93.39,9.50,'story')]),
 'ep2':dict(src='_src/voz-ep2.mp3',total=102.0,segs=[(6.00,9.55,0.35,'hook'),(0.0,5.50,4.50,'title'),(10.45,99.47,10.40,'story')]),
}
FIX={'Mire':'Miré','2.':'2'}
for ep,p in PLANS.items():
    words=json.load(open(f'_src/words-{ep}.json'))
    out=[]
    owner={}
    for i,w in enumerate(words):
        for j,(a,b,d,lab) in enumerate(p['segs']):
            if a<=w['start']<b: owner[i]=j
        if i not in owner:
            for j,(a,b,d,lab) in enumerate(p['segs']):
                if b<=w['start']<b+0.7: owner[i]=j
    for j,(a,b,d,lab) in enumerate(p['segs']):
        for i,w in enumerate(words):
            if owner.get(i)==j:
                o=d-a; nw=dict(w); L=b-a
                st=min(max(0,w['start']-a),L-0.25); en=min(max(st+0.12,w['end']-a),L)
                nw['start']=round(d+st,3); nw['end']=round(d+en,3)
                nw['text']=FIX.get(nw['text'],nw['text']); nw['seg']=lab; out.append(nw)
    out.sort(key=lambda w:w['start'])
    for i,w in enumerate(out): w['id']=f'w{i}'
    json.dump(out,open(f'_src/words-{ep}-final.json','w'),ensure_ascii=False,indent=0)
    # audio
    inputs=[];filt=[];labels=[]
    for i,(a,b,d,lab) in enumerate(p['segs']):
        filt.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={b-a-0.04}:d=0.04,adelay={int(d*1000)}:all=1[s{i}]")
        labels.append(f"[s{i}]")
    fc=';'.join(filt)+';'+''.join(labels)+f"amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{p['total']}[out]"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p['src'],'-filter_complex',fc,'-map','[out]','-ar','44100','-ac','1',f'_src/voz-{ep}-final.wav'],check=True)
    print(ep,len(out),'words; last',out[-1])
