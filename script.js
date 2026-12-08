// Image affichée si le fichier image est introuvable
const imageParDefaut =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">' +
    '<rect width="100%" height="100%" fill="#e0e0e0"/>' +
    '<text x="50%" y="50%" text-anchor="middle" fill="#888" font-size="20" ' +
    'font-family="Arial">Image indisponible</text></svg>'
  );

const produitsSecours = [
  { id: 1, nom: "Casque Bluetooth", prix: 59.9, categorie: "audio", stock: 12, image: "casque.jpg" },
  { id: 2, nom: "Clavier mécanique", prix: 89.0, categorie: "informatique", stock: 0, image: "clavier.jpg" },
  { id: 3, nom: "Souris sans fil", prix: 24.5, categorie: "informatique", stock: 30, image: "souris.jpg" }
];

async function chargerProduits() {
  try {
    const reponse = await fetch("produits.json");
    const donnees = await reponse.json();
    afficherCatalogue(donnees.produits);
  } catch (erreur) {
    console.warn("fetch() impossible, utilisation des données de secours :", erreur);
    afficherCatalogue(produitsSecours);
  }
}

function afficherCatalogue(produits) {
  const liste = document.getElementById("liste-produits");
  liste.innerHTML = "";

  produits.forEach(function (produit) {
    const enRupture = produit.stock === 0;

    const colonne = document.createElement("div");

    colonne.innerHTML = `
      <article class="card carte h-100 text-center">
        <img src="${produit.image}" class="card-img-top" alt="${produit.nom}"
             onerror="this.onerror=null; this.src='${imageParDefaut}'">
        <div class="card-body d-flex flex-column">
          <h2 class="card-title h5">${produit.nom}</h2>
          <p class="prix">${produit.prix.toFixed(2)} DT</p>
          ${enRupture ? '<span class="badge bg-danger mb-3 align-self-center">Rupture de stock</span>' : ""}
          <button class="btn btn-success mt-auto" ${enRupture ? "disabled" : ""}>Ajouter</button>
        </div>
      </article>
    `;

    // Bouton « Ajouter » actif uniquement si le produit est en stock
    const bouton = colonne.querySelector("button");
    if (!enRupture) {
      bouton.addEventListener("click", function () {
        ajouterAuPanier(produit, bouton);
      });
    }

    liste.appendChild(colonne);
  });
}

// Panier : liste de { produit, quantite }
let panier = [];

// Ajoute un produit au panier (dans la limite du stock) et donne un retour visuel
function ajouterAuPanier(produit, bouton) {
  const ligne = panier.find(function (l) { return l.produit.id === produit.id; });

  if (ligne) {
    if (ligne.quantite < produit.stock) {
      ligne.quantite++;
    }
  } else {
    panier.push({ produit: produit, quantite: 1 });
  }
  afficherPanier();

  bouton.textContent = "Ajouté ✓";
  setTimeout(function () {
    bouton.textContent = "Ajouter";
  }, 1000);
}

// Supprime complètement un article du panier
function supprimerDuPanier(idProduit) {
  panier = panier.filter(function (l) { return l.produit.id !== idProduit; });
  afficherPanier();
}

// Met à jour la liste du panier, le compteur et le total
function afficherPanier() {
  const liste = document.getElementById("liste-panier");
  liste.innerHTML = "";

  let total = 0;
  let nombreArticles = 0;

  if (panier.length === 0) {
    liste.innerHTML = '<li class="list-group-item text-muted">Votre panier est vide.</li>';
  }

  panier.forEach(function (ligne) {
    total += ligne.produit.prix * ligne.quantite;
    nombreArticles += ligne.quantite;

    const element = document.createElement("li");
    element.className = "list-group-item d-flex justify-content-between align-items-center";
    element.innerHTML = `
      <span>${ligne.produit.nom} × ${ligne.quantite}<br>
        <small>${(ligne.produit.prix * ligne.quantite).toFixed(2)} DT</small></span>
      <button class="btn btn-sm btn-outline-danger">Supprimer</button>
    `;
    element.querySelector("button").addEventListener("click", function () {
      supprimerDuPanier(ligne.produit.id);
    });
    liste.appendChild(element);
  });

  document.getElementById("compteur-panier").textContent = nombreArticles;
  document.getElementById("total-panier").textContent = total.toFixed(2);
}

// Formulaire de contact : message de confirmation (sans envoi réel)
document.getElementById("formulaire-contact").addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  document.getElementById("message-contact").textContent = "Merci ! Votre message a bien été envoyé.";
  evenement.target.reset();
});

afficherPanier();
chargerProduits();
