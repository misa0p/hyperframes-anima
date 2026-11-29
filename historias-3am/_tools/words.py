import json,sys,re
d=json.load(open(sys.argv[1]))
words=[]
for seg in d['transcription']:
    for t in seg['tokens']:
        tx=t['text']
        if tx.startswith('[_'): continue
        a=t['offsets']['from']/1000; b=t['offsets']['to']/1000
        if tx.startswith(' ') or not words:
            words.append({'text':tx.strip(),'start':a,'end':b})
        else:
            words[-1]['text']+=tx; words[-1]['end']=max(words[-1]['end'],b)
words=[w for w in words if re.search(r'\w',w['text'])]
for i,w in enumerate(words): w['id']=f'w{i}'; w['start']=round(w['start'],3); w['end']=round(w['end'],3)
json.dump(words,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
print(len(words))
line=''
for w in words:
    line+=f"{w['text']}[{w['start']:.1f}] "
print(line)
