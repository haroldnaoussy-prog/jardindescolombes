const $ = id => document.getElementById(id);
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const euros = n => (n = Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0 }) + ' €';

// En-tête : transparent sur la vidéo, blanc ensuite
const poser = () => $('entete').classList.toggle('pose', scrollY > 60);
addEventListener('scroll', poser, { passive: true });
poser();

const ouvrirMenu = ouvert => {
  $('nav').classList.toggle('ouvert', ouvert);
  $('menu').setAttribute('aria-expanded', ouvert);
  $('menu').textContent = ouvert ? 'Fermer' : 'Menu';
};
$('menu').addEventListener('click', () => ouvrirMenu(!$('nav').classList.contains('ouvert')));
$('nav').addEventListener('click', e => e.target.matches('a') && ouvrirMenu(false));

// Lien actif selon la section visible
const vues = new IntersectionObserver(entrees => entrees.forEach(e => {
  const lien = document.querySelector(`#nav a[href="#${e.target.id}"]:not(.bouton)`);
  if (lien) lien.classList.toggle('ici', e.isIntersecting);
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section').forEach(s => vues.observe(s));

// Vidéo d'accueil
const film = $('film');
const libelle = () => $('pause').textContent = film.paused ? 'Lancer la vidéo' : 'Mettre la vidéo en pause';
['play', 'pause'].forEach(t => film.addEventListener(t, libelle));
$('pause').addEventListener('click', () => film.paused ? film.play().catch(() => {}) : film.pause());
if (calme) { film.autoplay = false; film.pause(); }
libelle();

// Carrousel de la salle
const piste = $('piste');
const nb = piste.children.length;
const rang = () => Math.round(piste.scrollLeft / piste.clientWidth);
const aller = n => piste.scrollTo({ left: (n + nb) % nb * piste.clientWidth, behavior: calme ? 'auto' : 'smooth' });
$('prec').addEventListener('click', () => aller(rang() - 1));
$('suiv').addEventListener('click', () => aller(rang() + 1));
piste.addEventListener('scroll', () => {
  const texte = `${rang() + 1} sur ${nb}`;
  if ($('rang').textContent !== texte) $('rang').textContent = texte;
}, { passive: true });
piste.addEventListener('keydown', e => {
  const pas = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (pas) { e.preventDefault(); aller(rang() + pas); }
});

// Matériel : [nom, prix, unité, image]
const materiel = {
  'Mobilier': [
    ['Chaise Napoléon blanche', 2, 'la chaise', 'chaise'],
    ['Table ronde 8 places, 200 cm de diamètre', 10, 'la table', 'table-ronde'],
    ['Table rectangulaire', 8, 'la table', 'table-rectangulaire'],
    ['Mange-debout', 7, "l'unité", 'mange-debout']
  ],
  'Vaisselle': [
    ['Kit assiette, couverts et verre', 1, 'par personne, tarif kit', 'vaisselle'],
    ['Assiette carrée blanche', 0.4, "l'assiette", 'assiette-carree'],
    ['Assiette ronde à filet doré', 0.4, "l'assiette", 'assiette-ronde'],
    ['Fourchette dorée', 0.4, 'la pièce', 'fourchette-doree'],
    ['Couteau doré', 0.4, 'la pièce', 'couteau-dore'],
    ['Cuillère dorée', 0.4, 'la pièce', 'cuillere-doree'],
    ['Verres à champagne, bac de 49', 13, 'le bac', 'verre-champagne'],
    ['Verres à vin, bac de 36', 11, 'le bac', 'verre-vin'],
    ['Verres à eau, bac de 25', 8, 'le bac', 'verre-eau']
  ],
  'Nappes et serviettes': [
    ['Nappe ronde blanche, 250 cm', 10, 'la nappe', 'nappe'],
    ['Nappe ronde bleue, 250 cm', 10, 'la nappe', 'nappe-bleue'],
    ['Nappe ronde dorée, 250 cm', 10, 'la nappe', 'nappe-doree'],
    ['Nappe ronde noire, 250 cm', 10, 'la nappe', 'nappe-noire'],
    ['Nappe blanche pour mange-debout', 5, 'la nappe', 'nappe-mange-debout'],
    ['Serviette blanche, 50 × 50 cm', 1, 'la serviette', 'serviette-blanche'],
    ['Serviette dorée, 50 × 50 cm', 1, 'la serviette', 'serviette-doree'],
    ['Serviette noire, 50 × 50 cm', 1, 'la serviette', 'serviette-noire']
  ],
  'Service au buffet': [
    ['Chafing dish rectangulaire', 10, "l'unité", 'chafing-rectangulaire'],
    ['Chafing dish rond', 10, "l'unité", 'chafing-rond']
  ],
  'Sonorisation': [
    ['Pack enceinte et micro', 45, 'le pack', 'pack-son'],
    ['Configuration professionnelle complète', 430, "l'ensemble", 'pack-pro']
  ],
  'Décoration': [
    ['Centre de table', 5, "l'unité", 'centre-table'],
    ['Vase doré', 5, 'le vase', 'vase-dore'],
    ['Composition de fleurs blanches', 5, 'la composition', 'fleurs'],
    ['Arche décorative', 30, "l'arche", 'arche-vignette']
  ]
};
const articles = Object.values(materiel).flat();
let i = 0;
$('liste').innerHTML = Object.entries(materiel).map(([groupe, lignes]) => `<h3>${groupe}</h3><div class="rayon">` + lignes.map(([nom, prix, unite, image]) => `
  <div class="ligne">
    <img src="images/mat-${image}.jpg" alt="" loading="lazy">
    <p><b>${nom}</b><small>${euros(prix)} ${unite}</small></p>
    <div class="qte">
      <button type="button" data-pas="-1" aria-label="Retirer : ${nom}">&minus;</button>
      <input id="q${i++}" type="number" min="0" max="999" value="0" inputmode="numeric" aria-label="Quantité : ${nom}">
      <button type="button" data-pas="1" aria-label="Ajouter : ${nom}">+</button>
    </div>
  </div>`).join('') + '</div>').join('');

const quantites = [...document.querySelectorAll('.qte input')];
const choix = () => articles.map(([nom, prix], n) => ({ nom, prix, q: Math.min(999, Math.max(0, parseInt(quantites[n].value) || 0)) })).filter(a => a.q);
const cout = a => euros(a.prix * a.q);
const somme = () => choix().reduce((t, a) => t + a.prix * a.q, 0);

const calculer = () => {
  const liste = choix();
  $('panier').innerHTML = liste.map(a => `<li>${a.nom} × ${a.q}<span>${cout(a)}</span></li>`).join('') || '<li>Aucun article pour le moment</li>';
  $('total').textContent = 'Total : ' + euros(somme());
  $('vider').hidden = $('joint').hidden = !liste.length;
  $('joint').textContent = `Matériel joint à la demande : ${liste.map(a => `${a.q} × ${a.nom}`).join(' ; ')}. Total indicatif : ${euros(somme())}.`;
  $('pret').hidden = true;
};
$('liste').addEventListener('click', e => {
  if (!e.target.dataset.pas) return;
  const champ = e.target.parentNode.querySelector('input');
  champ.value = Math.min(999, Math.max(0, (parseInt(champ.value) || 0) + Number(e.target.dataset.pas)));
  calculer();
});
$('liste').addEventListener('input', calculer);
$('vider').addEventListener('click', () => { quantites.forEach(c => c.value = 0); calculer(); });
calculer();

// Demande de visite
const auj = new Date();
const min = [auj.getFullYear(), auj.getMonth() + 1, auj.getDate()].map(n => String(n).padStart(2, '0')).join('-');
$('date').min = $('jour').min = min;
const enClair = v => v ? new Date(v + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'à définir';

// Message prérempli selon l'événement choisi
const MODELES = {
  'Mariage': `Bonjour, nous nous marions et cherchons une salle pour notre réception.
Cérémonie laïque sur place (oui ou non) :
Vin d'honneur en terrasse (oui ou non) :
Traiteur (le vôtre ou le nôtre) :
Décoration et couleurs souhaitées :
Musique (DJ, orchestre, à prévoir) :`,
  'Anniversaire': `Bonjour, je souhaite fêter un anniversaire dans votre salle.
Âge fêté :
Repas assis ou cocktail :
Traiteur (le vôtre ou le mien) :
Décoration et couleurs souhaitées :
Enfants présents (nombre) :`,
  'Baptême': `Bonjour, nous organisons un baptême et cherchons une salle.
Déjeuner ou dîner :
Traiteur (le vôtre ou le nôtre) :
Décoration et couleurs souhaitées :
Enfants présents (nombre) :`,
  'Événement professionnel': `Bonjour, notre société souhaite organiser un événement dans votre salle.
Société :
Type d'événement (séminaire, repas, soirée) :
Horaires :
Repas assis ou cocktail :
Sonorisation et micro (oui ou non) :`,
  'Location de matériel': `Bonjour, je souhaite louer du matériel.
Retrait à Herblay ou livraison :
Adresse de livraison :
Date de retrait ou de livraison :
Date de retour :`,
  'Autre': `Bonjour, je souhaite organiser :
Repas assis ou cocktail :
Services souhaités (traiteur, décoration, musique) :`
};
$('type').addEventListener('change', () => {
  const texte = $('message').value.trim();
  if (!texte || Object.values(MODELES).includes(texte)) $('message').value = MODELES[$('type').value] || '';
});

// Contenu de la demande : les questions laissées vides sont retirées
const ADRESSE = 'jardindescolombes@gmail.com';
const precisions = () => $('message').value.split('\n').map(l => l.trim()).filter(l => l && !l.endsWith(':'));
const reponse = cle => (precisions().find(l => l.startsWith(cle + ' :')) || '').slice(cle.length + 2).trim();
const numeroDevis = () => {
  const [j, m, a, h, mn] = new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).match(/\d+/g);
  return `DEV-${a}-${m}${j}-${h}${mn}`;
};

const lireDemande = numero => {
  const liste = choix();
  return {
    'Nom': $('nom').value,
    'Téléphone': $('tel').value,
    'E-mail': $('mail').value || 'non renseigné',
    'Événement': $('type').value,
    "Nombre d'invités": $('invites').value || 'à définir',
    "Date de l'événement": enClair($('date').value),
    'Jour de visite souhaité': enClair($('jour').value),
    ...(liste.length && { 'Matériel': liste.map(a => `${a.q} × ${a.nom} : ${cout(a)}`).join(' ; '), 'Total du matériel': euros(somme()) }),
    ...(precisions().length && { 'Message': precisions().join('\n') }),
    'Devis': numero
  };
};

// Devis : la salle au tarif de départ (sauf location de matériel), puis le matériel choisi
const contenuDevis = (d, numero) => {
  const location = d['Événement'] === 'Location de matériel';
  const lignes = [
    ...(location ? [] : [{ nom: 'Location de la salle seule', note: 'Tarif de départ, à ajuster selon la date et les services choisis (traiteur, décoration, musique)', prix: 2000, q: 1 }]),
    ...choix()
  ];
  return {
    numero,
    client: [
      ['Nom / Société', [d['Nom'], reponse('Société')].filter(Boolean).join(', ')],
      ['Événement', d['Événement'] + ($('invites').value ? `, ${$('invites').value} invités` : '')],
      ...(reponse('Adresse de livraison') ? [['Adresse de livraison', reponse('Adresse de livraison')]] : []),
      ['Date de l’événement', d["Date de l'événement"].replace(/^./, c => c.toUpperCase())],
      ['Téléphone', d['Téléphone']],
      ['Email', $('mail').value || '—']
    ],
    lignes: lignes.length ? lignes : [{ nom: 'Matériel à préciser avec le client', prix: 0, q: 0 }],
    precisions: precisions().filter(l => !/^(Société|Adresse de livraison) :/.test(l) && !Object.values(MODELES).some(m => m.startsWith(l)))
  };
};
const charger = src => new Promise((ok, ko) => {
  if (window.jspdf) return ok();
  document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: ko }));
});

