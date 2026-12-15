// Création du devis en PDF, sur le modèle maison (Jardin des Colombes)
const creerDevis = async ({ numero, client, lignes, precisions, conditions = [] }) => {
  const lire = async f => {
    const octets = new Uint8Array(await (await fetch('devis/' + f)).arrayBuffer());
    let s = '';
    for (let i = 0; i < octets.length; i += 8192) s += String.fromCharCode(...octets.subarray(i, i + 8192));
    return btoa(s);
  };
  const [normal, gras, logo] = await Promise.all(['Carlito-Regular.ttf', 'Carlito-Bold.ttf', 'logo.jpg'].map(lire));
  const doc = new jspdf.jsPDF();
  doc.addFileToVFS('n.ttf', normal); doc.addFont('n.ttf', 'Carlito', 'normal');
  doc.addFileToVFS('g.ttf', gras); doc.addFont('g.ttf', 'Carlito', 'bold');
  doc.setProperties({ title: 'Devis ' + numero, author: 'Jardin des Colombes' });

  const FONCE = '#2D6A4F', CLAIR = '#40916C', PALE = '#F0FAF2', FILET = '#B7E4C7', ENCRE = '#333333', GRIS = '#777777';
  const net = t => String(t).replace(/[  ]/g, ' ').replace(/[^\n\x20-\x7E -ſ‐-…€]/g, '');
  const prix = n => net(n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) + ' €';
  const jour = d => d.toLocaleDateString('fr-FR');
  const ecrire = (t, x, y, taille, couleur = ENCRE, style = 'normal', align = 'left') =>
    doc.setFont('Carlito', style).setFontSize(taille).setTextColor(couleur).text(Array.isArray(t) ? t : net(t), x, y, { align });
  const couper = (t, largeur, taille) => doc.setFont('Carlito', 'normal').setFontSize(taille).splitTextToSize(net(t), largeur);
  const fond = (x, y, l, h, c) => doc.setFillColor(c).rect(x, y, l, h, 'F');
  const filet = (x1, y1, x2, y2, c = FILET) => doc.setDrawColor(c).setLineWidth(.25).line(x1, y1, x2, y2);

  const auj = new Date(), fin = new Date(auj);
  fin.setDate(fin.getDate() + 30);

  // En-tête
  doc.setFillColor(FONCE).roundedRect(15, 10, 180, 36, 1, 1, 'F');
  doc.setFillColor(CLAIR).roundedRect(120, 10, 75, 36, 1, 1, 'F');
  fond(120, 10, 3, 36, CLAIR);
  doc.setFillColor('#FFFFFF').roundedRect(19.5, 17, 31, 22, 1, 1, 'F');
  doc.addImage(logo, 'JPEG', 20, 18, 30, 20.2);
  ecrire('Jardin des Colombes', 54, 19.6, 19, '#FFFFFF', 'bold');
  ecrire("Organisation d’événements & Traiteur", 54, 25, 10.5, FILET);
  ['29 rue Lavoisier – 95220 Herblay', 'Tél : 01 72 53 70 09', 'jardindescolombes@gmail.com'].forEach((t, i) => ecrire(t, 54, 31.3 + i * 4.8, 10.5, '#FFFFFF'));
  ecrire('DEVIS', 190.5, 21.5, 24, '#FFFFFF', 'bold', 'right');
  ecrire('N° ' + numero, 190.5, 28.2, 11.5, '#FFFFFF', 'bold', 'right');
  ecrire('Date : ' + jour(auj), 190.5, 35.2, 10.5, '#D8F3DC', 'normal', 'right');
  ecrire('Valable jusqu’au : ' + jour(fin), 190.5, 40, 10.5, '#D8F3DC', 'normal', 'right');

  let y = 53;
  const place = h => { if (y + h > 277) { doc.addPage(); y = 18; return true; } };
  const titre = t => { ecrire(t, 15, y, 11.5, FONCE, 'bold'); filet(15, y + 2, 195, y + 2, FONCE); y += 4; };
  const fiche = paires => paires.forEach(([nom, valeur]) => {
    const t = couper(valeur, 130, 10.5), h = 2.4 + t.length * 4.5;
    fond(15, y, 46, h - .3, PALE);
    ecrire(nom, 17.6, y + 4.7, 10.5, FONCE, 'bold');
    if (valeur !== '') ecrire(t, 64, y + 4.7, 10.5);
    y += h;
  });

  titre('CLIENT');
  fiche(client);

  // Tableau
  y += 7;
  titre('DÉTAIL DE LA LOCATION');
  const COL = [15, 121, 141, 167, 195];
  const tete = () => {
    fond(15, y, 180, 8.6, FONCE);
    ecrire('DÉSIGNATION', 17.8, y + 5.6, 10.5, '#FFFFFF', 'bold');
    ecrire('QTÉ', 131, y + 5.6, 10.5, '#FFFFFF', 'bold', 'center');
    ecrire('P.U.', 164.3, y + 5.6, 10.5, '#FFFFFF', 'bold', 'right');
    ecrire('TOTAL', 192.3, y + 5.6, 10.5, '#FFFFFF', 'bold', 'right');
    y += 8.6;
  };
  tete();
  lignes.forEach(({ nom, note, prix: pu, q }, i) => {
    const n = note ? couper(note, 100, 9) : [], h = 7.8 + n.length * 4;
    if (place(h)) tete();
    if (i % 2) fond(15, y, 180, h, '#F5F5F5');
    COL.forEach(x => filet(x, y, x, y + h));
    filet(15, y + h, 195, y + h);
    ecrire(nom, 17.8, y + 5.2, 10.5);
    if (n.length) ecrire(n, 17.8, y + 9.4, 9, GRIS);
    const m = y + h / 2 + 1.3;
    ecrire(q || '—', 131, m, 10.5, ENCRE, 'normal', 'center');
    ecrire(pu ? prix(pu) : '—', 164.3, m, 10.5, ENCRE, 'normal', 'right');
    ecrire(pu ? prix(pu * q) : q ? 'Compris' : 'À chiffrer', 192.3, m, 10.5, ENCRE, 'bold', 'right');
    y += h;
  });
  const total = Math.round(lignes.reduce((t, l) => t + (l.prix || 0) * l.q, 0) * 100) / 100;
  place(11);
  fond(15, y, 152, 10.5, CLAIR); fond(167, y, 28, 10.5, FONCE);
  ecrire('TOTAL TTC', 164.3, y + 6.7, 12, '#FFFFFF', 'bold', 'right');
  ecrire(total ? prix(total) : 'À chiffrer', 192.3, y + 6.8, total ? 13 : 11, '#FFFFFF', 'bold', 'right');
  y += 14;

  // Précisions données par le client
  if (precisions.length) {
    const t = couper(precisions.join('\n'), 170, 10).slice(0, 40), h = 7.6 + t.length * 4.4;
    place(h);
    fond(15, y, 180, h, PALE); fond(15, y, .8, h, CLAIR);
    ecrire('Précisions du client', 19, y + 5.2, 10, FONCE, 'bold');
    ecrire(t, 19, y + 9.8, 10);
    y += h + 3;
  }

  // Conditions et signatures, gardées ensemble
  y += 4;
  place(65 + conditions.length * 16);
  titre('CONDITIONS & MODALITÉS');
  const yCaution = y + 6.9;
  fiche([
    ['Acompte à la signature', !total ? 'À préciser' : total < 50 ? 'Pas d’acompte, total inférieur à 50 €' : `50 % du montant total, soit ${prix(total / 2)} pour réserver`],
    ['Caution', ''],
    ['Mode de règlement', 'Carte bancaire, espèces ou virement'],
    ...conditions
  ]);
  const caution = new jspdf.AcroForm.TextField();
  Object.assign(caution, { fieldName: 'caution', Rect: [64, yCaution + .5, 60, 5.6], fontSize: 10.5, fontName: 'helvetica', value: '' });
  doc.addField(caution);
  filet(64, yCaution + 6, 124, yCaution + 6);
  y += 6.5;
  titre('SIGNATURES');
  y += .6;
  fond(105, y, 90, 30, PALE);
  doc.setDrawColor(FILET).setLineWidth(.3).rect(15, y, 90, 30).rect(105, y, 90, 30);
  [['Bon pour accord – Client', 19], ['Pour Jardin des Colombes', 109]].forEach(([t, x]) => {
    ecrire(t, x, y + 6.3, 10.5, FONCE, 'bold');
    ecrire('Date et signature :', x, y + 12, 10);
    filet(x, y + 26.5, x + 40, y + 26.5);
  });

  // Pied de page
  for (let p = 1, n = doc.getNumberOfPages(); p <= n; p++) {
    doc.setPage(p);
    filet(15, 280, 195, 280, CLAIR);
    ecrire('Jardin des Colombes – 29 rue Lavoisier, 95220 Herblay – 01 72 53 70 09 – jardindescolombes@gmail.com', 105, 284.5, 9.5, CLAIR, 'normal', 'center');
    ecrire('SIRET : 793 442 823 00019  |  TVA intracommunautaire : FR85 793 442 823' + (n > 1 ? `  |  Page ${p} sur ${n}` : ''), 105, 288.8, 9.5, GRIS, 'normal', 'center');
  }
  return doc.output('blob');
};
