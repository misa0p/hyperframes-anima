import re
p='ep1-la-llamada/compositions/mundo.html'; s=open(p).read()
R=[
('g.add(new T.HemisphereLight("#26324d", "#06060a", 0.22));','g.add(new T.HemisphereLight("#33416a", "#0a0a10", 0.55));'),
('        exposure: 1.0,','        exposure: 1.35,'),
('luzTelMano = new T.PointLight("#bcd0ff", 0, 1.6, 2);','luzTelMano = new T.PointLight("#bcd0ff", 0, 3.2, 2);'),
('luzTelMano.intensity = telMano.visible && tel ? 1.1 : 0;','luzTelMano.intensity = telMano.visible && tel ? 2.2 : 0;'),
('const doorLight = new T.PointLight("#6b80b8", 0.25, 2.5, 2);','const doorLight = new T.PointLight("#6b80b8", 0.6, 3.5, 2);'),
# mano: sin palma ni dedos; pulgar fino
('''        box(manoTel, 0.06, 0.1, 0.03, sk, 0.0, -0.07, -0.012, { rough: 0.8 }); // palma
        for (let i = 0; i < 4; i++) box(manoTel, 0.016, 0.03, 0.02, sk, 0.044, 0.03 - i * 0.022, -0.004, { rough: 0.8 });
        const pulgar = box(manoTel, 0.016, 0.05, 0.02, sk, -0.046, -0.04, 0.0, { rough: 0.8 });
        box(manoTel, 0.07, 0.12, 0.06, "#283447", 0.0, -0.16, -0.02); // manga''','''        const pulgar = box(manoTel, 0.011, 0.034, 0.012, "#a8774f", -0.05, -0.075, 0.0, { rough: 0.8 });'''),
('pulgar.position.set(lerp(-0.046, -0.002, k), lerp(-0.04, -0.055, k), lerp(0, 0.012, k));','pulgar.position.set(lerp(-0.05, -0.004, k), lerp(-0.075, -0.062, k), lerp(0, 0.012, k));\n              pulgar.visible = true;'),
('} else pulgar.position.set(-0.046, -0.04, 0);','} else pulgar.visible = false;'),
]
for a,b in R:
    assert a in s, a[:60]; s=s.replace(a,b)
