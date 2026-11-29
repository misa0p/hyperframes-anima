"""Genera index.html, compositions/subtitulos.html y compositions/rotulos.html de un episodio.

Uso: python3 _tools/build.py ep1|ep2   (desde historias-3am/)
Los subtítulos salen de _src/words-<ep>-final.json (tiempos de cada palabra de la voz).
"""
import json
import re
import sys
from html import escape

SERIE = "Historias de las 3 de la mañana"
CIERRE = "Mañana, otra historia de las 3 de la mañana."

EPISODES = {
    "ep2": dict(
        dir="ep2-charro-negro",
        num=2,
        titulo="El Charro Negro",
        dur=102.0,
        voz_dur=101.65,
        title_card=(4.45, 10.2),
        question=("¿Tú la habrías aceptado?", 94.0),
        end_t=96.25,
        # palabras que se encienden en rojo (texto exacto del transcript)
        keys=["negro", "pierde", "abuelo", "grillos.", "persona.", "cascos.", "bolsillo.", "estaba.", "ahí.", "moneda.", "sola"],
        hook_badge=("3:00 AM", "camino viejo"),
        placas=[
            (10.45, 1.85, "SEGÚN LA TRADICIÓN", "leyenda popular mexicana"),
            (32.0, 4.9, "EL ABUELO", "relato de ficción"),
            (85.45, 3.4, "UNA SOLA MONEDA", "nunca la había visto"),
        ],
        pills=[
            (15.3, 1.65, "negro y plata"),
            (19.4, 3.9, "una bolsa de monedas"),
            (23.5, 3.9, "algo que no vuelve"),
            (37.5, 2.7, "silencio"),
            (64.95, 3.3, "algo pesado"),
            (71.65, 2.9, "las luces del pueblo"),
        ],
        audio=[
            # id, archivo, inicio, duración, volumen, fade_in, fade_out
            ("sello", "sello-3am.wav", 0.0, 8.5, 0.5, 0, 1.5),
            ("drone", "drone.wav", 0.0, 102.0, 0.09, 2, 3),
            ("viento", "viento.wav", 0.0, 102.0, 0.16, 2, 3),
            ("herr-ini", "herraduras.wav", 0.0, 4.4, 0.35, 0.3, 1.2),
            ("swoosh-titulo", "whoosh-cinematic.mp3", 4.2, 2.5, 0.35, 0, 0.5),
            ("grillos", "grillos.wav", 27.6, 11.4, 0.13, 2, 0.15),
            ("herr-1", "herraduras.wav", 41.0, 12.0, 0.45, 2, 0.5),
            ("golpe-cascos", "impact-bass-2.mp3", 44.3, 2.5, 0.5, 0, 0.5),
            ("herr-2", "herraduras.wav", 52.8, 12.0, 0.5, 0.5, 0.5),
            ("resoplido-1", "resoplido.wav", 62.2, 1.6, 0.45, 0, 0.2),
            ("resoplido-2", "resoplido.wav", 63.7, 1.6, 0.35, 0, 0.2),
            ("herr-3", "herraduras.wav", 64.6, 7.4, 0.45, 0.3, 3),
            ("golpe-bolsillo", "golpe-bolsillo.wav", 65.95, 0.8, 0.8, 0, 0.1),
            ("golpe-giro", "impact-bass-1.mp3", 82.3, 2.1, 0.55, 0, 1),
            ("moneda", "moneda.wav", 84.6, 2.5, 0.35, 0, 0.5),
            ("herr-fin", "herraduras.wav", 96.4, 5.6, 0.35, 1, 2),
            ("sello-fin", "sello-3am.wav", 96.3, 5.7, 0.35, 0, 2),
        ],
    ),
    "ep1": dict(
        dir="ep1-la-llamada",
        num=1,
        titulo="La llamada",
        dur=96.0,
        voz_dur=95.65,
        title_card=(4.4, 9.35),
        question=("¿Tú habrías colgado?", 87.4),
        end_t=89.1,
        keys=["ella.", "luz.", "respiraba.", "problemas.", "cerrada,", "llave", "armario", "cierto,", "mí.", "dormida.", "apagado", "abierta.", "horas,", "minuto."],
        hook_badge=("3:00 AM", "llamada entrante"),
        placas=[
            (23.15, 4.45, "NO ENCIENDAS LA LUZ", "fue lo que me pidió"),
            (70.2, 4.2, "APAGADO", "desde las diez"),
        ],
        pills=[
            (11.65, 3.7, "se acuesta a las diez"),
            (32.55, 0.95, "solo respiraba"),
            (54.85, 2.7, "todo era cierto"),
        ],
        audio=[
            ("sello", "sello-3am.wav", 0.0, 8.5, 0.45, 0, 1.5),
            ("ring", "ringtone.wav", 0.0, 4.3, 0.22, 0, 0.4),
            ("drone", "drone.wav", 0.0, 96.0, 0.09, 2, 3),
            ("swoosh-titulo", "whoosh-cinematic.mp3", 4.15, 2.5, 0.35, 0, 0.5),
            ("ring-2", "ringtone.wav", 15.4, 2.4, 0.16, 0, 0.3),
            ("resp-1", "respiracion.wav", 32.2, 14.0, 0.08, 1.5, 2),
            ("resp-2", "respiracion.wav", 57.6, 5.6, 0.16, 1.0, 0.1),
            ("golpe-colgar", "impact-bass-2.mp3", 63.1, 2.5, 0.4, 0, 0.5),
            ("golpe-giro", "impact-bass-1.mp3", 79.85, 2.1, 0.55, 0, 1),
            ("glitch", "glitch-1.mp3", 82.3, 1.0, 0.25, 0, 0.2),
            ("sello-fin", "sello-3am.wav", 89.1, 6.9, 0.4, 0, 2),
        ],
    ),
}

