/* Dibujos isométricos de cada recinto, a línea fina. No son a escala: son una seña, como un plano de situación.
   iso(x, y, z): x hacia la derecha-abajo, y hacia la izquierda-abajo, z hacia arriba. */
(function () {
  const C30 = Math.cos(Math.PI / 6), S30 = .5;
  const iso = (x, y, z) => [(x - y) * C30, (x + y) * S30 - z];
  let pts = [];
  const P = (x, y, z) => { const p = iso(x, y, z); pts.push(p); return p[0].toFixed(2) + ',' + p[1].toFixed(2); };
  const poly = (L, cl) => `<polygon class="${cl}" points="${L.join(' ')}"/>`;
  const line = (L, cl = 'l') => `<polyline class="${cl}" points="${L.join(' ')}"/>`;

  /* caja: se ven la cara de arriba y las dos de delante */
  function caja(x, y, z, w, d, h, k = ['c0', 'c1', 'c2']){
    const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const der = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
    const izq = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    return poly(der, k[2]) + poly(izq, k[1]) + poly(t, k[0]);
  }
  /* tejados y remates */
  const techoX = (x, y, z, w, d, h) => poly([P(x, y, z), P(x + w, y, z), P(x + w, y + d / 2, z + h), P(x, y + d / 2, z + h)], 'c1')
    + poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d / 2, z + h), P(x, y + d / 2, z + h)], 'c0')
    + poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d / 2, z + h)], 'c2');
  const piramide = (x, y, z, w, d, h) => { const a = P(x + w / 2, y + d / 2, z + h);
    return poly([P(x, y + d, z), P(x + w, y + d, z), a], 'c1') + poly([P(x + w, y, z), P(x + w, y + d, z), a], 'c2'); };
  const circulo = (cx, cy, r, z, n = 64) => { const L = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; L.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a), z)); } return L; };
  const punto = (x, y, z, r = 1, cl = 'pub') => { const p = iso(x, y, z); pts.push(p); return `<circle class="${cl}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}"/>`; };
  /* público: rejilla con huecos, siempre igual (sin azar) */
  const publico = (x0, y0, x1, y1, paso, r = .9) => { let t = ''; let k = 0;
    for (let y = y0; y <= y1; y += paso) for (let x = x0 + (Math.round(y / paso) % 2) * paso / 2; x <= x1; x += paso) { k++; if ((k * 7919) % 11 < 2) continue; t += punto(x, y, 0, r); } return t; };
  const arbol = (x, y, r = 3) => line([P(x, y, 0), P(x, y, 3)], 'l') + poly(circulo(x, y, r, 3 + r * .6, 20), 'copa');
  /* una grada escalonada que sube hacia fuera. eje 'x' (lateral) o 'y' (fondo); lado -1 hacia atrás, +1 hacia delante.
     */
  const grada = (eje, desde, a0, a1, n, paso, h0, dh, lado, r = .8, sep = 3) => { let t = '';
    const k3 = ['c0', 'c1', 'c2'];
    const orden = [...Array(n).keys()]; if (lado < 0) orden.reverse();
    for (const k of orden) { const o = lado < 0 ? desde - (k + 1) * paso : desde + k * paso, h = h0 + dh * (k + 1);
      t += eje === 'x' ? caja(o, a0, 0, paso, a1 - a0, h, k3) : caja(a0, o, 0, a1 - a0, paso, h, k3);
      for (let u = a0 + sep / 2; u < a1; u += sep) t += eje === 'x' ? punto(o + paso / 2, u, h, r) : punto(u, o + paso / 2, h, r); }
    return t; };
  /* estadio cerrado: tres lados, cada uno con grada baja delante y alta detrás. q: medidas */
  const cierre = (q, cual) => { let t = ''; const { x0, x1, y0, y1, n1, n2, p, d1, h2, gap } = q;
    const lado = (eje, desde, a0, a1, s) => grada(eje, desde, a0, a1, n1, p, 0, d1, s, q.r, q.sep)
      + grada(eje, desde + s * (n1 * p + gap), a0, a1, n2, p, h2, d1, s, q.r, q.sep);
    if (cual === 'atras') t += lado('x', x0, y0, y1, -1);
    else t += lado('x', x1, y0, y1, 1) + lado('y', y1, x0, x1, 1);
    return t; };
  /* óvalo en planta (rectángulo de esquinas redondas) a una altura z */
  function ovalo(cx, cy, z, rx, ry, n = 64, desde = 0, hasta = 2 * Math.PI){
    const L = [];
    for (let i = 0; i <= n; i++) { const a = desde + (hasta - desde) * i / n, c = Math.cos(a), s = Math.sin(a);
      const k = 3.2, ex = Math.sign(c) * Math.pow(Math.abs(c), 2 / k), ey = Math.sign(s) * Math.pow(Math.abs(s), 2 / k); // superelipse
      L.push(P(cx + rx * ex, cy + ry * ey, z)); }
    return L;
  }
  const marco = cuerpo => { // encuadre automático a lo dibujado
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), m = 3;
    const x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m, w = Math.max(...xs) - x0 + m, h = Math.max(...ys) - y0 + m;
    pts = [];
    return `<svg class="iso" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" aria-hidden="true">${cuerpo}</svg>`;
  };

  /* Shakira en Iberdrola Music: planta real del montaje (plano de M2F). Seis bloques de grada en herradura frente al escenario,
     tres bajos por dentro y tres altos por fuera, los laterales girados. U, V en píxeles del plano (V hacia el escenario). */
  function shakira(det){
    let s = ''; const k = .5, th = 22 * Math.PI / 180, ct = Math.cos(th), st = Math.sin(th);
    const X = (U, V) => (V * ct + U * st) * k, Y = (U, V) => (V * st - U * ct) * k;
    const Q = (U, V, z) => P(X(U, V), Y(U, V), z);
    const dot = (U, V, z, r) => punto(X(U, V), Y(U, V), z, r);
    // prisma de planta cualquiera: tapa y caras que miran al espectador (normal con V > 0)
    const prisma = (c, z0, z1, tapa = 'c0') => { let t = ''; const n = c.length, cu = c.reduce((a, q) => a + q[0], 0) / n, cv = c.reduce((a, q) => a + q[1], 0) / n;
      for (let i = 0; i < n; i++) { const a = c[i], b = c[(i + 1) % n]; let nu = b[1] - a[1], nv = -(b[0] - a[0]);
        if (nu * ((a[0] + b[0]) / 2 - cu) + nv * ((a[1] + b[1]) / 2 - cv) < 0) { nu = -nu; nv = -nv; }
        const nx = nv * ct + nu * st, ny = nv * st - nu * ct;
        if (nx + ny > 1e-6) t += poly([Q(a[0], a[1], z0), Q(b[0], b[1], z0), Q(b[0], b[1], z1), Q(a[0], a[1], z1)], nx > ny ? 'c2' : 'c1'); }
      return t + poly(c.map(q => Q(q[0], q[1], z1)), tapa); };
    const F = [400, 330];
    // bloque escalonado: centro, ángulo, largo, fondo, escalones, altura inicial y final; sube alejándose del escenario
    const bloque = (cu, cv, ang, L, D, n, h0, h1) => { let t = ''; const a = ang * Math.PI / 180, eu = Math.cos(a), ev = Math.sin(a);
      let nu = -ev, nv = eu; if (nu * (cu - F[0]) + nv * (cv - F[1]) < 0) { nu = -nu; nv = -nv; }
      for (let i = n - 1; i >= 0; i--) { const d0 = -D / 2 + i * D / n, d1 = d0 + D / n, h = h0 + (h1 - h0) * (i + 1) / n;
        const c = [[-L / 2, d0], [L / 2, d0], [L / 2, d1], [-L / 2, d1]].map(([l, d]) => [cu + eu * l + nu * d, cv + ev * l + nv * d]);
        t += prisma(c, 0, h);
        const paso = det ? 7 : 12; for (let l = -L / 2 + paso / 2; l < L / 2; l += paso) { const d = (d0 + d1) / 2; t += dot(cu + eu * l + nu * d, cv + ev * l + nv * d, h, det ? .8 : 1); } }
      return t; };
    s += poly([[185, 80], [615, 80], [615, 405], [185, 405]].map(q => Q(q[0], q[1], 0)), 'suelo');
    // gradas: todas quedan detrás de la pista, se dibujan primero
    const B = [];
    B.push(bloque(398, 114, 2.7, 148, 45, 6, 8, 20));   // altas
    B.push(bloque(245, 158, -33, 141, 45, 6, 8, 20));
    B.push(bloque(545, 170, 45, 112, 45, 6, 8, 20));
    B.push(bloque(398, 178, 1.5, 122, 52, 4, 1.5, 7)); // bajas
    B.push(bloque(282, 207, -38, 112, 42, 4, 1.5, 7));
    B.push(bloque(516, 222, 42, 116, 46, 4, 1.5, 7));
    s += B.join('');
    // pista con público y la torre de control
    const Z = [[335, 232], [465, 232], [540, 290], [500, 345], [300, 345], [262, 290]];
    const dentro = (u, v) => { let c = false; for (let i = 0, j = Z.length - 1; i < Z.length; j = i++) { const [ui, vi] = Z[i], [uj, vj] = Z[j];
      if ((vi > v) !== (vj > v) && u < (uj - ui) * (v - vi) / (vj - vi) + ui) c = !c; } return c; };
    const pp = det ? 7 : 12; let kk = 0;
    for (let v = 236; v < 345; v += pp) for (let u = 262 + ((v / pp | 0) % 2) * pp / 2; u < 540; u += pp) { kk++; if (!dentro(u, v) || (kk * 7919) % 11 < 2) continue; s += dot(u, v, 0, det ? .85 : 1.05); }
    s += prisma([[390, 272], [410, 272], [410, 288], [390, 288]], 0, 8) + prisma([[386, 268], [414, 268], [414, 292], [386, 292]], 14, 15);
    // escenario mirando a las gradas
    s += prisma([[310, 350], [490, 350], [490, 392], [310, 392]], 0, 8);
    s += prisma([[318, 352], [482, 352], [482, 356], [318, 356]], 8, 30, 'p');
    for (const [u, v] of [[306, 348], [490, 348], [306, 392], [490, 392]]) s += prisma([[u, v], [u + 4, v], [u + 4, v + 4], [u, v + 4]], 0, 36);
    s += prisma([[300, 342], [500, 342], [500, 400], [300, 400]], 36, 38, 'l');
    for (const u of [272, 510]) s += prisma([[u, 352], [u + 18, 352], [u + 18, 355], [u, 355]], 10, 28, 'p');
    return marco(s);
  }

  /* Parque Juan Carlos I: la ría que rodea el parque, el lago con los farolillos flotando, los olivos y la orilla con el público */
  function parque(det){
    let s = '';
    const R = 62, ria = 5, LX = 4, LY = -2, lr = a => 30 * (1 + .16 * Math.sin(2 * a + .6) + .07 * Math.cos(3 * a));
    const enLago = (x, y, m = 0) => { const u = (x - LX) / 1.2, v = (y - LY) / .85; return Math.hypot(u, v) < lr(Math.atan2(v, u)) - m; };
    s += poly(circulo(0, 0, R + ria + 6, 0, 72), 'suelo');
    s += poly(circulo(0, 0, R + ria, 0, 72), 'hueco') + poly(circulo(0, 0, R, 0, 72), 'cesped');
    s += line(circulo(0, 0, R + ria, 0, 72)) + line(circulo(0, 0, R, 0, 72));
    // caminos: anillo interior
    s += line(circulo(0, 0, R - 12, 0, 72), 'f');
    // lago
    const lago = []; for (let i = 0; i <= 56; i++) { const a = i / 56 * 2 * Math.PI, r = lr(a); lago.push(P(LX + r * Math.cos(a) * 1.2, LY + r * Math.sin(a) * .85, 0)); }
    s += poly(lago, 'hueco') + line(lago);
    // farolillos sobre el agua
    let k = 0; const paso = det ? 3 : 4.2;
    for (let y = -30; y <= 26; y += paso) for (let x = -34; x <= 42; x += paso) { k++; if ((k * 7919) % 7 < 2) continue;
      const xx = x + ((k * 13) % 5) * .35; if (enLago(xx, y, 3)) s += punto(xx, y, .6, det ? 1 : 1.2, 'farol'); }
    // pantalán de salida y público en la orilla sur
    s += caja(6, 22, 0, 12, 5, 1);
    s += publico(-26, 30, 34, 44, det ? 2.6 : 3.6, det ? .8 : 1);
    // olivar: filas regulares fuera del lago y del público
    const T = []; const po = det ? 7 : 9;
    for (let y = -R; y <= R; y += po) for (let x = -R; x <= R; x += po) {
      if (Math.hypot(x, y) > R - 5 || enLago(x, y, -4) || (y > 26 && y < 48 && x > -30 && x < 38)) continue; T.push([x, y]); }
    T.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1])).forEach(([x, y]) => { s += arbol(x, y, det ? 2.3 : 3); });
    // pasarela sobre la ría
    s += caja(-3, R - .5, 0, 6, ria + 1, 1);
    return marco(s);
  }
  const DIB = {
    juancarlos(){ return parque(false); },
    /* Bernabéu: el óvalo con la piel de lamas y la cubierta */
    bernabeu(){
      let s = '';
      const rx = 34, ry = 26, H = 16;
      s += poly(ovalo(0, 0, 0, rx, ry), 'c1');
      // lamas: solo la mitad que mira al espectador
      const front = ovalo(0, 0, 0, rx, ry, 40, -Math.PI / 4, 3 * Math.PI / 4), top = ovalo(0, 0, H, rx, ry, 40, -Math.PI / 4, 3 * Math.PI / 4);
      s += poly([...front, ...top.slice().reverse()], 'c2');
      for (let i = 0; i < front.length; i += 2) s += line([front[i], top[i]], 'f');
      s += poly(ovalo(0, 0, H, rx, ry), 'c0');
      s += poly(ovalo(0, 0, H, rx * .62, ry * .55), 'hueco');
      s += line(ovalo(0, 0, H * .55, rx * .62, ry * .55, 40, -Math.PI / 4, 3 * Math.PI / 4), 'f');
      return marco(s);
    },
    /* Iberdrola Music: escenario con cubierta, pantallas y público */
    iberdrola(g){
      let s = '';
      const Q = { x0: -2, x1: 50, y0: 28, y1: 62, n1: 2, n2: 3, p: 3, d1: 2.6, h2: 6, gap: 2, r: .8, sep: 3.2 };
      if (g) s += cierre(Q, 'atras');
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const p = iso(4 + i * 5, 34 + j * 5, 0); pts.push(p); s += `<circle class="pub" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.1"/>`; }
      s += caja(0, 0, 0, 48, 22, 5);
      s += caja(1, 0, 5, 46, 2, 25, ['c0', 'p', 'c2']);
      s += caja(-13, 12, 6, 10, 1.5, 14, ['c0', 'p', 'c2']) + caja(51, 12, 6, 10, 1.5, 14, ['c0', 'p', 'c2']);
      s += caja(-2, 19, 0, 1.6, 1.6, 30) + caja(48.4, 19, 0, 1.6, 1.6, 30) + caja(-2, 0, 0, 1.6, 1.6, 30) + caja(48.4, 0, 0, 1.6, 1.6, 30);
      s += caja(-3, -1, 30, 54, 23, 2.5, ['l', 'c1', 'c2']);
      if (g) s += cierre(Q, 'delante');
      return marco(s);
    },
    shakira(){ return shakira(false); },
    /* IFEMA: un pabellón, nave de bóveda rebajada con el acceso acristalado */
    ifema(){
      let s = '';
      const W = 64, D = 90, H = 16, F = 9, n = 16;
      const z = x => H + F * (1 - Math.pow((2 * x / W) - 1, 2));
      s += poly([P(W, 0, 0), P(W, D, 0), P(W, D, H), P(W, 0, H)], 'c2');
      for (let k = 1; k < 8; k++) s += line([P(W, k * D / 8, 0), P(W, k * D / 8, H)], 'f');
      for (let i = 0; i < n; i++) { const x0 = i * W / n, x1 = (i + 1) * W / n;
        s += poly([P(x0, 0, z(x0)), P(x1, 0, z(x1)), P(x1, D, z(x1)), P(x0, D, z(x0))], 'c0'); }
      for (const y of [D / 3, 2 * D / 3]) { const L = []; for (let i = 0; i <= n; i++) L.push(P(i * W / n, y, z(i * W / n))); s += line(L, 'f'); }
      const fr = [P(0, D, 0), P(W, D, 0)]; for (let i = n; i >= 0; i--) fr.push(P(i * W / n, D, z(i * W / n)));
      s += poly(fr, 'c1');
      s += poly([P(20, D, 0), P(44, D, 0), P(44, D, 11), P(20, D, 11)], 'p');
      for (let x = 23; x < 44; x += 3) s += line([P(x, D, 0), P(x, D, 11)], 'g');
      s += caja(16, D, 11, 32, 10, 1.6);
      for (const x of [17, 46]) s += caja(x, D + 8, 0, 1, 1, 11);
      return marco(s);
    },
    /* MADRING: trazado real del circuito (relación "MadRing" de OpenStreetMap, © colaboradores de OpenStreetMap, ODbL),
       simplificado; 1 unidad = 20 m, girado para que el eje largo vaya en diagonal. Pista ensanchada para que se lea; damero en la recta más larga. */
    madring(extra){
      let s = '';
      const C = [[18.8,20.9],[12.7,20.3],[7.1,18.3],[4.0,16.0],[1.2,12.6],[-0.9,12.2],[-1.7,10.5],[-5.5,9.9],[-9.6,10.8],[-15.7,9.5],[-17.2,9.6],[-18.2,7.0],[-18.9,6.4],[-20.2,6.0],[-23.9,6.1],[-30.4,3.0],[-31.5,1.8],[-32.2,-2.0],[-33.3,-3.4],[-41.4,-4.5],[-43.3,-6.1],[-44.2,-8.4],[-44.1,-10.2],[-43.3,-12.1],[-41.3,-14.1],[-38.6,-14.9],[-36.9,-14.7],[-34.2,-13.4],[-32.3,-11.4],[-26.5,-0.3],[-24.3,2.7],[-15.7,-0.8],[-8.4,2.1],[-6.5,2.3],[-3.4,1.3],[-1.5,-0.6],[1.2,-5.7],[1.4,-9.5],[12.2,-10.6],[13.6,-11.8],[16.6,-17.7],[18.3,-19.3],[21.6,-19.5],[35.1,-15.5],[35.1,-18.2],[36.2,-21.6],[37.5,-23.5],[51.3,-19.8],[51.9,-18.6],[43.5,10.6],[45.6,12.4],[44.1,15.8],[40.8,18.6]], RECTA = 48;
      const N = C.length, Q = C;
      const M = Q.length, w = 1.3, ed = [[], []];
      for (let i = 0; i < M; i++) { const a = Q[(i - 1 + M) % M], b = Q[(i + 1) % M], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        ed[0].push([Q[i][0] + nx * w, Q[i][1] + ny * w]); ed[1].push([Q[i][0] - nx * w, Q[i][1] - ny * w]); }
      // sombra del terreno: la planta del circuito, muy suave
      s += poly(Q.map(q => P(q[0], q[1], 0)), 'suelo');
      for (let i = 0; i < M; i++) { const j = (i + 1) % M;
        s += poly([P(ed[0][i][0], ed[0][i][1], 0), P(ed[0][j][0], ed[0][j][1], 0), P(ed[1][j][0], ed[1][j][1], 0), P(ed[1][i][0], ed[1][i][1], 0)], 'asf'); }
      s += line([...ed[0], ed[0][0]].map(q => P(q[0], q[1], 0))) + line([...ed[1], ed[1][0]].map(q => P(q[0], q[1], 0)));
      // recta de meta: damero y tribuna por fuera
      const A = C[RECTA], B = C[(RECTA + 1) % N], cx = C.reduce((s, q) => s + q[0], 0) / N, cy = C.reduce((s, q) => s + q[1], 0) / N;
      const ux = (B[0] - A[0]), uy = (B[1] - A[1]), ul = Math.hypot(ux, uy), tx = ux / ul, ty = uy / ul;
      let nx = -ty, ny = tx; const mxp = (A[0] + B[0]) / 2, myp = (A[1] + B[1]) / 2; if ((mxp - cx) * nx + (myp - cy) * ny < 0) { nx = -nx; ny = -ny; }
      const F = (t, o) => P(mxp + tx * t + nx * o, myp + ty * t + ny * o, .05);
      for (let k = 0; k < 4; k++) for (let r = 0; r < 2; r++) { const o0 = -w + k * w / 2, o1 = o0 + w / 2, t0 = -.65 + r * .65, t1 = t0 + .65;
        s += poly([F(t0, o0), F(t1, o0), F(t1, o1), F(t0, o1)], (k + r) % 2 ? 'c0' : 'p'); }
      if (extra) s += extra({ C, N, w, mxp, myp, tx, ty, nx, ny, cx, cy, F });
      return marco(s);
    },
    /* Cibeles: la glorieta, la fuente y el paseo */
    cibeles(){
      let s = '';
      const circ = (r, z) => { const L = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * 2 * Math.PI; L.push(P(r * Math.cos(a), r * Math.sin(a), z)); } return L; };
      s += line([P(-62, 0, 0), P(62, 0, 0)], 'f') + line([P(0, -46, 0), P(0, 46, 0)], 'f');
      s += poly(circ(30, 0), 'c0');
      s += poly(circ(16, 0), 'c1') + poly(circ(16, 2), 'c0');
      s += caja(-5, -4, 2, 10, 8, 4) + caja(-3, -2.5, 6, 6, 5, 5);
      s += line([P(-2, 0, 11), P(1, 0, 15), P(3, 0, 13)], 'l');
      return marco(s);
    },
    /* UAM: el campo de rugby, con un escenario grande en un fondo y los palos en H en el otro */
    uam(){
      let s = '';
      const W = 70, L = 110;
      s += poly([P(0, 0, 0), P(W, 0, 0), P(W, L, 0), P(0, L, 0)], 'c1');
      for (const y of [10, 32, 55, 78, 100]) s += line([P(0, y, 0), P(W, y, 0)], y === 10 || y === 100 ? 'l' : 'f');
      // público delante del escenario
      for (let i = 0; i < 13; i++) for (let j = 0; j < 7; j++) { const p = iso(5 + i * 5, 26 + j * 4.2, 0); pts.push(p); s += `<circle class="pub" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1"/>`; }
      // escenario en el fondo corto
      s += caja(8, 4, 0, 54, 16, 6);
      s += caja(10, 4, 6, 50, 2, 26, ['c0', 'p', 'c2']);
      for (const x of [6.5, 62]) for (const y of [3, 19]) s += caja(x, y, 0, 1.6, 1.6, 36);
      s += caja(5, 2, 36, 60, 20, 3, ['l', 'c1', 'c2']);
      s += caja(-6, 12, 8, 10, 1.6, 16, ['c0', 'p', 'c2']) + caja(66, 12, 8, 10, 1.6, 16, ['c0', 'p', 'c2']);
      // palos en H en el otro fondo
      s += caja(30, L - 10, 0, 1.4, 1.4, 30) + caja(31.4, L - 10, 7, 9.2, 1.4, 1.4) + caja(40.6, L - 10, 0, 1.4, 1.4, 30);
      return marco(s);
    },
    /* Universidad Nebrija, campus de Comunicación y Artes: el antiguo monasterio de las Salesas,
       alas de dos plantas alrededor del claustro, la iglesia y su torre */
    nebrija(det){
      let s = '';
      const techoX = (x, y, z, w, d, h) => poly([P(x, y, z), P(x + w, y, z), P(x + w, y + d / 2, z + h), P(x, y + d / 2, z + h)], 'c1')
        + poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d / 2, z + h), P(x, y + d / 2, z + h)], 'c0')
        + poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d / 2, z + h)], 'c2');
      const techoY = (x, y, z, w, d, h) => poly([P(x, y, z), P(x, y + d, z), P(x + w / 2, y + d, z + h), P(x + w / 2, y, z + h)], 'c1')
        + poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w / 2, y + d, z + h), P(x + w / 2, y, z + h)], 'c0')
        + poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w / 2, y + d, z + h)], 'c1');
      const ventanas = (x0, x1, y, z0, n) => { let t = ''; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n;
        for (const z of [z0, z0 + 6]) t += poly([P(x - .9, y, z), P(x + .9, y, z), P(x + .9, y, z + 3.2), P(x - .9, y, z + 3.2)], 'p'); } return t; };
      const ventanasY = (y0, y1, x, z0, n) => { let t = ''; for (let i = 0; i < n; i++) { const y = y0 + (i + .5) * (y1 - y0) / n;
        for (const z of [z0, z0 + 6]) t += poly([P(x, y - .9, z), P(x, y + .9, z), P(x, y + .9, z + 3.2), P(x, y - .9, z + 3.2)], 'p'); } return t; };
      const H = 12;
      // ala del fondo
      s += caja(0, 0, 0, 60, 10, H) + techoX(0, 0, H, 60, 10, 5);
      // ala izquierda y claustro
      s += caja(0, 10, 0, 10, 30, H) + techoY(0, 10, H, 10, 30, 5);
      s += poly([P(10, 10, 0), P(50, 10, 0), P(50, 40, 0), P(10, 40, 0)], 'cesped');
      for (const x of [20, 30, 40]) s += line([P(x, 10, 0), P(x, 40, 0)], 'f');
      if (det) { s += poly(circulo(30, 25, 3, .1, 24), 'hueco') + caja(29.4, 24.4, 0, 1.2, 1.2, 2.5); for (const [x, y] of [[16, 16], [44, 16], [16, 34], [44, 34], [23, 25], [37, 25]]) s += arbol(x, y, 2.6); }
      s += ventanasY(10, 40, 10, 2.5, 6) + ventanas(10, 50, 10, 2.5, 8);
      // ala derecha y ala delantera
      s += caja(50, 10, 0, 10, 30, H) + techoY(50, 10, H, 10, 30, 5) + ventanasY(10, 40, 60, 2.5, 6);
      s += caja(0, 40, 0, 60, 10, H) + techoX(0, 40, H, 60, 10, 5) + ventanas(2, 58, 50, 2.5, 10);
      // iglesia, con su torre en la fachada
      s += caja(62, 6, 0, 16, 36, 18) + techoY(62, 6, 18, 16, 36, 7) + ventanasY(10, 38, 78, 6, 4);
      s += caja(64, 42, 0, 12, 12, 28);
      s += poly([P(64, 54, 28), P(76, 54, 28), P(70, 48, 36)], 'c1') + poly([P(76, 42, 28), P(76, 54, 28), P(70, 48, 36)], 'c2');
      s += poly([P(68.5, 54, 20), P(71.5, 54, 20), P(71.5, 54, 25), P(68.5, 54, 25)], 'p') + poly([P(76, 46.5, 20), P(76, 49.5, 20), P(76, 49.5, 25), P(76, 46.5, 25)], 'p');
      s += poly([P(66.5, 54, 0), P(73.5, 54, 0), P(73.5, 54, 8), P(70, 54, 10), P(66.5, 54, 8)], 'p');
      return marco(s);
    },
    /* Hipódromo de la Zarzuela: la pista de carreras con sus vallas, el césped y la tribuna de Torroja con las marquesinas */
    hipodromo(){
      let s = '';
      const L = 62, R = 30, T = 8;
      const estadio = r => { const Q = [];
        for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + Math.PI * i / 24; Q.push(P(L + r * Math.cos(a), r * Math.sin(a), 0)); }
        for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + Math.PI * i / 24; Q.push(P(-L + r * Math.cos(a), r * Math.sin(a), 0)); }
        return Q; };
      s += poly(estadio(R + T + 4), 'suelo');
      s += poly(estadio(R + T), 'arena') + poly(estadio(R), 'cesped');
      s += line([...estadio(R + T), estadio(R + T)[0]], 'l') + line([...estadio(R), estadio(R)[0]], 'l');
      s += line([...estadio(R + T / 2), estadio(R + T / 2)[0]], 'f');
      // poste de llegada
      s += caja(10, R + T + .5, 0, .8, .8, 7);
      // tribuna al otro lado de la recta, mirando a la pista
      const gy = -(R + T) - 26, gx = -34;
      s += caja(gx, gy, 0, 68, 4, 14);
      s += caja(gx, gy + 4, 0, 68, 18, 3) + caja(gx, gy + 4, 3, 68, 12, 3) + caja(gx, gy + 4, 6, 68, 6, 3);
      for (let k = 0; k < 7; k++) { const x0 = gx + k * 68 / 7, w = 68 / 7, xm = x0 + w / 2;
        const atras = []; for (let i = 0; i <= 10; i++) { const x = x0 + i * w / 10, u = (x - xm) / (w / 2); atras.push(P(x, gy + 2, 19 - 2 * (1 - u * u))); }
        const vuelo = []; for (let i = 10; i >= 0; i--) { const x = x0 + i * w / 10, u = (x - xm) / (w / 2); vuelo.push(P(x, gy + 32, 15 + 3 * (1 - u * u))); }
        s += poly([...atras, ...vuelo], 'c0');
        s += line([P(xm, gy + 2, 17), P(xm, gy + 32, 18)], 'f');
      }
      return marco(s);
    }
  };
  /* versiones grandes, con más detalle, para el centro del plano */
  const GRANDE = {
    juancarlos(){ return parque(true); },
    /* Bernabéu reformado (2024): piel continua de lamas de acero que envuelve las torres, cubierta que sube hacia el centro,
       techo retráctil de lamas a medio abrir y el videomarcador de 360° colgado sobre el campo */
    bernabeu(){
      let s = '';
      const rx = 44, ry = 33, H = 24, n = 160, f0 = -Math.PI / 4, f1 = 3 * Math.PI / 4;
      s += poly(ovalo(0, 0, 0, rx + 11, ry + 11, n), 'suelo');
      s += poly(ovalo(0, 0, 0, rx, ry, n), 'c1');
      // piel: la mitad que se ve, lamas verticales muy juntas y tres bandas onduladas
      const pie = ovalo(0, 0, 0, rx, ry, n, f0, f1), alto = ovalo(0, 0, H, rx, ry, n, f0, f1);
      s += poly([...pie, ...alto.slice().reverse()], 'c2');
      for (let i = 0; i < pie.length; i++) s += line([pie[i], alto[i]], 'f');
      for (let k = 1; k <= 3; k++) { const L = []; const m = n / 2;
        for (let i = 0; i <= m; i++) { const a = f0 + (f1 - f0) * i / m, c = Math.cos(a), sn = Math.sin(a), q = 2 / 3.2;
          L.push(P(rx * Math.sign(c) * Math.pow(Math.abs(c), q), ry * Math.sign(sn) * Math.pow(Math.abs(sn), q), H * k / 4 + 1.6 * Math.sin(a * 5 + k * 1.3))); }
        s += line(L, 'l'); }
      // cubierta: anillo que sube del borde hacia dentro
      const ext = ovalo(0, 0, H, rx, ry, n), int = ovalo(0, 0, H + 5, rx * .7, ry * .66, n);
      s += poly(ext, 'c0');
      for (let i = 0; i < n; i += 4) s += line([ext[i], int[i]], 'f');
      s += line(int, 'l');
      // hueco sobre el campo
      const cw = rx * .5, ch = ry * .46, zc = H + 5;
      s += poly(ovalo(0, 0, zc, cw, ch, n), 'cesped');
      s += poly([P(-cw * .62, -ch * .58, zc), P(cw * .62, -ch * .58, zc), P(cw * .62, ch * .58, zc), P(-cw * .62, ch * .58, zc)], 'f');
      s += line([P(0, -ch * .58, zc), P(0, ch * .58, zc)], 'f') + line(circulo(0, 0, 3.4, zc, 32), 'f');
      // videomarcador de 360°: la banda que cuelga dentro del hueco
      const v0 = ovalo(0, 0, zc - .2, cw * .86, ch * .84, 80, f0, f1), v1 = ovalo(0, 0, zc - 3, cw * .86, ch * .84, 80, f0, f1);
      s += poly([...v0, ...v1.slice().reverse()], 'p');
      // techo retráctil: lamas que cierran la mitad del fondo
      for (let k = 0; k < 7; k++) { const y = -ch + k * ch * .17, half = Math.sqrt(Math.max(0, 1 - (y / ch) ** 2)) * cw * 1.02;
        s += poly([P(-half, y, zc + .6), P(half, y, zc + .6), P(half, y + ch * .15, zc + .6), P(-half, y + ch * .15, zc + .6)], 'c0'); }
      // accesos: marquesinas en la plaza
      for (const a of [Math.PI * .1, Math.PI * .4]) { const x = (rx + 4) * Math.cos(a), y = (ry + 4) * Math.sin(a); s += caja(x - 3, y - 3, 0, 6, 6, 3); }
      return marco(s);
    },
    /* Cibeles: la glorieta con la fuente, el Palacio de Cibeles detrás y los ejes de Alcalá y Recoletos */
    cibeles(){
      let s = '';
      s += poly([P(-66, -66, 0), P(66, -66, 0), P(66, 66, 0), P(-66, 66, 0)], 'suelo');
      s += poly([P(-66, -10, 0), P(66, -10, 0), P(66, 10, 0), P(-66, 10, 0)], 'asf') + poly([P(-10, -66, 0), P(10, -66, 0), P(10, 66, 0), P(-10, 66, 0)], 'asf');
      s += poly(circulo(0, 0, 36, 0), 'asf');
      for (const d of [-4, 4]) s += line([P(-66, d, 0), P(-38, d, 0)], 'eje') + line([P(38, d, 0), P(66, d, 0)], 'eje') + line([P(d, -66, 0), P(d, -38, 0)], 'eje') + line([P(d, 38, 0), P(d, 66, 0)], 'eje');
      // Palacio de Cibeles en la esquina del fondo, mirando a la plaza
      const px = -64, py = -64;
      s += caja(px, py, 0, 50, 40, 26);
      for (let i = 0; i < 9; i++) { const x = px + 3 + i * 5.4; for (const z of [5, 12, 19]) s += poly([P(x, py + 40, z), P(x + 2.4, py + 40, z), P(x + 2.4, py + 40, z + 4), P(x + 1.2, py + 40, z + 5), P(x, py + 40, z + 4)], 'p'); }
      for (let i = 0; i < 7; i++) { const y = py + 3 + i * 5.4; for (const z of [5, 12, 19]) s += poly([P(px + 50, y, z), P(px + 50, y + 2.4, z), P(px + 50, y + 2.4, z + 4), P(px + 50, y + 1.2, z + 5), P(px + 50, y, z + 4)], 'p'); }
      for (const [x, y] of [[px, py + 32], [px + 42, py + 32], [px + 42, py]]) s += caja(x, y, 26, 8, 8, 10) + piramide(x, y, 36, 8, 8, 8);
      s += caja(px + 19, py + 28, 0, 12, 12, 52) + piramide(px + 19, py + 28, 52, 12, 12, 12);
      s += poly([P(px + 22, py + 40, 0), P(px + 28, py + 40, 0), P(px + 28, py + 40, 10), P(px + 25, py + 40, 13), P(px + 22, py + 40, 10)], 'p');
      // glorieta y fuente
      s += poly(circulo(0, 0, 26, 0), 'cesped') + poly(circulo(0, 0, 16, 0), 'c1') + poly(circulo(0, 0, 16, 2.2), 'c0') + poly(circulo(0, 0, 13.5, 2.1), 'hueco');
      s += caja(-6, -4, 2, 12, 8, 3) + caja(-4.5, -3, 5, 9, 6, 4);
      s += caja(2, -3.5, 9, 2.5, 2.5, 3) + caja(2, 1, 9, 2.5, 2.5, 3) + caja(-3, -2.5, 9, 4, 5, 3) + caja(-2.2, -.8, 12, 1.6, 1.6, 7);
      for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * Math.PI; s += caja(19 * Math.cos(a) - .8, 19 * Math.sin(a) - .8, 0, 1.6, 1.6, 6); }
      return marco(s);
    },
    /* Iberdrola Music: el escenario principal con su estructura, pantallas y torres de sonido, la torre de control y el público */
    iberdrola(g){
      let s = '';
      s += g ? poly([P(-40, -14, 0), P(140, -14, 0), P(140, 140, 0), P(-40, 140, 0)], 'suelo') : poly([P(-30, -14, 0), P(126, -14, 0), P(126, 110, 0), P(-30, 110, 0)], 'suelo');
      if (!g) { s += line([P(-30, 110, 0), P(126, 110, 0), P(126, -14, 0)], 'f');
      for (let x = -26; x < 126; x += 6) s += caja(x, 108.5, 0, .4, .4, 3); }
      // barras a un lado; con gradas, la grada ocupa ese lado
      const Q = { x0: 2, x1: 98, y0: 32, y1: 104, n1: 3, n2: 5, p: 4, d1: 2.6, h2: 9, gap: 3, r: .85, sep: 3 };
      if (g) s += cierre(Q, 'atras');
      else for (let k = 0; k < 3; k++) s += caja(-26, 30 + k * 22, 0, 10, 14, 6) + techoX(-27, 29 + k * 22, 6, 12, 16, 3);
      // escenario
      s += caja(10, 0, 0, 80, 24, 8);
      s += caja(14, 0, 8, 72, 2, 36, ['c0', 'p', 'c2']);
      for (let x = 18; x < 86; x += 8) s += line([P(x, 2, 10), P(x, 2, 42)], 'g');
      for (const [x, y] of [[8, -2], [90, -2], [8, 24], [90, 24]]) s += caja(x, y, 0, 2.4, 2.4, 52);
      s += caja(6, -4, 52, 88, 32, 3, ['l', 'c1', 'c2']);
      for (let x = 10; x <= 90; x += 8) s += line([P(x, -4, 55), P(x, 28, 55)], 'f');
      for (let y = 0; y <= 28; y += 8) s += line([P(6, y, 55), P(94, y, 55)], 'f');
      for (const x of [16, 81]) s += caja(x, 22, 26, 3, 3, 18, ['c0', 'p', 'p']);
      s += caja(-12, 12, 12, 16, 1.6, 26, ['c0', 'p', 'c2']) + caja(96, 12, 12, 16, 1.6, 26, ['c0', 'p', 'c2']);
      s += caja(-12, 12, 0, 1.4, 1.4, 12) + caja(110.6, 12, 0, 1.4, 1.4, 12);
      s += line([P(4, 30, 1.2), P(96, 30, 1.2)], 'l');
      // público y torre de control
      s += publico(6, 36, 96, 100, 3.2, 1);
      s += caja(44, 66, 0, 12, 10, 7) + caja(43, 65, 13, 14, 12, 1.2);
      for (const [x, y] of [[43.5, 65.5], [55.5, 65.5], [43.5, 75.5], [55.5, 75.5]]) s += caja(x, y, 7, .8, .8, 6);
      if (g) s += cierre(Q, 'delante');
      return marco(s);
    },
    shakira(){ return shakira(true); },
    /* IFEMA: un pabellón con su bóveda, lucernario, muelles de carga, el acceso acristalado con marquesina y mástiles */
    ifema(){
      let s = '';
      const W = 80, D = 110, Hh = 18, Fv = 11, n = 20;
      const z = x => Hh + Fv * (1 - Math.pow((2 * x / W) - 1, 2));
      s += poly([P(-20, -14, 0), P(W + 30, -14, 0), P(W + 30, D + 40, 0), P(-20, D + 40, 0)], 'suelo');
      s += poly([P(W, 0, 0), P(W, D, 0), P(W, D, Hh), P(W, 0, Hh)], 'c2');
      for (let k = 1; k < 14; k++) s += line([P(W, k * D / 14, 0), P(W, k * D / 14, Hh)], 'f');
      for (let k = 0; k < 4; k++) { const y = 14 + k * 22; s += poly([P(W, y, 0), P(W, y + 9, 0), P(W, y + 9, 8), P(W, y, 8)], 'p') + caja(W, y - 1, 8, 5, 11, 1); }
      for (let i = 0; i < n; i++) { const x0 = i * W / n, x1 = (i + 1) * W / n;
        s += poly([P(x0, 0, z(x0)), P(x1, 0, z(x1)), P(x1, D, z(x1)), P(x0, D, z(x0))], i === 9 || i === 10 ? 'hueco' : 'c0'); }
      for (let k = 1; k < 8; k++) { const y = k * D / 8, L = []; for (let i = 0; i <= n; i++) L.push(P(i * W / n, y, z(i * W / n))); s += line(L, 'f'); }
      const fr = [P(0, D, 0), P(W, D, 0)]; for (let i = n; i >= 0; i--) fr.push(P(i * W / n, D, z(i * W / n)));
      s += poly(fr, 'c1');
      s += poly([P(16, D, 0), P(64, D, 0), P(64, D, 16), P(16, D, 16)], 'p');
      for (let x = 20; x < 64; x += 4) s += line([P(x, D, 0), P(x, D, 16)], 'g');
      s += line([P(16, D, 8), P(64, D, 8)], 'g');
      s += caja(10, D, 16, 60, 14, 1.8);
      for (const x of [11, 68]) s += caja(x, D + 12, 0, 1.2, 1.2, 16);
      for (let k = 0; k < 5; k++) { const x = 14 + k * 13; s += caja(x, D + 26, 0, .6, .6, 22) + poly([P(x + .6, D + 26.3, 22), P(x + 6, D + 26.3, 22), P(x + 6, D + 26.3, 18), P(x + .6, D + 26.3, 18)], 'p'); }
      s += publico(6, D + 18, 76, D + 36, 3.4, .9);
      return marco(s);
    },
    /* UAM: el campo de rugby con su marcaje, la grada lateral, el escenario grande en un fondo y los palos en el otro */
    uam(){
      let s = '';
      const W = 70, L = 116;
      s += poly([P(-22, -16, 0), P(W + 10, -16, 0), P(W + 10, L + 8, 0), P(-22, L + 8, 0)], 'suelo');
      for (let k = 0; k < 10; k++) { const y0 = k * L / 10; s += poly([P(0, y0, 0), P(W, y0, 0), P(W, y0 + L / 10, 0), P(0, y0 + L / 10, 0)], k % 2 ? 'cesped' : 'hueco'); }
      for (const y of [12, L - 12]) s += line([P(0, y, 0), P(W, y, 0)], 'l');
      for (const y of [34, L / 2, L - 34]) s += line([P(0, y, 0), P(W, y, 0)], y === L / 2 ? 'l' : 'f');
      for (const y of [L / 2 - 10, L / 2 + 10]) for (let x = 0; x < W; x += 5) s += line([P(x, y, 0), P(x + 2.5, y, 0)], 'f');
      s += line([P(0, 0, 0), P(W, 0, 0), P(W, L, 0), P(0, L, 0), P(0, 0, 0)], 'l');
      // grada en el lateral del fondo
      for (let t = 0; t < 4; t++) s += caja(-20 + t * 4, 26, 0, 4, 64, 8 - t * 2);
      s += caja(-21, 24, 12, 10, 68, 1) + caja(-20, 24, 0, .8, .8, 12) + caja(-20, 91.2, 0, .8, .8, 12);
      // escenario
      s += caja(6, 2, 0, 58, 18, 6);
      s += caja(9, 2, 6, 52, 2, 26, ['c0', 'p', 'c2']);
      for (let x = 13; x < 60; x += 6) s += line([P(x, 4, 8), P(x, 4, 30)], 'g');
      for (const [x, y] of [[4.5, 0], [63.5, 0], [4.5, 19], [63.5, 19]]) s += caja(x, y, 0, 1.8, 1.8, 38);
      s += caja(3, -1, 38, 64, 23, 2.5, ['l', 'c1', 'c2']);
      for (let x = 7; x <= 63; x += 7) s += line([P(x, -1, 40.5), P(x, 22, 40.5)], 'f');
      for (const x of [10, 57]) s += caja(x, 18, 20, 2.5, 2.5, 14, ['c0', 'p', 'p']);
      s += caja(-10, 12, 8, 12, 1.6, 18, ['c0', 'p', 'c2']) + caja(68, 12, 8, 12, 1.6, 18, ['c0', 'p', 'c2']);
      s += line([P(2, 24, 1), P(68, 24, 1)], 'l');
      s += publico(4, 28, 66, 64, 2.8, .9);
      s += caja(30, 52, 0, 10, 8, 5) + caja(29, 51, 10, 12, 10, 1);
      // palos en H
      s += caja(30, L - 4, 0, 1.4, 1.4, 34) + caja(31.4, L - 4, 8, 7.2, 1.4, 1.4) + caja(38.6, L - 4, 0, 1.4, 1.4, 34);
      return marco(s);
    },
    /* MADRING: el trazado real con la recta de meta, el pórtico de salida, el edificio de boxes y las tribunas */
    madring(){
      return DIB.madring(({ w, mxp, myp, tx, ty, nx, ny }) => {
        let t = '';
        const G = (a, o, z) => P(mxp + tx * a + nx * o, myp + ty * a + ny * o, z);
        // pórtico de salida
        t += poly([G(-2, -w - .6, 0), G(-2, -w - .6, 5), G(-2, w + .6, 5), G(-2, w + .6, 0)], 'f');
        t += poly([G(-2, -w - .6, 4), G(-2, w + .6, 4), G(-2, w + .6, 5.2), G(-2, -w - .6, 5.2)], 'p');
        // tribuna por fuera de la recta
        for (const [a0, a1] of [[-10, -3], [3, 10]]) {
          t += poly([G(a0, 2.6, 0), G(a1, 2.6, 0), G(a1, 2.6, 1.6), G(a0, 2.6, 1.6)], 'c1') + poly([G(a0, 2.6, 1.6), G(a1, 2.6, 1.6), G(a1, 6.5, 4.4), G(a0, 6.5, 4.4)], 'c0');
          t += poly([G(a1, 2.6, 0), G(a1, 6.5, 0), G(a1, 6.5, 4.4), G(a1, 2.6, 1.6)], 'c2');
          t += poly([G(a0 - .3, 2, 5.4), G(a1 + .3, 2, 5.4), G(a1 + .3, 7, 6), G(a0 - .3, 7, 6)], 'c0'); }
        // boxes por dentro
        t += poly([G(-9, -2.4, 0), G(9, -2.4, 0), G(9, -2.4, 2.2), G(-9, -2.4, 2.2)], 'c1') + poly([G(-9, -2.4, 2.2), G(9, -2.4, 2.2), G(9, -5, 2.2), G(-9, -5, 2.2)], 'c0');
        return t;
      });
    },
    /* Hipódromo de la Zarzuela: pista principal y de entrenamiento, cajones de salida, poste de llegada y la tribuna de Torroja */
    hipodromo(){
      let s = '';
      const L = 62, R = 32, T = 8;
      const estadio = (r, z = 0) => { const Q = [];
        for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + Math.PI * i / 24; Q.push(P(L + r * Math.cos(a), r * Math.sin(a), z)); }
        for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + Math.PI * i / 24; Q.push(P(-L + r * Math.cos(a), r * Math.sin(a), z)); }
        return Q; };
      s += poly(estadio(R + T + 6), 'suelo');
      s += poly(estadio(R + T), 'arena') + poly(estadio(R), 'cesped') + poly(estadio(R - 4), 'arena') + poly(estadio(R - 8), 'cesped');
      for (const r of [R + T, R, R - 4, R - 8]) s += line([...estadio(r), estadio(r)[0]], 'l');
      for (const r of [R + T, R]) s += line([...estadio(r, 1.2), estadio(r, 1.2)[0]], 'f');
      s += poly([P(-30, -6, 0), P(30, -6, 0), P(30, 6, 0), P(-30, 6, 0)], 'hueco');
      for (let k = 0; k < 10; k++) s += caja(-20 + k * 2.2, R + 1, 0, 1.8, 4, 3.2);
      s += caja(-21, R + 1, 3.2, 23, 4, .8);
      s += caja(10, R + T + .5, 0, .9, .9, 8) + caja(9, R + T + .2, 8, 3, 1.5, 1.5, ['c0', 'p', 'p']);
      const gy = -(R + T) - 28, gx = -44;
      s += caja(gx, gy, 0, 88, 4, 15);
      s += caja(gx, gy + 4, 0, 88, 20, 3) + caja(gx, gy + 4, 3, 88, 13, 3) + caja(gx, gy + 4, 6, 88, 7, 3);
      for (let x = gx + 2; x < gx + 88; x += 3) s += line([P(x, gy + 6, 3), P(x, gy + 22, 3)], 'f');
      for (let k = 0; k < 9; k++) { const x0 = gx + k * 88 / 9, w = 88 / 9, xm = x0 + w / 2;
        const atras = []; for (let i = 0; i <= 10; i++) { const x = x0 + i * w / 10, u = (x - xm) / (w / 2); atras.push(P(x, gy + 2, 20 - 2 * (1 - u * u))); }
        const vuelo = []; for (let i = 10; i >= 0; i--) { const x = x0 + i * w / 10, u = (x - xm) / (w / 2); vuelo.push(P(x, gy + 34, 16 + 3 * (1 - u * u))); }
        s += poly([...atras, ...vuelo], 'c0');
        s += line([P(xm, gy + 2, 18), P(xm, gy + 34, 19)], 'f');
        s += caja(xm - .5, gy + 1, 0, 1, 1, 19); }
      return marco(s);
    },
    /* Universidad Nebrija: el monasterio con el claustro arbolado y la fuente, la iglesia y su torre */
    nebrija(){
      return DIB.nebrija(true);
    }
  };
  window.M2F = window.M2F || {};
  window.M2F.dibujoGrande = k => GRANDE[k] ? GRANDE[k]() : (DIB[k] ? DIB[k]() : '');
  window.M2F.dibujo = k => DIB[k] ? DIB[k]() : '';
})();