// Envoi par e-mail via FormSubmit (adresse à activer une fois, au premier envoi).
// Le formulaire part dans un cadre caché ; l'arrivée sur merci.html confirme l'envoi.
const envoyer = (champs, devis) => new Promise((ok, ko) => {
  const cadre = Object.assign(document.createElement('iframe'), { name: 'envoi-devis', hidden: true });
  const form = Object.assign(document.createElement('form'), { action: 'https://formsubmit.co/' + ADRESSE, method: 'POST', enctype: 'multipart/form-data', target: 'envoi-devis', hidden: true });
  Object.entries(champs).forEach(([name, value]) => form.append(Object.assign(document.createElement('input'), { type: 'hidden', name, value })));
  if (devis) {
    const fichiers = new DataTransfer();
    fichiers.items.add(devis);
    form.append(Object.assign(document.createElement('input'), { type: 'file', name: 'attachment', files: fichiers.files }));
  }
  const finir = suite => { clearTimeout(limite); cadre.remove(); form.remove(); suite(); };
  const limite = setTimeout(() => finir(() => ko(new Error('Délai dépassé'))), 30000);
  document.body.append(cadre, form);
  cadre.addEventListener('load', () => {
    let page = '';
    try { page = cadre.contentWindow.location.href; } catch {}
    if (page !== 'about:blank') finir(() => page.includes('merci.html') ? ok() : ko(new Error('Envoi refusé')));
  });
  form.submit();
});