PUNCT_END = re.compile(r"[.,?!;:]$")


def caption_groups(words, stop_t):
    ws = [w for w in words if w.get("seg") != "title" and w["start"] < stop_t - 0.05]
    groups, cur = [], []
    for i, w in enumerate(ws):
        if cur:
            gap = w["start"] - cur[-1]["end"]
            chars = sum(len(x["text"]) + 1 for x in cur) + len(w["text"])
            if gap > 0.35 or len(cur) >= 4 or chars > 16:
                groups.append(cur)
                cur = []
        cur.append(w)
        if PUNCT_END.search(w["text"]):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    out = []
    for gi, g in enumerate(groups):
        start = max(0.1, g[0]["start"] - 0.08)
        nxt = groups[gi + 1][0]["start"] - 0.1 if gi + 1 < len(groups) else stop_t
        end = min(nxt, g[-1]["end"] + 0.7, stop_t)
        end = max(end, g[-1]["end"] + 0.05)
        out.append(dict(words=g, start=round(start, 3), end=round(end, 3)))
    # sin solapes
    for a, b in zip(out, out[1:]):
        if a["end"] > b["start"] - 0.02:
            a["end"] = round(b["start"] - 0.02, 3)
    return out


def build(ep):
    E = EPISODES[ep]
    words = json.load(open(f"_src/words-{ep}-final.json"))
    for w in words:
        w["text"] = {"frío": "frío,"}.get(w["text"], w["text"])
    D = E["dur"]
    q_text, q_t = E["question"]
    groups = caption_groups(words, q_t)

    # ---------- subtítulos ----------
    keys = set(E["keys"])
    gh, js = [], []
    for gi, g in enumerate(groups):
        spans = []
        for w in g["words"]:
            cls = "w k" if w["text"] in keys else "w"
            spans.append(f'<span id="sub-{w["id"]}" class="{cls}">{escape(w["text"])}</span>')
        gh.append(
            f'      <div id="sub-g{gi}" class="grupo clip" data-start="{g["start"]}" data-duration="{round(g["end"]-g["start"],3)}">'
            f'<div class="linea" id="sub-l{gi}">{" ".join(spans)}</div></div>'
        )
        js.append(
            f'tl.fromTo("#sub-l{gi}", {{opacity:0, filter:"blur(6px)"}}, {{opacity:1, filter:"blur(0px)", duration:0.16, ease:"power3.out"}}, {g["start"]});'
        )
        for w in g["words"]:
            k = w["text"] in keys
            col = "#e0453a" if k else "#f1eadc"
            js.append(
                f'tl.fromTo("#sub-{w["id"]}", {{color:"rgba(241,234,220,0.32)", scale:1}}, {{color:"{col}", scale:{1.07 if k else 1}, duration:0.09, ease:"power2.out"}}, {max(g["start"], w["start"])});'
            )
        js.append(f'tl.to("#sub-l{gi}", {{opacity:0, duration:0.12, ease:"power2.in"}}, {round(max(g["start"]+0.17, g["end"]-0.12),3)});')
    subs = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .grupo {{ position: absolute; left: 120px; top: 330px; width: 768px; text-align: center; overflow: visible; }}
    .linea {{ display: block; font-family: "Montserrat", sans-serif; font-weight: 800; font-size: 72px; line-height: 1.12; letter-spacing: -0.5px;
      text-shadow: 0 4px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9); }}
    .w {{ display: inline-block; color: rgba(241,234,220,0.32); }}
  </style>
  <div id="root" data-composition-id="subtitulos" data-width="1080" data-height="1920">
{chr(10).join(gh)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10)+'    '.join(js)}
    window.__timelines["subtitulos"] = tl;
  </script>
