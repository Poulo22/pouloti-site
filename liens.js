// Poulo TI : bouton « Partager cette page »
document.addEventListener('DOMContentLoaded', function () {
  var b = document.getElementById('partager'), msg = document.getElementById('copie');
  if (!b) return;
  var data = { title: 'Poulo TI | Dépannage informatique', text: 'Dépannage informatique à domicile à Lévis, Québec et Thetford Mines, ou à distance.', url: 'https://pouloti.com/liens.html' };
  if (!navigator.share && !(navigator.clipboard && navigator.clipboard.writeText)) return;
  b.hidden = false;
  b.addEventListener('click', function () {
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    navigator.clipboard.writeText(data.url).then(function () { msg.textContent = 'Lien copié !'; });
  });
});
