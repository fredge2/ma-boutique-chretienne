document.addEventListener("DOMContentLoaded", () => {
  const CLE_STOCKAGE = "mbc_panier_v1";

  // 1. Chargement et sauvegarde du panier persistant entre les pages
  function chargerPanier() {
    try {
      const donnees = localStorage.getItem(CLE_STOCKAGE);
      return donnees ? JSON.parse(donnees) : [];
    } catch {
      return [];
    }
  }

  function sauvegarderPanier(panier) {
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(panier));
    } catch {
      // Ignore si le stockage local est bloqué
    }
  }

  let panier = chargerPanier();

  // Gestion des retours après envoi d'un formulaire Netlify
  const paramsUrl = new URLSearchParams(window.location.search);
  const zoneConfirmation = document.getElementById("zone-confirmation");

  if (paramsUrl.get("commande") === "ok") {
    panier = [];
    sauvegarderPanier(panier);
    if (zoneConfirmation) {
      zoneConfirmation.innerHTML = `
        <div class="message-confirmation" role="status">
          Votre commande a bien été transmise. Nous vous recontactons très rapidement par e-mail pour confirmer les frais de port et l'expédition.
        </div>
      `;
    }
  }

  if (paramsUrl.get("message") === "envoye" && zoneConfirmation) {
    zoneConfirmation.innerHTML = `
      <div class="message-confirmation" role="status">
        Merci pour votre message. Nous vous répondrons dans les plus brefs délais.
      </div>
    `;
  }

  // 2. Menu mobile accessible
  const btnMenuMobile = document.getElementById("btn-menu-mobile");
  const navPrincipale = document.getElementById("nav-principale");

  if (btnMenuMobile && navPrincipale) {
    btnMenuMobile.addEventListener("click", () => {
      const estOuvert = navPrincipale.classList.toggle("ouvert");
      btnMenuMobile.setAttribute("aria-expanded", String(estOuvert));
    });
  }

  // 3. Tiroir latéral du panier (opérationnel sur toutes les pages)
  const tiroir = document.getElementById("tiroir-panier");
  const voile = document.getElementById("voile");
  const listeTiroir = document.getElementById("liste-panier");
  const compteurPanier = document.getElementById("compteur-panier");
  const totalTiroir = document.getElementById("total-panier");
  const boutonOuvrirPanier = document.getElementById("ouvrir-panier");
  const boutonFermerPanier = document.getElementById("fermer-panier");
  const annonceVocale = document.getElementById("annonce-panier");

  let dernierElementActif = null;

  function formaterPrix(valeur) {
    return `${valeur.toFixed(2).replace(".", ",")} €`;
  }

  function basculerPanier(ouvrir) {
    if (!tiroir || !voile) return;

    if (ouvrir) {
      dernierElementActif = document.activeElement;
      tiroir.classList.add("ouvert");
      voile.classList.add("actif");
      tiroir.setAttribute("aria-hidden", "false");
      if (boutonOuvrirPanier) {
        boutonOuvrirPanier.setAttribute("aria-expanded", "true");
      }
      if (boutonFermerPanier) {
        boutonFermerPanier.focus();
      }
    } else {
      tiroir.classList.remove("ouvert");
      voile.classList.remove("actif");
      tiroir.setAttribute("aria-hidden", "true");
      if (boutonOuvrirPanier) {
        boutonOuvrirPanier.setAttribute("aria-expanded", "false");
      }
      if (
        dernierElementActif &&
        typeof dernierElementActif.focus === "function"
      ) {
        dernierElementActif.focus();
      }
    }
  }

  if (boutonOuvrirPanier) {
    boutonOuvrirPanier.addEventListener("click", () => basculerPanier(true));
  }
  if (boutonFermerPanier) {
    boutonFermerPanier.addEventListener("click", () => basculerPanier(false));
  }
  if (voile) {
    voile.addEventListener("click", () => basculerPanier(false));
  }

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      tiroir &&
      tiroir.classList.contains("ouvert")
    ) {
      basculerPanier(false);
    }
  });

  // 4. Mise à jour synchronisée : Tiroir latéral + Page Panier (panier.html)
  function actualiserAffichagePanier() {
    const nbArticles = panier.reduce((somme, item) => somme + item.quantite, 0);
    const totalGeneral = panier.reduce(
      (somme, item) => somme + item.prix * item.quantite,
      0,
    );

    if (compteurPanier) {
      compteurPanier.textContent = String(nbArticles);
    }

    // Mise à jour du tiroir latéral
    if (listeTiroir && totalTiroir) {
      listeTiroir.innerHTML = "";
      if (panier.length === 0) {
        listeTiroir.innerHTML =
          "<li>Votre sélection est vide pour le moment.</li>";
      } else {
        panier.forEach((article, index) => {
          const sousTotal = article.prix * article.quantite;
          const li = document.createElement("li");
          li.innerHTML = `
            <span>
              <strong>${article.nom}</strong> (×${article.quantite})<br>
              <span>${formaterPrix(sousTotal)}</span>
            </span>
            <button type="button" class="supprimer-item" data-index="${index}" aria-label="Retirer ${article.nom}">
              Retirer
            </button>
          `;
          listeTiroir.appendChild(li);
        });
      }
      totalTiroir.textContent = formaterPrix(totalGeneral);
    }

    // Mise à jour de la page panier.html si présente
    const listePagePanier = document.getElementById("liste-panier-page");
    const totalPagePanier = document.getElementById("total-panier-page");
    const champDetailsNetlify = document.getElementById(
      "champ-details-commande",
    );
    const recapVisuelFormulaire = document.getElementById(
      "recap-visuel-commande",
    );
    const blocFormulaireCommande = document.getElementById(
      "bloc-formulaire-commande",
    );

    if (listePagePanier && totalPagePanier) {
      listePagePanier.innerHTML = "";

      if (panier.length === 0) {
        listePagePanier.innerHTML = `
          <li class="item-panier-page">
            <p>Votre panier est actuellement vide. Parcourez nos <a href="affiches.html">affiches</a> ou nos <a href="cadres.html">cadres</a> pour composer votre sélection.</p>
          </li>
        `;
        if (blocFormulaireCommande) {
          blocFormulaireCommande.style.display = "none";
        }
      } else {
        if (blocFormulaireCommande) {
          blocFormulaireCommande.style.display = "block";
        }

        panier.forEach((article, index) => {
          const sousTotal = article.prix * article.quantite;
          const li = document.createElement("li");
          li.className = "item-panier-page";
          li.innerHTML = `
            <div class="item-panier-infos">
              <strong>${article.nom}</strong>
              <span>Prix unitaire : ${formaterPrix(article.prix)} — Sous-total : ${formaterPrix(sousTotal)}</span>
            </div>
            <div class="controles-quantite">
              <button type="button" class="btn-qte" data-action="moins" data-index="${index}" aria-label="Diminuer la quantité de ${article.nom}">−</button>
              <span aria-label="Quantité">${article.quantite}</span>
              <button type="button" class="btn-qte" data-action="plus" data-index="${index}" aria-label="Augmenter la quantité de ${article.nom}">+</button>
              <button type="button" class="supprimer-item" data-index="${index}" aria-label="Supprimer ${article.nom} du panier">Supprimer</button>
            </div>
          `;
          listePagePanier.appendChild(li);
        });
      }

      totalPagePanier.textContent = formaterPrix(totalGeneral);

      // Génération du détail complet pour Netlify Forms
      const lignesDetails = panier.map(
        (a) =>
          `- ${a.nom} | Quantité : ${a.quantite} | Prix unitaire : ${formaterPrix(a.prix)} | Sous-total : ${formaterPrix(a.prix * a.quantite)}`,
      );
      const texteCompletCommande =
        lignesDetails.join("\n") +
        `\nTotal estimé (hors frais de port) : ${formaterPrix(totalGeneral)}`;

      if (champDetailsNetlify) {
        champDetailsNetlify.value = texteCompletCommande;
      }
      if (recapVisuelFormulaire) {
        recapVisuelFormulaire.textContent = texteCompletCommande;
      }
    }
  }

  // Ajout d'un produit depuis n'importe quelle page catalogue
  document.querySelectorAll(".btn-ajouter").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nom = btn.dataset.nom;
      const prix = parseFloat(btn.dataset.prix);
      const existant = panier.find((item) => item.nom === nom);

      if (existant) {
        existant.quantite += 1;
      } else {
        panier.push({ nom, prix, quantite: 1 });
      }

      sauvegarderPanier(panier);
      actualiserAffichagePanier();

      if (annonceVocale) {
        annonceVocale.textContent = `${nom} ajouté à votre panier.`;
      }

      basculerPanier(true);
    });
  });

  // Suppression depuis le tiroir latéral
  if (listeTiroir) {
    listeTiroir.addEventListener("click", (e) => {
      if (e.target.classList.contains("supprimer-item")) {
        const index = Number(e.target.dataset.index);
        panier.splice(index, 1);
        sauvegarderPanier(panier);
        actualiserAffichagePanier();
      }
    });
  }

  // Modification des quantités / suppression sur la page panier.html
  const listePagePanier = document.getElementById("liste-panier-page");
  if (listePagePanier) {
    listePagePanier.addEventListener("click", (e) => {
      const index = Number(e.target.dataset.index);
      if (Number.isNaN(index) || !panier[index]) return;

      if (e.target.dataset.action === "plus") {
        panier[index].quantite += 1;
      } else if (e.target.dataset.action === "moins") {
        if (panier[index].quantite > 1) {
          panier[index].quantite -= 1;
        } else {
          panier.splice(index, 1);
        }
      } else if (e.target.classList.contains("supprimer-item")) {
        panier.splice(index, 1);
      }

      sauvegarderPanier(panier);
      actualiserAffichagePanier();
    });
  }

  actualiserAffichagePanier();
});
