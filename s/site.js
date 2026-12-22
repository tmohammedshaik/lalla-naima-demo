// Vitrine Lala Naima, version 2. Sans ce fichier la page reste entiere :
// tout le texte est dans le HTML, les boutons menent a l'inscription.
(() => {
  const d = document, racine = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  racine.classList.add('js');
  if (calme) racine.classList.add('calme');
  const borne = (v) => Math.max(0, Math.min(1, v));

  // 1. Le lien direct pour les conciergeries : /?pour=locations
  if (location.search.includes('pour=locations')) $('input[name=public][value=pro]').checked = true;

  // 2. Le bouton colle en bas, quand aucun bouton d'installation n'est a l'ecran.
  const barre = $('#barre'), vus = new Map();
  const o = new IntersectionObserver((l) => {
    for (const x of l) vus.set(x.target, x.isIntersecting);
    const cache = [...vus.values()].some(Boolean);
    barre.classList.toggle('visible', !cache);
    barre.inert = cache;
  });
  $$('.magasins').forEach((m) => o.observe(m));

  // 3. Avant / apres : un curseur natif pose sur l'image.
  for (const f of $$('.compare')) {
    const c = $('input', f);
    c.addEventListener('input', () => f.style.setProperty('--p', c.value + '%'));
  }

  const hero = $('#hero');
  if (!hero) return; // page Notre histoire : rien d'autre a animer

  // 4. LE FILM D'OUVERTURE : 40 images dessinees selon le defilement.
  const film = $('#film'), ctx = film.getContext('2d'), N = +film.dataset.n;
  const large = innerWidth >= 900, images = [];
  let vue = -1;
  const dessiner = (i) => {
    const im = images[i];
    if (!im || i === vue) return;
    vue = i;
    const k = Math.max(film.width / im.naturalWidth, film.height / im.naturalHeight);
    const w = im.naturalWidth * k, h = im.naturalHeight * k;
    ctx.drawImage(im, (film.width - w) / 2, (film.height - h) / 2, w, h);
  };
  const tailler = () => {
    const r = Math.min(devicePixelRatio || 1, 2);
    film.width = film.clientWidth * r; film.height = film.clientHeight * r; vue = -1;
  };
  if (!calme && !(navigator.connection && navigator.connection.saveData)) {
    let prets = 0;
    for (let i = 0; i < N; i++) {
      const im = new Image();
      im.onload = () => { if (++prets === N) { hero.classList.add('pret'); tailler(); defile(); } };
      im.src = `${film.dataset.base}${large ? 'l' : 'm'}-${String(i + 1).padStart(2, '0')}.webp`;
      images.push(im);
    }
  }

  // 5. LE TRAIT BLEU, trace d'un bloc a l'autre, jusqu'au manche du balai.
  const suite = $('#suite'), fil = $('.fil'), trait = $('.trait'), sillage = $('.sillage'), goutte = $('.goutte'), balai = $('#balai');
  const blocs = $$('section', suite);
  let longueur = 0, bout = 0;
  const tracer = () => {
    // Le trait longe le bord de chaque bloc et traverse dans le vide entre deux blocs.
    const W = suite.clientWidth, H = suite.offsetHeight, bord = W < 900 ? 9 : Math.max(24, (W - 1040) / 2), marge = W < 900 ? 44 : 70;
    fil.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rb = balai.getBoundingClientRect(), rs = suite.getBoundingClientRect();
    const pts = [[W / 2, 0]];
    // Le long d'un bloc, le trait ondule doucement (une vague tous les 150 px environ).
    blocs.slice(0, -1).forEach((s, i) => {
      const x = i % 2 ? bord : W - bord, haut = s.offsetTop + marge, bas = s.offsetTop + s.offsetHeight - marge;
      const n = Math.max(1, Math.round((bas - haut) / 150));
      for (let k = 0; k <= n; k++) pts.push([x + (k % 2 ? 7 : -7) * (i % 2 ? 1 : -1), haut + (bas - haut) * k / n]);
    });
    pts.push([rb.left + rb.width / 2 - rs.left, rb.top - rs.top + 8]);
    let chemin = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (y0 + y1) / 2;
      chemin += `C${x0} ${m} ${x1} ${m} ${x1} ${y1}`;
    }
    trait.setAttribute('d', chemin); sillage.setAttribute('d', chemin);
    longueur = trait.getTotalLength(); bout = pts[pts.length - 1][1];
    for (const p of [trait, sillage]) p.setAttribute('stroke-dasharray', `${longueur} ${longueur}`);
  };
  const avancer = () => {
    const cible = calme ? bout : Math.min(bout, scrollY + innerHeight * 0.62 - (suite.getBoundingClientRect().top + scrollY));
    let a = 0, b = longueur;
    for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (trait.getPointAtLength(m).y < cible) a = m; else b = m; }
    const p = trait.getPointAtLength(a);
    for (const t of [trait, sillage]) t.setAttribute('stroke-dashoffset', longueur - a);
    goutte.style.transform = `translate(${p.x}px, ${p.y}px)`;
    goutte.style.opacity = cible <= 0 ? 0 : 1;
    for (const s of blocs) if (s.offsetTop < cible + 60) s.classList.add('net');
    if (cible >= bout - 2) { suite.classList.add('arrive'); goutte.style.opacity = 0; }
  };

  // 6. LES TROIS GESTES : l'ecran du telephone suit le defilement.
  const demo = $('.demo'), tel = $('.tel'), figure = $('.vue.trajet');
  const fait = $('#fait'), elle = $('#elle'), etat = $('#etat'), reste = $('#reste');
  const miroir = $('.plan').dataset.sens === 'rtl', long = fait.getTotalLength(), enRoute = etat.textContent;
  let jeu = 0;
  const poser = (p) => {
    const { x, y } = fait.getPointAtLength(long * p);
    fait.setAttribute('stroke-dasharray', `${p * 100} 200`);
    elle.setAttribute('transform', `translate(${miroir ? 358 - x : x} ${y})`);
    if (p >= 1) { etat.textContent = figure.dataset.arrivee; reste.textContent = figure.dataset.suite; return; }
    const mots = figure.dataset.reste.replace('{n}', Math.max(1, Math.ceil(15 * (1 - p))));
    if (reste.textContent !== mots) reste.textContent = mots;
  };
  const trajet = () => {
    const moi = ++jeu; let debut;
    etat.textContent = enRoute;
    const pas = (h) => {
      if (moi !== jeu) return;
      debut ??= h;
      const k = Math.min(1, (h - debut) / 6000);
      poser(0.25 + 0.75 * k);
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  };
  const gestes = () => {
    const r = demo.getBoundingClientRect();
    const p = borne(-r.top / Math.max(1, r.height - innerHeight));
    const n = String(Math.min(2, Math.floor(p * 3)));
    if (demo.dataset.pas !== n) { demo.dataset.pas = n; if (n === '1') trajet(); }
    tel.style.transform = `rotateY(${(0.5 - p) * 30}deg) rotateX(${4 + p * 4}deg)`;
  };

  let attente = false;
  function defile() {
    attente = false;
    const p = borne(scrollY / Math.max(1, hero.offsetHeight - innerHeight));
    if (hero.classList.contains('pret')) dessiner(Math.round(p * (N - 1)));
    hero.classList.toggle('parti', p > 0.06);
    avancer();
    if (!calme) gestes();
  }
  const demander = () => { if (!attente) { attente = true; requestAnimationFrame(defile); } };
  const remettre = () => { tailler(); tracer(); demander(); };
  addEventListener('scroll', demander, { passive: true });
  addEventListener('resize', remettre);
  new ResizeObserver(remettre).observe(suite);
  if (calme) poser(0.5);
  remettre();
})();
