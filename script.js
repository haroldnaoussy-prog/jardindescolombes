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

// Envoi par e-mail via FormSubmit (adresse à activer une fois, au premier envoi)
const ADRESSE = 'jardindescolombes@gmail.com';

const lireDemande = () => {
  const liste = choix();
  return {
    'Nom': $('nom').value,
    'Téléphone': $('tel').value,
    'E-mail': $('mail').value || 'non renseigné',
    'Événement': $('type').value,
    "Nombre d'invités": $('invites').value || 'à définir',
    "Date de l'événement": enClair($('date').value),
    'Jour de visite souhaité': enClair($('jour').value),
    ...(liste.length && { 'Matériel': liste.map(a => `${a.q} × ${a.nom} : ${cout(a)}`).join(' ; '), 'Total indicatif': euros(somme()) }),
    ...($('message').value && { 'Message': $('message').value })
  };
};

const envoyer = async (demande, sujet) => {
  const reponse = await fetch('https://formsubmit.co/ajax/' + ADRESSE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ ...demande, _subject: sujet, _template: 'table', ...($('mail').value && { _replyto: $('mail').value }) }),
    signal: AbortSignal.timeout(15000)
  });
  const { success } = await reponse.json();
  if (!reponse.ok || String(success) !== 'true') throw new Error('Envoi refusé');
};

$('demande').addEventListener('input', () => $('pret').hidden = $('merci').hidden = true);
$('demande').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('miel').value) return;
  const demande = lireDemande();
  const sujet = `Demande de rendez-vous : ${demande['Événement']}, ${demande['Nom']}`;
  $('pret').hidden = $('merci').hidden = true;
  $('envoyer').disabled = true;
  $('envoyer').textContent = 'Envoi en cours…';
  try {
    await envoyer(demande, sujet);
    $('demande').reset();
    quantites.forEach(c => c.value = 0);
    calculer();
    $('merci').textContent = `Merci ${demande['Nom']}, votre demande est bien partie. Nous vous rappelons au ${demande['Téléphone']}.`;
    $('merci').hidden = false;
  } catch {
    const texte = 'Bonjour,\n\nJe souhaite prendre rendez-vous au Jardin des Colombes.\n\n' + Object.entries(demande).map(([cle, valeur]) => `${cle} : ${valeur}`).join('\n');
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
