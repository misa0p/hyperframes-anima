p='compositions/mundo.html'; s=open(p).read()
R=[
('        bolsaJinete = N.bolsa(jinete.handR, 0, -0.14, 0.04, 1);',
 '        bolsaJinete = N.bolsa(jinete.handR, 0, -0.14, 0.04, 1);\n        const bolsaCae = N.bolsa(g, 0, 0, 0, 0.9);\n        bolsaCae.visible = false;\n        window.__bolsaCae = bolsaCae;'),
('''              if (act === "bolsillo") {
                // la bolsa cae al bolsillo
                bolsaJinete.visible = lt < 1.3;
                jinete.seat({ yaw: -0.4, armR: -1.0, armRz: -0.55, foreR: -0.2 });
              }''','''              if (act === "bolsillo") {
                // la bolsa cae al bolsillo izquierdo del abuelo
                const bc = window.__bolsaCae;
                bc.visible = true;
                const k = EASE.in(clamp((lt - 0.5) / 0.55, 0, 1));
                bc.position.set(0.24, lerp(1.75, 0.86, k), z + 0.02);
                bc.rotation.z = k * 0.4;
                jinete.seat({ yaw: -0.4, armR: -1.0, armRz: -0.55, foreR: -0.2 });
              }'''),
('            abuelo.root.visible = !!sh.ab;','            abuelo.root.visible = !!sh.ab;\n            if (window.__bolsaCae) window.__bolsaCae.visible = false;'),
('{ t: 15.2, set: "camino", act: "detalle", ca: 1, ojos: 0.2, a: [0.9, 1.95, 2.9, 0, 2.05, 0, 30], b: [0.8, 2.6, 2.6, 0, 2.75, 0, 28], ease: "inOut", hand: 0.006 }',
 '{ t: 15.2, set: "camino", act: "detalle", ca: 1, ojos: 0.2, a: [1.6, 1.9, 2.4, 0.05, 2.15, -0.05, 30], b: [1.45, 2.5, 2.2, 0.05, 2.7, -0.05, 30], ease: "inOut", hand: 0.006 }'),
('              place(caballo, 0, 0, Math.PI / 2);\n              caballo.pose({ amt: 0 });','              place(caballo, 0, 0, 0.9);\n              caballo.pose({ amt: 0, neck: 0.15 });'),
('a: [3.2, 1.7, 4.6, 0.2, 2.2, 0.4, 36], b: [2.6, 1.85, 3.6, 0.3, 2.2, 0.6, 32]','a: [3.0, 1.8, 4.6, -0.15, 2.15, 0.7, 36], b: [2.4, 1.95, 3.7, -0.2, 2.15, 0.8, 32]'),
('a: [2.0, 2.05, 2.6, 0.35, 2.2, 0.75, 26], b: [0.95, 2.2, 1.55, 0.35, 2.2, 0.75, 12]','a: [1.8, 2.1, 3.0, -0.3, 2.15, 0.85, 26], b: [0.3, 2.18, 1.9, -0.33, 2.15, 0.88, 12]'),
('a: [0.2, 1.2, -1.6, 1.3, 2.75, 0.3, 36], b: [0.3, 1.15, -1.3, 1.3, 2.85, 0.3, 32]','a: [-0.4, 1.3, -2.4, 1.3, 2.6, 0.2, 40], b: [-0.3, 1.25, -2.1, 1.3, 2.7, 0.2, 36]'),
('a: [-1.3, 1.62, -0.9, 0, 1.58, 0, 30], b: [-1.05, 1.62, -0.75, 0, 1.6, 0, 26]','a: [-2.3, 1.72, -1.7, 0.1, 1.55, 0, 30], b: [-2.0, 1.7, -1.5, 0.1, 1.57, 0, 27]'),
('a: [-1.0, 1.75, -1.4, 0.6, 1.7, 0.2, 34], b: [-0.85, 1.75, -1.25, 0.6, 1.72, 0.2, 30]','a: [-0.9, 1.85, -2.6, 0.7, 1.75, 0, 36], b: [-0.75, 1.85, -2.35, 0.7, 1.77, 0, 32]'),
('a: [1.0, 0.95, -0.7, 0.2, 0.9, 0.1, 34], ease: "lin", follow: 1, hand: 0.006','a: [-1.25, 1.15, -0.9, 0.2, 1.05, 0.05, 36], b: [-1.1, 1.1, -0.8, 0.2, 1.0, 0.05, 34], ease: "lin", follow: 1, hand: 0.006'),
('{ t: 77.8, set: "camino", act: "mano", ab: 1, a: [0.9, 1.2, -75.2, 0.2, 0.9, -74, 34], ease: "lin", hand: 0.005 }',
 '{ t: 77.8, set: "camino", act: "mano", ab: 1, a: [1.9, 1.45, -76.2, 0.1, 1.05, -74, 34], b: [1.7, 1.4, -75.9, 0.1, 1.0, -74, 32], ease: "lin", hand: 0.005 }'),
('a: [0.1, 1.45, -75.4, 0.15, 1.25, -74.2, 32], b: [0.1, 1.42, -75.25, 0.15, 1.25, -74.2, 30]','a: [0.9, 1.6, -76.6, 0.1, 1.25, -74.5, 34], b: [0.75, 1.55, -76.3, 0.1, 1.25, -74.5, 30]'),
('a: [0.0, 1.05, 0.75, 0, 0, 0, 34], b: [0.0, 0.85, 0.6, 0, 0.05, 0, 32]','a: [0.05, 1.7, 1.3, 0, 0, -0.05, 32], b: [0.03, 1.3, 0.95, 0, 0.03, -0.03, 30]'),
('const key = new T.DirectionalLight("#9fb4ff", 1.2);\n        key.position.set(-2, 3, -2);','const key = new T.DirectionalLight("#9fb4ff", 0.55);\n        key.position.set(-2, 3, -2);'),
('const warmL = new T.PointLight("#ff9a3c", 1.5, 8, 2);','const warmL = new T.PointLight("#ff9a3c", 0.7, 8, 2);'),
('new T.HemisphereLight("#2b3550", "#050506", 0.35)','new T.HemisphereLight("#2b3550", "#050506", 0.18)'),
('const rim = new T.DirectionalLight("#5b6fa8", 0.35);','const rim = new T.DirectionalLight("#5b6fa8", 0.6);'),
]
for a,b in R:
    assert a in s, a[:70]
    s=s.replace(a,b)
open(p,'w').write(s)
p='../_shared/noche3d.js'; s=open(p).read()
for a,b in [('const e1 = box(P.head, 0.04, 0.015, 0.02, eyeC,','const e1 = box(P.head, 0.04, 0.015, 0.02, "#000000",'),('const e2 = box(P.head, 0.04, 0.015, 0.02, eyeC,','const e2 = box(P.head, 0.04, 0.015, 0.02, "#000000",'),('e1.material = e2.material = mat(eyeC, { emissive: eyeC, ei: v, shadow: false });','e1.material = e2.material = mat("#000000", { emissive: eyeC, ei: v, shadow: false });')]:
    assert a in s, a; s=s.replace(a,b)
open(p,'w').write(s)
print('patched')
