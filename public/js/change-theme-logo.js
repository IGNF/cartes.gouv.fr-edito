/**
 * Utilise le logo thème sombre si nécessaire
 */
(() => {
    const target = document.documentElement;

    const changeLogo = (theme) => {
        const headerLogo = document.querySelector(".fr-header__operator img");
        const footerLogo = document.querySelector(".fr-footer__brand .numerique-gouv")
        if (headerLogo) {
            if (theme === "dark") {
                headerLogo.srcset = headerLogo.srcset.replace("cartes-gouv-logo.svg", "cartes-gouv-logo-dark.svg");
            } else {
                headerLogo.srcset = headerLogo.srcset.replace("cartes-gouv-logo-dark.svg", "cartes-gouv-logo.svg");
            }
        }
        if (footerLogo) {
            if (theme === "dark") {
                footerLogo.srcset = footerLogo.srcset.replace("NUMERIQUE-GOUV_LOGO_PRIMAIRE_RVB.png", "NUMERIQUE-GOUV_LOGO_PRIMAIRE_NEGATIF_RVB.png");
            } else {
                footerLogo.srcset = footerLogo.srcset.replace("NUMERIQUE-GOUV_LOGO_PRIMAIRE_NEGATIF_RVB.png", "NUMERIQUE-GOUV_LOGO_PRIMAIRE_RVB.png");
            }
        }
    };

    const theme = target.getAttribute("data-fr-theme");
    // changement à l'ouverture de la page
    changeLogo(theme);

    // changement lors de l'utilisation du sélecteur de thème
    const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            if (mutation.type === "attributes" && mutation.attributeName === "data-fr-theme") {
                const newTheme = target.getAttribute("data-fr-theme");
                changeLogo(newTheme);
            }
        }
    });

    observer.observe(target, {
        attributes: true,
        attributeFilter: ["data-fr-theme"],
    });
})();