</template>
"""
    open(f'{E["dir"]}/compositions/subtitulos.html', "w").write(subs)

    # ---------- rótulos ----------
    tc0, tc1 = E["title_card"]
    hb_big, hb_small = E["hook_badge"]
    rh, rj = [], []
    # placa del gancho
    rh.append(
        f'''      <div id="r-hook" class="clip placa-wrap" data-start="0" data-duration="{round(tc0-0.15,2)}"><div class="placa" id="r-hook-in"><div class="placa-big reloj">{hb_big}</div><div class="placa-small">{escape(hb_small)}</div></div></div>'''
    )
    rj.append('tl.fromTo("#r-hook-in", {opacity:1, scale:1.05}, {opacity:1, scale:1, duration:0.5, ease:"expo.out"}, 0);')
    rj.append(f'tl.to("#r-hook-in", {{opacity:0, filter:"blur(8px)", duration:0.2, ease:"power2.in"}}, {round(tc0-0.4,2)});')
    # tarjeta de título de la serie
    rh.append(
        f'''      <div id="r-titulo" class="clip titulo" data-start="{tc0}" data-duration="{round(tc1-tc0,2)}">
        <div class="t-serie" id="r-t-serie">{escape(SERIE.upper())}</div>
        <div class="t-raya" id="r-t-raya"></div>
        <div class="t-ep" id="r-t-ep">EP. {E["num"]}</div>
        <div class="t-nombre" id="r-t-nombre">{escape(E["titulo"])}</div>
      </div>'''
    )
    rj += [
        f'tl.fromTo("#r-t-serie", {{opacity:0, scale:1.08}}, {{opacity:1, scale:1, duration:1.1, ease:"expo.out"}}, {tc0+0.1});',
        f'tl.fromTo("#r-t-raya", {{scaleX:0}}, {{scaleX:1, duration:0.8, ease:"expo.out"}}, {tc0+0.5});',
        f'tl.fromTo("#r-t-ep", {{opacity:0}}, {{opacity:1, duration:0.4, ease:"power2.out"}}, {tc0+2.3});',
        f'tl.fromTo("#r-t-nombre", {{opacity:0, filter:"blur(10px)"}}, {{opacity:1, filter:"blur(0px)", duration:0.5, ease:"power3.out"}}, {tc0+2.45});',
        f'tl.to("#r-titulo > div", {{opacity:0, filter:"blur(8px)", duration:0.25, ease:"power2.in", stagger:0.04}}, {round(tc1-0.45,2)});',
    ]
    for i, (t, d, big, small) in enumerate(E["placas"]):
        rh.append(
            f'      <div id="r-p{i}" class="clip placa-wrap" data-start="{t}" data-duration="{d}"><div class="placa" id="r-p{i}-in"><div class="placa-big">{escape(big)}</div><div class="placa-small">{escape(small)}</div></div></div>'
        )
        rj.append(f'tl.fromTo("#r-p{i}-in", {{opacity:0, y:24}}, {{opacity:1, y:0, duration:0.45, ease:"expo.out"}}, {t+0.05});')
        rj.append(f'tl.to("#r-p{i}-in", {{opacity:0, filter:"blur(6px)", duration:0.18, ease:"power2.in"}}, {round(t+d-0.2,2)});')
    for i, (t, d, txt) in enumerate(E["pills"]):
        rh.append(
            f'      <div id="r-c{i}" class="clip pill-wrap" data-start="{t}" data-duration="{d}"><span class="pill" id="r-c{i}-in">{escape(txt)}</span></div>'
        )
        rj.append(f'tl.fromTo("#r-c{i}-in", {{opacity:0, scale:0.9}}, {{opacity:1, scale:1, duration:0.3, ease:"back.out(1.6)"}}, {t+0.05});')
        rj.append(f'tl.to("#r-c{i}-in", {{opacity:0, duration:0.15, ease:"power2.in"}}, {round(t+d-0.17,2)});')
    # pregunta al espectador
    et = E["end_t"]
    rh.append(
        f'      <div id="r-pregunta" class="clip pregunta" data-start="{q_t}" data-duration="{round(et-q_t-0.05,2)}"><div id="r-preg-in">{escape(q_text)}</div></div>'
    )
    qw = q_text.split(" ")
    rj.append(f'tl.fromTo("#r-preg-in", {{opacity:0, filter:"blur(12px)", scale:1.06}}, {{opacity:1, filter:"blur(0px)", scale:1, duration:0.6, ease:"expo.out"}}, {q_t+0.05});')
    rj.append(f'tl.to("#r-preg-in", {{opacity:0, filter:"blur(8px)", duration:0.25, ease:"power2.in"}}, {round(et-0.32,2)});')
    # tarjeta final con la frase fija
    rh.append(
        f'''      <div id="r-fin" class="clip fin" data-start="{et}" data-duration="{round(D-et,2)}">
        <div class="f-frase" id="r-f-frase">{escape(CIERRE)}</div>
        <div class="t-raya f-raya" id="r-f-raya"></div>
        <div class="f-serie" id="r-f-serie">{escape(SERIE.upper())}</div>
      </div>'''
    )
    rj += [
        f'tl.fromTo("#r-f-frase", {{opacity:0, filter:"blur(10px)"}}, {{opacity:1, filter:"blur(0px)", duration:0.7, ease:"power3.out"}}, {et+0.1});',
        f'tl.fromTo("#r-f-raya", {{scaleX:0}}, {{scaleX:1, duration:0.8, ease:"expo.out"}}, {et+0.9});',
        f'tl.fromTo("#r-f-serie", {{opacity:0, scale:1.08}}, {{opacity:0.85, scale:1, duration:1.2, ease:"expo.out"}}, {et+1.1});',
    ]
    rot = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .placa-wrap {{ position: absolute; left: 120px; top: 1040px; width: 660px; display: flex; justify-content: center; }}
    .placa {{ display: inline-block; max-width: 660px; padding: 20px 34px 18px; background: rgba(6,6,9,0.82); border: 2px solid rgba(214,203,182,0.55);
      box-shadow: 0 0 0 6px rgba(0,0,0,0.35), 0 20px 50px rgba(0,0,0,0.6); text-align: center; }}
    .placa-big {{ font-family: "Oswald", sans-serif; font-weight: 700; font-size: 58px; line-height: 1; color: #efe6d2; letter-spacing: 3px; }}
    .placa-big.reloj {{ font-family: "JetBrains Mono", monospace; font-size: 84px; color: #e0453a; letter-spacing: 2px; text-shadow: 0 0 24px rgba(224,69,58,0.55); }}
    .placa-small {{ margin-top: 10px; font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 28px; color: rgba(239,230,210,0.78); letter-spacing: 4px; text-transform: uppercase; }}
    .pill-wrap {{ position: absolute; left: 120px; top: 1150px; width: 660px; text-align: center; }}
    .pill {{ display: inline-block; padding: 12px 30px; border-radius: 40px; background: rgba(120,22,18,0.88); color: #f3e9d8;
      font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 34px; letter-spacing: 1px; box-shadow: 0 8px 24px rgba(0,0,0,0.5); }}
    .titulo::before, .fin::before, .pregunta::before {{ content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse 70% 32% at 50% 50%, rgba(0,0,0,0.78), rgba(0,0,0,0.35) 70%, rgba(0,0,0,0) 100%); }}
    .titulo > div, .fin > div, .pregunta > div {{ position: relative; }}
    .titulo, .fin, .pregunta {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 192px 0 120px; }}
    .t-serie {{ font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 32px; letter-spacing: 7px; color: rgba(239,230,210,0.8); line-height: 1.5; }}
    .t-raya {{ width: 300px; height: 3px; background: #b3332a; margin: 34px 0 30px; transform-origin: 50% 50%; }}
    .t-ep {{ font-family: "Oswald", sans-serif; font-weight: 600; font-size: 46px; letter-spacing: 8px; color: #e0453a; }}
    .t-nombre {{ margin-top: 10px; font-family: "Playfair Display", serif; font-weight: 700; font-size: 112px; line-height: 1.02; color: #f3ebdc; text-shadow: 0 6px 30px rgba(0,0,0,0.9); }}
    .pregunta > div {{ font-family: "Playfair Display", serif; font-weight: 700; font-size: 96px; line-height: 1.08; color: #f3ebdc; text-shadow: 0 6px 30px rgba(0,0,0,0.9); }}
    .f-frase {{ font-family: "Playfair Display", serif; font-weight: 700; font-style: italic; font-size: 70px; line-height: 1.15; color: #f3ebdc; }}
    .f-serie {{ font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 28px; letter-spacing: 6px; line-height: 1.5; color: rgba(239,230,210,0.85); }}
  </style>
  <div id="root" data-composition-id="rotulos" data-width="1080" data-height="1920">
{chr(10).join(rh)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10)+'    '.join(rj)}
    window.__timelines["rotulos"] = tl;
  </script>
</template>
"""
    open(f'{E["dir"]}/compositions/rotulos.html', "w").write(rot)

    # ---------- index ----------
    au = [
        f'      <audio id="voz" src="assets/audio/voz.wav" data-start="0" data-duration="{E["voz_dur"]}" data-track-index="5" data-volume="1"></audio>'
    ]
    lanes = {}
    for aid, f, t, d, v, fi, fo in E["audio"]:
        # efectos en carriles 6.. sin solapes dentro de un carril
        lane = 6
        while any(not (t >= e or t + d <= s) for (s, e) in lanes.get(lane, [])):
            lane += 1
        lanes.setdefault(lane, []).append((t, t + d))
        extra = (f' data-fade-in="{fi}"' if fi else "") + (f' data-fade-out="{fo}"' if fo else "")
        au.append(
            f'      <audio id="sfx-{aid}" src="assets/audio/{f}" data-start="{t}" data-duration="{d}" data-track-index="{lane}" data-volume="{v}"{extra}></audio>'
        )
    idx = f"""<!doctype html>
<html lang="es" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>{escape(SERIE)} · Ep. {E["num"]}: {escape(E["titulo"])}</title>
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/three.min.js"></script>
    <script src="assets/lib/noche3d.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #fondo {{ position: absolute; inset: 0; background: #05070c; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{D}" data-width="1080" data-height="1920">
      <div id="fondo"></div>
      <div id="mundo" data-composition-id="mundo" data-composition-src="compositions/mundo.html" data-start="0" data-duration="{D}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="rotulos" data-composition-id="rotulos" data-composition-src="compositions/rotulos.html" data-start="0" data-duration="{D}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 3"></div>
      <div id="subtitulos" data-composition-id="subtitulos" data-composition-src="compositions/subtitulos.html" data-start="0" data-duration="{D}" data-track-index="3" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index: 4"></div>
{chr(10).join(au)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
    open(f'{E["dir"]}/index.html', "w").write(idx)
    print(ep, "grupos de subtítulos:", len(groups))


if __name__ == "__main__":
    for ep in sys.argv[1:]:
        build(ep)
