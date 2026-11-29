p='_tools/build.py'; s=open(p).read()
R=[
('.placa-wrap {{ position: absolute; left: 0; top: 1040px; width: 1080px; display: flex; justify-content: center; }}','.placa-wrap {{ position: absolute; left: 120px; top: 1040px; width: 660px; display: flex; justify-content: center; }}'),
('.placa {{ display: inline-block; padding: 22px 46px 20px;','.placa {{ display: inline-block; max-width: 660px; padding: 20px 34px 18px;'),
('.placa-big {{ font-family: "Oswald", sans-serif; font-weight: 700; font-size: 76px;','.placa-big {{ font-family: "Oswald", sans-serif; font-weight: 700; font-size: 58px;'),
('.placa-big.reloj {{ font-family: "JetBrains Mono", monospace; font-size: 96px;','.placa-big.reloj {{ font-family: "JetBrains Mono", monospace; font-size: 84px;'),
('.placa-small {{ margin-top: 10px; font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 30px; color: rgba(239,230,210,0.72); letter-spacing: 6px;','.placa-small {{ margin-top: 10px; font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 28px; color: rgba(239,230,210,0.78); letter-spacing: 4px;'),
('.pill-wrap {{ position: absolute; left: 0; top: 1150px; width: 1080px; text-align: center; }}','.pill-wrap {{ position: absolute; left: 120px; top: 1150px; width: 660px; text-align: center; }}'),
('.titulo, .fin, .pregunta {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 120px; }}',
 '.titulo, .fin, .pregunta {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 192px 0 120px; }}'),
('.t-serie {{ font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 34px; letter-spacing: 9px;','.t-serie {{ font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 32px; letter-spacing: 7px;'),
('.f-serie {{ font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 30px; letter-spacing: 8px;','.f-serie {{ font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 28px; letter-spacing: 6px; line-height: 1.5;'),
('.pregunta > div {{ font-family: "Playfair Display", serif; font-weight: 700; font-size: 104px;','.pregunta > div {{ font-family: "Playfair Display", serif; font-weight: 700; font-size: 96px;'),
('.f-frase {{ font-family: "Playfair Display", serif; font-weight: 700; font-style: italic; font-size: 78px;','.f-frase {{ font-family: "Playfair Display", serif; font-weight: 700; font-style: italic; font-size: 70px;'),
("        js.append(f'tl.to(\"#sub-l{gi}\", {{opacity:0, duration:0.12, ease:\"power2.in\"}}, {round(g[\"end\"]-0.12,3)});')",
 "        js.append(f'tl.to(\"#sub-l{gi}\", {{opacity:0, duration:0.12, ease:\"power2.in\"}}, {round(max(g[\"start\"]+0.17, g[\"end\"]-0.12),3)});')"),
]
for a,b in R:
    assert a in s, a[:60]; s=s.replace(a,b)
open(p,'w').write(s); print('ok')