$('demande').addEventListener('input', () => $('pret').hidden = $('merci').hidden = true);
$('demande').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('miel').value) return;
  const numero = numeroDevis();
  const demande = lireDemande(numero);
  const sujet = `Demande de devis ${numero} : ${demande['Événement']}, ${demande['Nom']}`;
  $('pret').hidden = $('merci').hidden = true;
  $('envoyer').disabled = true;
  $('envoyer').textContent = 'Envoi en cours…';
  let devis = null;
  try {
    await charger('devis/jspdf.umd.min.js');
    const pdf = await creerDevis(contenuDevis(demande, numero));
    const nom = demande['Nom'].normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '_');
    devis = new File([pdf], `Devis_${nom || 'client'}_${numero}.pdf`, { type: 'application/pdf' });
  } catch {} // sans PDF, la demande part quand même
  try {
    await envoyer({
      ...demande,
      _subject: sujet,
      _template: 'table',
      _captcha: 'false',
      _next: new URL('merci.html', location.href).href,
      ...($('mail').value && { _replyto: $('mail').value })
    }, devis);
    $('demande').reset();
    quantites.forEach(c => c.value = 0);
    calculer();
    $('merci').textContent = `Merci ${demande['Nom']}, votre demande est bien partie. Nous vous rappelons au ${demande['Téléphone']}.`;
    $('merci').hidden = false;
  } catch {
    const texte = 'Bonjour,\n\nJe souhaite un rendez-vous et un devis du Jardin des Colombes.\n\n' + Object.entries(demande).map(([cle, valeur]) => `${cle} : ${valeur}`).join('\n');
    $('texte').textContent = texte;
    $('envoi').href = `mailto:${ADRESSE}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(texte.replace(/\n/g, '\r\n'))}`;
    $('copier').textContent = 'Copier le texte';
    $('pret').hidden = false;
    $('pret').scrollIntoView({ block: 'nearest' });
  }
  $('envoyer').disabled = false;
  $('envoyer').textContent = 'Envoyer ma demande';
});
$('copier').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('texte').textContent); $('copier').textContent = 'Texte copié'; }
  catch { getSelection().selectAllChildren($('texte')); $('copier').textContent = 'Texte sélectionné, faites Ctrl + C'; }
});
