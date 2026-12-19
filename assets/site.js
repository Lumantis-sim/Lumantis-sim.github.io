/* Lumantis : scripts communs à toutes les pages.
   Chaque bloc ne s'active que si les éléments qu'il pilote existent.
   Les libellés suivent l'attribut lang de la page. */
(function () {
    'use strict';

    var EN = (document.documentElement.lang || 'fr').slice(0, 2) === 'en';
    var M = EN ? {
        ouvrirMenu: 'Open menu', fermerMenu: 'Close menu',
        copier: 'Copy', copiee: 'Copied', copieFaite: 'E-mail address copied.', invite: 'E-mail address:',
        agrandir: 'Enlarge the figure', fermer: 'Close', visionneuse: 'Enlarged figure',
        plusDe: 'above', moinsDe: 'below',
        ete: 'Summer', hiver: 'Winter',
        tropFroid: 'too cold', tropChaud: 'too warm', dansPlage: 'within the 19–25 °C range',
        descEte: 'Vertical section of the room in summer: the cold air jet supplied at high level drops towards the floor, warm air stays under the roof.',
        descHiver: 'Vertical section of the room in winter: the warm air supplied at high level stays under the roof, the air is cooler near the floor.'
    } : {
        ouvrirMenu: 'Ouvrir le menu', fermerMenu: 'Fermer le menu',
        copier: 'Copier', copiee: 'Copiée', copieFaite: 'Adresse e-mail copiée.', invite: 'Adresse e-mail :',
        agrandir: "Agrandir la figure", fermer: 'Fermer', visionneuse: 'Figure agrandie',
        plusDe: 'plus de', moinsDe: 'moins de',
        ete: 'Été', hiver: 'Hiver',
        tropFroid: 'trop froid', tropChaud: 'trop chaud', dansPlage: 'dans la plage 19–25 °C',
        descEte: "Coupe verticale du local en été : le jet d'air froid soufflé en hauteur plonge vers le sol, l'air chaud reste sous la toiture.",
        descHiver: "Coupe verticale du local en hiver : l'air chaud soufflé en hauteur reste sous la toiture, l'air est plus frais près du sol."
    };
    function nb(v, n) { return EN ? v.toFixed(n) : v.toFixed(n).replace('.', ','); }
    var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* --- Menu mobile ------------------------------------------------------- */
    var boutonMenu = document.getElementById('boutonMenu');
    var menu = document.getElementById('menuMobile');
    if (boutonMenu && menu) {
        var ouvrirMenu = function (ouvert) {
            menu.classList.toggle('ouvert', ouvert);
            boutonMenu.setAttribute('aria-expanded', String(ouvert));
            boutonMenu.setAttribute('aria-label', ouvert ? M.fermerMenu : M.ouvrirMenu);
        };
        boutonMenu.addEventListener('click', function () {
            ouvrirMenu(boutonMenu.getAttribute('aria-expanded') !== 'true');
        });
        menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') ouvrirMenu(false); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && boutonMenu.getAttribute('aria-expanded') === 'true') {
                ouvrirMenu(false); boutonMenu.focus();
            }
        });
        window.addEventListener('resize', function () { if (window.innerWidth > 920) ouvrirMenu(false); });
    }

    /* --- Lien de navigation de la section visible -------------------------- */
    var liens = document.querySelectorAll('.navigation [data-section]');
    if (liens.length && 'IntersectionObserver' in window) {
        var observateur = new IntersectionObserver(function (entrees) {
            entrees.forEach(function (entree) {
                if (!entree.isIntersecting) return;
                liens.forEach(function (lien) {
                    lien.classList.toggle('actif', lien.getAttribute('href') === '#' + entree.target.id);
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        document.querySelectorAll('main section[id]').forEach(function (s) { observateur.observe(s); });
    }

    /* --- Copier l'adresse e-mail ------------------------------------------- */
    var copier = document.getElementById('copier');
    var adresse = document.getElementById('adresse');
    var statut = document.getElementById('copieStatut');
    if (copier && adresse) {
        copier.addEventListener('click', function () {
            var texte = adresse.textContent.trim();
            function ok() {
                copier.textContent = M.copiee;
                copier.classList.add('fait');
                if (statut) statut.textContent = M.copieFaite;
                setTimeout(function () { copier.textContent = M.copier; copier.classList.remove('fait'); }, 1800);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(texte).then(ok, function () { window.prompt(M.invite, texte); });
            } else {
                window.prompt(M.invite, texte);
            }
        });
    }

    /* --- Index des prestations ------------------------------------------------
       Grand écran : une fiche toujours ouverte, à droite de l'index.
       Téléphone : tout est replié au départ, chaque sujet s'ouvre sur place. */
    var explorateur = document.querySelector('.explorateur');
    if (explorateur) {
        var sujets = Array.prototype.slice.call(explorateur.querySelectorAll('.sujet button'));
        var large = window.matchMedia('(min-width: 860px)');
        var ouvrirSujet = function (b, ouvert) {
            b.setAttribute('aria-expanded', String(ouvert));
            document.getElementById(b.getAttribute('aria-controls')).hidden = !ouvert;
        };
        var ajuster = function () {
            var ouverts = sujets.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; });
            var garde = large.matches ? (ouverts[0] || sujets[0]) : null;
            sujets.forEach(function (b) { ouvrirSujet(b, b === garde); });
        };
        sujets.forEach(function (b) {
            b.addEventListener('click', function () {
                if (large.matches) sujets.forEach(function (x) { ouvrirSujet(x, x === b); });
                else ouvrirSujet(b, b.getAttribute('aria-expanded') !== 'true');
            });
        });
        ajuster();
        large.addEventListener('change', ajuster);
        explorateur.classList.add('pret');
    }

    /* --- Onglets ----------------------------------------------------------- */
    document.querySelectorAll('[role="tablist"]').forEach(function (liste) {
        var onglets = Array.prototype.slice.call(liste.querySelectorAll('[role="tab"]'));
        function choisir(onglet, donnerFocus) {
            onglets.forEach(function (o) {
                var actif = o === onglet;
                o.setAttribute('aria-selected', String(actif));
                o.tabIndex = actif ? 0 : -1;
                var panneau = document.getElementById(o.getAttribute('aria-controls'));
                if (!panneau) return;
                panneau.hidden = !actif;
                if (!actif) panneau.querySelectorAll('video').forEach(function (v) { v.pause(); });
            });
            if (donnerFocus) onglet.focus();
        }
        onglets.forEach(function (onglet, i) {
            onglet.addEventListener('click', function () { choisir(onglet, false); });
            onglet.addEventListener('keydown', function (e) {
                var j = null;
                if (e.key === 'ArrowRight') j = (i + 1) % onglets.length;
                else if (e.key === 'ArrowLeft') j = (i - 1 + onglets.length) % onglets.length;
                else if (e.key === 'Home') j = 0;
                else if (e.key === 'End') j = onglets.length - 1;
                if (j !== null) { e.preventDefault(); choisir(onglets[j], true); }
            });
        });
    });

    /* --- Images des projets ------------------------------------------------- */
    document.querySelectorAll('[data-vues]').forEach(function (bloc) {
        var image = bloc.querySelector('.projet-image img');
        var source = bloc.querySelector('.projet-image source');
        var boutons = bloc.querySelectorAll('.vues button');
        boutons.forEach(function (b) {
            b.addEventListener('click', function () {
                if (source) {
                    source.srcset = b.getAttribute('data-srcset-v') || b.getAttribute('data-srcset') || b.getAttribute('data-src');
                    if (b.hasAttribute('data-wv')) { source.setAttribute('width', b.getAttribute('data-wv')); source.setAttribute('height', b.getAttribute('data-hv')); }
                }
                if (b.hasAttribute('data-srcset')) image.srcset = b.getAttribute('data-srcset');
                else image.removeAttribute('srcset');
                image.src = b.getAttribute('data-src');
                image.alt = b.getAttribute('data-alt');
                if (b.hasAttribute('data-w')) { image.width = +b.getAttribute('data-w'); image.height = +b.getAttribute('data-h'); }
                image.parentNode.classList.toggle('entier', b.hasAttribute('data-entier'));
                boutons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            });
        });
    });

    /* --- Visionneuse : agrandit les figures de tout le site ------------------
       Sans JavaScript, le lien ouvre l'image dans un nouvel onglet. */
    if (typeof HTMLDialogElement === 'function' && HTMLDialogElement.prototype.showModal) {
        var dlg = null, dImg = null, dLeg = null, origine = null;
        function construire() {
            dlg = document.createElement('dialog');
            dlg.className = 'visionneuse';
            dlg.setAttribute('aria-label', M.visionneuse);
            var corps = document.createElement('div');
            corps.className = 'visionneuse-corps';
            dImg = document.createElement('img');
            dImg.alt = '';
            dLeg = document.createElement('p');
            dLeg.className = 'visionneuse-legende';
            var fermer = document.createElement('button');
            fermer.type = 'button';
            fermer.className = 'visionneuse-fermer';
            fermer.textContent = M.fermer;
            fermer.addEventListener('click', function () { dlg.close(); });
            var pied = document.createElement('div');
            pied.className = 'visionneuse-pied';
            pied.appendChild(dLeg);
            pied.appendChild(fermer);
            corps.appendChild(dImg);
            corps.appendChild(pied);
            dlg.appendChild(corps);
            dlg.addEventListener('close', function () { if (origine) origine.focus(); });
            dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
            document.body.appendChild(dlg);
        }
        document.querySelectorAll('a.planche-cadre').forEach(function (lien) {
            lien.setAttribute('title', M.agrandir);
            lien.addEventListener('click', function (e) {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                var img = lien.querySelector('img');
                if (!img) return;
                e.preventDefault();
                if (!dlg) construire();
                origine = lien;
                /* Sur téléphone, la version verticale de la figure, si elle existe. */
                var haute = lien.getAttribute('data-agrandi-v');
                dImg.src = haute && window.matchMedia('(max-width: 699px)').matches ? haute : lien.getAttribute('href');
                dImg.alt = img.getAttribute('alt') || '';
                var fig = lien.closest('figure');
                var cap = fig ? fig.querySelector('figcaption') : null;
                dLeg.textContent = cap ? cap.textContent.trim() : (img.getAttribute('alt') || '');
                dlg.showModal();
            });
        });
    }

    /* --- Sonde virtuelle ------------------------------------------------------
       Grilles de 0,1 m (120 x 45 cellules, ligne 0 au sol), températures en
       dixièmes de degré à partir de 10 °C, encodées en base64. */
    var champ = document.getElementById('champ');
    var donnees = document.getElementById('donnees-coupe');
    if (!champ || !donnees) return;
    var d = JSON.parse(donnees.textContent);
    function decoder(b64) {
        var s = atob(b64), t = new Float32Array(s.length);
        for (var i = 0; i < s.length; i++) t[i] = d.t0 + s.charCodeAt(i) * d.pas;
        return t;
    }
    var grilles = { ete: decoder(d.grilles.ete), hiver: decoder(d.grilles.hiver) };
    var descriptions = { ete: M.descEte, hiver: M.descHiver };
    var noms = { ete: M.ete, hiver: M.hiver };
    var viseur = document.getElementById('viseur');
    var lecture = document.getElementById('lecture');
    var lectureT = document.getElementById('lectureT');
    var lecturePos = document.getElementById('lecturePos');
    var lectureEtat = document.getElementById('lectureEtat');
    var annonce = document.getElementById('sondeAnnonce');
    var boutonsSaison = document.querySelectorAll('.saisons button');
    var saison = 'ete';
    var px = 3.0, pz = 3.05;
    var anim = null;

    function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function temperature(x, z) {
        var fx = x / (d.lx / d.nx) - 0.5, fz = z / (d.lz / d.nz) - 0.5;
        var i0 = borne(Math.floor(fx), 0, d.nx - 1), k0 = borne(Math.floor(fz), 0, d.nz - 1);
        var i1 = Math.min(d.nx - 1, i0 + 1), k1 = Math.min(d.nz - 1, k0 + 1);
        var ax = borne(fx - i0, 0, 1), az = borne(fz - k0, 0, 1);
        var g = grilles[saison];
        function v(i, k) { return g[k * d.nx + i]; }
        return (1 - az) * ((1 - ax) * v(i0, k0) + ax * v(i1, k0)) + az * ((1 - ax) * v(i0, k1) + ax * v(i1, k1));
    }
    function texteTemperature(t) {
        if (t >= 29) return '> 29 °C';
        if (t < 15) return '< 15 °C';
        var r = Math.round(t * 2) / 2;
        return (r % 1 === 0 ? r.toFixed(0) : nb(r, 1)) + ' °C';
    }
    function etat(t) {
        if (t < 19) return ['etat-froid', M.tropFroid];
        if (t > 25) return ['etat-chaud', M.tropChaud];
        return ['etat-ok', M.dansPlage];
    }
    function position(x, z) {
        return EN ? nb(x, 1) + ' m from the supply, ' + nb(z, 1) + ' m above the floor'
                  : 'à ' + nb(x, 1) + ' m du soufflage, ' + nb(z, 1) + ' m du sol';
    }

    function placer(x, z, annoncer) {
        px = borne(x, 0.05, d.lx - 0.05);
        pz = borne(z, 0.05, d.lz - 0.05);
        var w = champ.clientWidth, h = champ.clientHeight;
        var gauche = px / d.lx * w, haut = (1 - pz / d.lz) * h;
        viseur.style.left = gauche + 'px';
        viseur.style.top = haut + 'px';
        var t = temperature(px, pz), e = etat(t);
        lectureT.textContent = texteTemperature(t);
        lecturePos.textContent = position(px, pz);
        lectureEtat.className = 'lecture-etat ' + e[0];
        lectureEtat.textContent = e[1];
        if (getComputedStyle(lecture).position === 'absolute') {
            var lw = lecture.offsetWidth, lh = lecture.offsetHeight;
            var lx = gauche + 18;
            if (lx + lw > w - 4) lx = gauche - 18 - lw;
            lx = lw + 8 > w ? 4 : borne(lx, 4, w - lw - 4);
            var ly = borne(haut - lh / 2, 6, h - lh - 6);
            lecture.style.left = lx + 'px';
            lecture.style.top = ly + 'px';
        } else {
            lecture.style.left = '';
            lecture.style.top = '';
        }
        if (annoncer && annonce) {
            annonce.textContent = noms[saison] + ', ' + lecturePos.textContent + ' : ' +
                texteTemperature(t).replace('>', M.plusDe).replace('<', M.moinsDe) + ', ' + e[1] + '.';
        }
    }

    var interagi = false;
    function arreterAnimation() {
        interagi = true;
        if (anim) { cancelAnimationFrame(anim); anim = null; }
    }
    function depuisPointeur(e) {
        var r = champ.getBoundingClientRect();
        placer((e.clientX - r.left) / r.width * d.lx, (1 - (e.clientY - r.top) / r.height) * d.lz, false);
    }
    champ.addEventListener('pointerdown', function (e) { arreterAnimation(); depuisPointeur(e); });
    champ.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse' || e.buttons) { arreterAnimation(); depuisPointeur(e); }
    });
    champ.addEventListener('keydown', function (e) {
        var pas = e.shiftKey ? 0.5 : 0.1, x = px, z = pz;
        if (e.key === 'ArrowLeft') x -= pas;
        else if (e.key === 'ArrowRight') x += pas;
        else if (e.key === 'ArrowUp') z += pas;
        else if (e.key === 'ArrowDown') z -= pas;
        else return;
        e.preventDefault();
        arreterAnimation();
        placer(x, z, true);
    });
    boutonsSaison.forEach(function (b) {
        b.addEventListener('click', function () {
            saison = b.getAttribute('data-saison');
            boutonsSaison.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            champ.querySelectorAll('img[data-saison]').forEach(function (img) {
                img.hidden = img.getAttribute('data-saison') !== saison;
            });
            champ.setAttribute('aria-label', descriptions[saison]);
            placer(px, pz, document.activeElement === champ);
        });
    });
    window.addEventListener('resize', function () { placer(px, pz, false); });

    if (reduit) {
        placer(3.0, 3.05, false);
    } else {
        placer(3.0, 0.3, false);
        var debut = null, duree = 2400, z0 = 0.3, z1 = 3.05;
        var lancer = function () {
            anim = requestAnimationFrame(function etapeAnim(t) {
                if (debut === null) debut = t;
                var u = Math.min(1, (t - debut) / duree);
                var e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
                placer(3.0, z0 + (z1 - z0) * e, false);
                anim = u < 1 ? requestAnimationFrame(etapeAnim) : null;
            });
        };
        setTimeout(function () { if (!interagi) lancer(); }, 700);
    }
})();
