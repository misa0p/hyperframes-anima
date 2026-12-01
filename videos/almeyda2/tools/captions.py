import json, re, difflib, unicodedata, html, sys
P = sys.argv[1]
SCRIPT = """¿Te imaginas que el entrenador que hizo campeón a tu equipo ahora sea quien intenta eliminarlo?
Eso es exactamente lo que está pasando con Matías Almeyda.
Pero… ¿por qué los aficionados de Chivas lo quieren tanto?
Para entenderlo, hay que regresar a 2015.
Almeyda llegó a Guadalajara cuando Chivas estaba pasando por uno de los momentos más complicados de su historia reciente.
Y en lugar de solamente salvar al equipo… lo convirtió en campeón.
En apenas unos meses ganó la Copa MX.
Después consiguió la Supercopa MX.
Y en 2017 llegó el momento que hizo que los chivistas nunca lo olvidaran:
Chivas volvió a ganar la Liga MX después de 11 años.
Pero Almeyda todavía tenía otra sorpresa.
En 2018 llevó al Rebaño a ganar la Concachampions, consiguiendo un título internacional que Chivas no ganaba desde hacía más de cinco décadas.
En total… cinco títulos oficiales.
Y no solamente fueron los trofeos.
Almeyda conectó con la afición.
Defendía al club, hablaba de su grandeza, y consiguió que muchos aficionados sintieran que Chivas había recuperado su identidad.
Por eso, para muchos chivistas, Almeyda no es simplemente un exentrenador.
Es un ídolo.
Pero aquí viene lo curioso…
Ocho años después de su salida, Almeyda regresó a México.
Solo que esta vez… para dirigir a Monterrey.
Y ahora el destino lo puso frente a Chivas en una semifinal.
El hombre que alguna vez hizo celebrar al Rebaño…
ahora puede ser quien termine con su sueño de ser campeón.
Y quizá por eso esta serie sea mucho más que una semifinal.
Porque para Chivas…
Matías Almeyda siempre será parte de su historia."""
KEY = {"campeón","almeyda","matías","chivas","2015","2017","2018","copa","mx","supercopa","liga","11","concachampions","cinco","décadas","títulos","ídolo","monterrey","semifinal","rebaño","historia","eliminarlo","afición","identidad","ocho","curioso","grandeza","club","trofeos","sueño"}
def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)
# script words keep their punctuation for display
sw = SCRIPT.replace("…", "… ").split()
sw = [w for w in sw if norm(w) or w == "…"]
sw = [w for w in sw if norm(w)]
d = json.load(open(P + "/assets/audio/transcript.json"))
ww = d if isinstance(d, list) else d["words"]
vocab = {norm(w) for w in sw}
toks = []
for w in ww:
    t = w["text"].strip()
    parts = [p for p in re.split(r"¿", t) if p]
    # "Yno" / "Yahora" / "Yquizá": whisper glued the "Y" on
    if len(parts) == 1 and len(t) > 2 and t[0] == "Y" and t[1].islower() and norm(t[1:]) in vocab:
        parts = ["Y", t[1:]]
    n = len(parts)
    for i, p in enumerate(parts):
        a = w["start"] + (w["end"] - w["start"]) * i / n
        b = w["start"] + (w["end"] - w["start"]) * (i + 1) / n
        toks.append((norm(p), a, b))
# numbers the voice reads as words
alias = {"5": "cinco", "8": "ocho", "almeida": "almeyda", "natias": "matias"}
A = [norm(w) for w in sw]
B = [alias.get(t[0], t[0]) for t in toks]
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
times = [None] * len(sw)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        times[blk.a + k] = (toks[blk.b + k][1], toks[blk.b + k][2])
# fill gaps by interpolation between known neighbours
i = 0
while i < len(sw):
    if times[i] is None:
        j = i
        while j < len(sw) and times[j] is None:
            j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(sw) else t0 + 0.4 * (j - i)
        step = (t1 - t0) / (j - i)
        for k in range(i, j):
            times[k] = (t0 + step * (k - i), t0 + step * (k - i + 1))
        i = j
    else:
        i += 1
miss = sum(1 for k in range(len(sw)) if not any(blk.a <= k < blk.a + blk.size for blk in sm.get_matching_blocks()))
print("script words", len(sw), "unmatched (interpolated)", miss, file=sys.stderr)
# groups: up to 3 words, break after punctuation or a pause
groups = []
cur = []
for k, w in enumerate(sw):
    cur.append(k)
    gap = times[k + 1][0] - times[k][1] if k + 1 < len(sw) else 1
    if len(cur) == 3 or re.search(r"[.,:?…]$", w) or gap > 0.15:
        groups.append(cur)
        cur = []
if cur:
    groups.append(cur)
out = []
for gi, g in enumerate(groups):
    st = max(0.0, times[g[0]][0] - 0.05)
    nxt = times[groups[gi + 1][0]][0] - 0.05 if gi + 1 < len(groups) else times[g[-1]][1] + 1.2
    en = min(max(times[g[-1]][1] + 0.1, st + 0.35), nxt)
    words = []
    for k in g:
        w = sw[k].strip("¿?.,:…")
        cls = "w k" if norm(w) in KEY else "w"
        words.append('<span class="%s">%s</span>' % (cls, html.escape(w)))
    out.append('    <div id="cap-%d" class="clip cap" data-start="%.2f" data-duration="%.2f" data-track-index="0">%s</div>' % (gi, st, en - st, " ".join(words)))
end = times[-1][1] + 0.1
tpl = open(P + "/compositions/captions.tpl.html").read()
open(P + "/compositions/captions.html", "w").write(tpl.replace("<!--GROUPS-->", "\n".join(out)))
print("groups", len(groups), "end", round(end, 2), file=sys.stderr)
