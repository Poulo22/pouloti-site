(function () {
  'use strict';

  // 1. Menu mobile accessible
  var btnMenu = document.getElementById('menu-bouton');
  var zoneNav = document.getElementById('nav-zone');
  if (btnMenu && zoneNav) {
    var fermerMenu = function () {
      zoneNav.classList.remove('ouvert');
      btnMenu.setAttribute('aria-expanded', 'false');
    };
    btnMenu.addEventListener('click', function () {
      var ouvert = zoneNav.classList.toggle('ouvert');
      btnMenu.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    });
    zoneNav.querySelectorAll('a').forEach(function (lien) {
      lien.addEventListener('click', fermerMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && zoneNav.classList.contains('ouvert')) {
        fermerMenu();
        btnMenu.focus();
      }
    });
  }

  // 2. Apparition sobre des sections au défilement (une seule fois, désactivée si mouvement réduit)
  var mouvementReduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!mouvementReduit && 'IntersectionObserver' in window) {
    var sections = document.querySelectorAll('.rev-section');
    var hauteurVue = window.innerHeight || document.documentElement.clientHeight;
    var observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          entree.target.classList.add('visible');
          observateur.unobserve(entree.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

    // Filet de sécurité : une section déjà dépassée (saut par ancre, défilement très rapide) s'affiche quand même.
    var verifierSautees = function () {
      document.querySelectorAll('.rev-section.pret-anim:not(.visible)').forEach(function (sec) {
        if (sec.getBoundingClientRect().top < (window.innerHeight || 0)) {
          sec.classList.add('visible');
          observateur.unobserve(sec);
        }
      });
    };
    window.addEventListener('scroll', verifierSautees, { passive: true });
    window.addEventListener('hashchange', verifierSautees);

    sections.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      if (rect.top > hauteurVue * 0.94) {
        sec.classList.add('pret-anim');
        observateur.observe(sec);
      }
    });
  }

  // 3. Validation accessible du formulaire de contact et envoi Formspree
  var form = document.getElementById('form-contact');
  var msgGlobal = document.getElementById('message-form');
  if (!form) { return; }

  var regles = [
    { id: 'nom', errId: 'err-nom', msg: 'Veuillez indiquer votre nom.' },
    { id: 'coordonnee', errId: 'err-coordonnee', msg: 'Veuillez indiquer votre téléphone ou votre courriel.' },
    { id: 'ville', errId: 'err-ville', msg: 'Veuillez indiquer votre ville.' },
    { id: 'probleme', errId: 'err-probleme', msg: 'Veuillez décrire brièvement votre problème.' },
    { id: 'consentement', errId: 'err-consentement', msg: 'Veuillez cocher cette case pour que je puisse vous répondre.', caseACocher: true }
  ];

  function validerChamp(r) {
    var el = document.getElementById(r.id);
    var err = document.getElementById(r.errId);
    if (!el || !err) { return true; }
    var ok = r.caseACocher ? el.checked : el.value.trim().length > 0;
    if (!ok) {
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', r.errId);
      err.textContent = r.msg;
      return false;
    }
    el.removeAttribute('aria-invalid');
    err.textContent = '';
    return true;
  }

  regles.forEach(function (r) {
    var el = document.getElementById(r.id);
    if (!el) { return; }
    var evt = r.caseACocher ? 'change' : 'input';
    el.addEventListener(evt, function () {
      if (el.getAttribute('aria-invalid') === 'true') { validerChamp(r); }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (msgGlobal) {
      msgGlobal.textContent = '';
      msgGlobal.className = 'message-envoi';
    }

    var premierEnErreur = null;
    regles.forEach(function (r) {
      if (!validerChamp(r) && !premierEnErreur) {
        premierEnErreur = document.getElementById(r.id);
      }
    });

    if (premierEnErreur) {
      premierEnErreur.focus();
      return;
    }

    var potMiel = form.querySelector('input[name="_gotcha"]');
    if (potMiel && potMiel.value) { return; }

    var btnSubmit = form.querySelector('button[type="submit"]');
    var texteInitial = btnSubmit ? btnSubmit.textContent : '';
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.textContent = 'Envoi en cours…';
    }

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    })
      .then(function (rep) {
        if (rep.ok) {
          form.reset();
          if (msgGlobal) {
            msgGlobal.className = 'message-envoi ok';
            msgGlobal.textContent = 'Merci ! Votre message est envoyé. Je vous réponds rapidement.';
          }
        } else {
          throw new Error('HTTP ' + rep.status);
        }
      })
      .catch(function () {
        if (msgGlobal) {
          msgGlobal.className = 'message-envoi erreur';
          msgGlobal.textContent = 'L’envoi n’a pas fonctionné. Appelez-moi au (418) 814-2001 ou écrivez à daouda.sow@pouloti.com.';
        }
      })
      .finally(function () {
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.textContent = texteInitial;
        }
      });
  });
})();
