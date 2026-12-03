let href = window.location.href;

// Redirection quand on annule un tag, la page /liste n'existe pas
if (href == window.origin + "/actualites/liste") {
    window.location.replace(window.origin + "/actualites");
}

let url = new URL(href);

let parts = url.pathname.split("/actualites/");
let slug = parts[1] ?? null;

let page = url.searchParams.get("page") ?? "0";

// Mise à jour du fil d'ariane
function updateBreadcrumb(newLabel) {
    const ol = document.querySelector(".fr-breadcrumb__list");
    if (!ol) return;
    const items = Array.from(ol.children);
    let idx = items.findIndex((li) => li.textContent.trim() === "Actualités");
    if (idx === -1) {
        idx = items.findIndex((li) => li.textContent.trim().includes("Actualités"));
    }
    if (idx === -1) return;

    // Remplace le segment 'Actualités' par le lien vers la page d'accueil des actualités
    items[idx].innerHTML = '<a class="fr-breadcrumb__link" href="/actualites">Actualités</a>';

    // Ajoute un nouveau segment pour la page courante
    const newLi = document.createElement("li");
    newLi.innerHTML = '<a class="fr-breadcrumb__link" aria-current="page">' + newLabel + "</a>";
    ol.appendChild(newLi);
}

function updateTitle(pageTitle) {
    const titleElement = document.querySelector("title");
    titleElement.textContent = pageTitle + " | cartes.gouv.fr";
}

function getDocumentTitle() {
    let documentTitle = "Actualités";

    let titre = document.getElementsByTagName("h1")[0].innerText;

    if(titre != "Actualités") {
        documentTitle = titre + " | Actualités";
    } else {
        if(document.getElementsByClassName("fr-tag--dismiss").length) {
            let tag = document.getElementsByClassName("fr-tag--dismiss")[0].innerText;
            documentTitle += " (thématique " + tag + ")"; 
        }
        if(document.querySelector(".fr-pagination__link[aria-current^='page']")) {
            documentTitle += " - " + document.querySelector(".fr-pagination__link[aria-current^='page']").title;
        }
    }
    return documentTitle;
}

// Récupération et insertion du contenu
function fetchAndInsert(path) {
    fetch(path, {
        method: "GET",
        headers: {
            "X-Requested-With": "XMLHttpRequest",
        },
    }).then(async function (res) {
        if (res.ok) {
            let result = await res.text();

            const tmp = document.createElement("div");
            tmp.innerHTML = result;

            // Modifie tous les liens absolus sortants pour ouvrir une nouvelle fenêtre
            tmp.querySelectorAll("a[href]").forEach(function (a) {
                const href = a.getAttribute("href") || "";
                if (/^https?:\/\//i.test(href)) {
                    a.setAttribute("target", "_blank");
                    let rel = a.getAttribute("rel") || "";
                    if (!/\bnoopener\b/i.test(rel)) rel = (rel + " noopener").trim();
                    if (!/\bnoreferrer\b/i.test(rel)) rel = (rel + " noreferrer").trim();
                    a.setAttribute("rel", rel);

                    const suffix = " - ouvre une nouvelle fenêtre";
                    const existingTitle = a.getAttribute("title");
                    const baseTitle = existingTitle ? existingTitle.replace(suffix, "") : a.textContent.trim();
                    if (!baseTitle.endsWith(suffix)) {
                        a.setAttribute("title", baseTitle + suffix);
                    }
                }
            });

            // Insère le contenu
            document.getElementById("actualites-container").innerHTML = result;

            // Met à jour le fil d'ariane si le h1 n'est pas "Actualités", ajoute le bouton "Suivre par RSS" si le titre est "Actualités"
            let label = null;
            const h1 = document.querySelector("h1");
            if (h1) label = h1.textContent.trim();

            if (label && label !== "Actualités") {
                updateBreadcrumb(label);
            } else if(label){
                h1.outerHTML = "<h1> Actualités <span class='rss-actualites-btn'><a href='/rss/actualites.json' target='_blank' rel='noreferrer' title='Suivre les actualités par RSS - ouvre une nouvelle fenêtre' id='fr-button-:r2m:' class='fr-btn fr-btn--secondary fr-btn--icon-left fr-mb-2w' data-fr-js-button-actionee='true'> Suivre par RSS </a></span></h1>";
                
            }
            updateTitle(getDocumentTitle());

            

        } else {
            // Redirige vers la page d'accueil des actualités si le contenu n'est pas trouvé
            // => Jamais de 404 sur les actus
            // En évitant une boucle de redirection si la liste des actus est réellement indisponible
            const currentPath = window.location.pathname.replace(/\/$/, "");
            if (currentPath === "/actualites") {
                const container = document.getElementById("actualites-container");
                if (container) {
                    container.innerHTML =
                        '<div class="fr-callout fr-callout--error">Le contenu est temporairement indisponible. Veuillez réessayer plus tard.</div>';
                }
            } else {
                window.location.replace(window.origin + "/actualites");
            }
        }

         //event matomo
            window._paq.push(["setDocumentTitle", "[Edito] " + getDocumentTitle()]);
            window._paq.push(["setDoNotTrack", true]);
            window._paq.push(['trackPageView']);
            window._paq.push(['enableLinkTracking']);
    });
}

if (slug === "" || slug === null) {
    // liste des actualités
    //fetchAndInsert(window.origin + "/files/articles/list/" + page + ".html");
    fetchAndInsert("https://cartes.gouv.fr/files/articles/list/" + page + ".html");
} else if (slug.startsWith("liste/")) {
    // page tag
    let tag = slug.replace("liste/", "");
    //fetchAndInsert(window.origin + "/files/articles/list/tags/" + tag + "/" + page + ".html");
    fetchAndInsert("https://cartes.gouv.fr/files/articles/list/tags/" + tag + "/" + page + ".html");
} else {
    // page article
    //fetchAndInsert(window.origin + "/files/articles/" + slug + ".html");
    fetchAndInsert("https://cartes.gouv.fr/files/articles/" + slug + ".html");
}