# planos de cara: cámara de frente, del lado sin móvil
faces={
 '{ t: 18.45, set: "cuarto", act: "oreja", tel: "encurso", a: [-1.05, 1.42, -0.95, -1.5, 1.4, -1.72, 34], b: [-1.15, 1.42, -1.15, -1.5, 1.4, -1.72, 30]':'{ t: 18.45, set: "cuarto", act: "oreja", tel: "encurso", a: [-1.72, 1.5, -0.7, -1.5, 1.45, -1.72, 34], b: [-1.7, 1.5, -0.85, -1.5, 1.45, -1.72, 30]',
 'a: [-0.9, 1.5, -1.9, -1.45, 1.42, -1.72, 32], b: [-0.95, 1.48, -1.85, -1.45, 1.42, -1.72, 30]':'a: [-0.75, 1.55, -1.25, -1.5, 1.47, -1.75, 30], b: [-0.8, 1.54, -1.3, -1.5, 1.47, -1.75, 28]',
 'a: [-1.25, 1.4, -1.05, -1.5, 1.42, -1.72, 30], b: [-1.32, 1.41, -1.22, -1.5, 1.42, -1.72, 22]':'a: [-1.78, 1.52, -0.75, -1.5, 1.46, -1.72, 30], b: [-1.7, 1.5, -1.0, -1.5, 1.46, -1.72, 24]',
 'a: [-1.0, 1.45, -1.25, -1.5, 1.42, -1.72, 30], b: [-1.1, 1.44, -1.38, -1.5, 1.42, -1.72, 24]':'a: [-1.7, 1.48, -0.8, -1.5, 1.46, -1.72, 28], b: [-1.66, 1.48, -1.0, -1.5, 1.46, -1.72, 22]',
 'a: [-1.05, 1.42, -0.95, -1.5, 1.4, -1.72, 30], b: [-1.12, 1.42, -1.08, -1.5, 1.4, -1.72, 26]':'a: [-1.75, 1.5, -0.75, -1.5, 1.46, -1.72, 30], b: [-1.7, 1.5, -0.92, -1.5, 1.46, -1.72, 26]',
 # pantallas: móvil más abajo en el cuadro
 '{ t: 78.55, set: "pantalla", tel: "dos", a: [0, 0.02, 0.3, 0, 0.01, 0, 34], b: [0, 0.03, 0.22, 0, 0.02, 0, 32], ease: "out" }':'{ t: 78.55, set: "pantalla", tel: "dos", a: [0, 0.035, 0.36, 0, 0.035, 0, 34], b: [0, 0.03, 0.31, 0, 0.03, 0, 32], ease: "out" }',
 '{ t: 82.3, set: "pantalla", tel: "contador", a: [0, 0.03, 0.2, 0, 0.01, 0, 30], b: [0, 0.015, 0.16, 0, 0.005, 0, 28], ease: "lin" }':'{ t: 82.3, set: "pantalla", tel: "contador", a: [0, 0.03, 0.34, 0, 0.03, 0, 30], b: [0, 0.025, 0.3, 0, 0.025, 0, 28], ease: "lin" }',
 '{ t: 87.4, set: "pantalla", tel: "contador", a: [0.02, 0.0, 0.34, 0, 0.0, 0, 34], b: [0.02, 0.0, 0.38, 0, 0.0, 0, 34], ease: "lin" }':'{ t: 87.4, set: "pantalla", tel: "contador", a: [0.02, 0.0, 0.55, 0, -0.02, 0, 34], b: [0.02, 0.0, 0.62, 0, -0.02, 0, 34], ease: "lin" }',
 '{ t: 63.1, set: "pantalla", tel: "colgar", tiembla: 1, a: [0, 0.0, 0.28, 0, -0.02, 0, 34]':'{ t: 63.1, set: "pantalla", tel: "colgar", tiembla: 1, a: [0, 0.03, 0.34, 0, 0.03, 0, 34]',
 '{ t: 65.6, set: "pantalla", tel: "casa", tiembla: 1, a: [0, 0.02, 0.3, 0, 0, 0, 34], b: [0, 0.02, 0.27, 0, 0, 0, 32]':'{ t: 65.6, set: "pantalla", tel: "casa", tiembla: 1, a: [0, 0.035, 0.36, 0, 0.035, 0, 34], b: [0, 0.03, 0.32, 0, 0.03, 0, 32]',
 '{ t: 15.4, set: "pantalla", tel: "entrante", a: [0, 0.02, 0.32, 0, 0, 0, 34], b: [0, 0.02, 0.27, 0, 0, 0, 32]':'{ t: 15.4, set: "pantalla", tel: "entrante", a: [0, 0.035, 0.38, 0, 0.035, 0, 34], b: [0, 0.03, 0.33, 0, 0.03, 0, 32]',
 '{ t: 17.8, set: "pantalla", tel: "encurso", a: [0, 0.02, 0.27, 0, 0, 0, 32], b: [0, 0.02, 0.26, 0, 0, 0, 32]':'{ t: 17.8, set: "pantalla", tel: "encurso", a: [0, 0.03, 0.33, 0, 0.03, 0, 32], b: [0, 0.03, 0.32, 0, 0.03, 0, 32]',
}
for a,b in faces.items():
    assert a in s, a[:70]; s=s.replace(a,b)
open(p,'w').write(s)
p='_tools/build.py'; s=open(p).read()
for a,b in [('            (82.35, 5.0, "03:00:12", "llamada en curso"),\n',''),('            (78.6, 3.5, "la otra llamada"),\n','')]:
    assert a in s; s=s.replace(a,b)
open(p,'w').write(s)
print('ok')
