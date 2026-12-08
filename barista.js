const rezeptbuch = {
    Espresso: { wasser: 50, bohnen: 10, },
    Kaffee: { wasser: 150, bohnen: 15, },
    Cappuccino: { wasser: 100, bohnen: 10, milch: 100, zucker: 50, },
    Tee: { wasser: 250, },
};

const bestaende = { wasser: 500, bohnen: 150, milch: 1000, zucker: 100 };
const maximum = { wasser: 500, bohnen: 150, milch: 1000, zucker: 100 };
const namen = { wasser: "Wasser", bohnen: "Bohnen", milch: "Milch", zucker: "Zucker" };

let temperatur = 20;
let auswahl = "";
let tassen = 0;
let statusMeldung = "System bereit";
let istFehler = false;
const reinigungsLimit = 10;

let heizInterval = null;
let abkuehlInterval = null;
let abkuehlTimeout = null;
let bruehTimeout = null;
let zielTemparatur = 90;
let zielAbkühlTemp = 20;

const statusAnzeige = document.querySelector("#status");
const temperaturAnzege = document.querySelector("#anzeige-temperatur");
const temperaturAnzeige = document.querySelector("#anzeige-temperatur");
const reinigungAnzeige = document.querySelector("#anzeige-reinigung");
const displayBox = document.querySelector(".display");
const formular = document.querySelector(".steuerung");
const heizenKnopf = document.querySelector("#btn-heizen");
const reinigenKnopf = document.querySelector("#btn-reinigen");
const startKnopf = document.querySelector("#btn-start");
const ausKnopf = document.querySelector("#btn-aus");
const abkuehlenBtn = document.querySelector("#btn-abkühlen");
const getraenkeKnoepfe = document.querySelectorAll(".auswahl button");
const vorratZeilen = document.querySelectorAll(".vorrat");

// =============== ALT + NEU: HILFSFUNKTIONEN ===============

function alleVorgaengeStoppen() {
    clearInterval(heizInterval); heizInterval = null;
    clearInterval(abkuehlInterval); abkuehlInterval = null;
    clearTimeout(abkuehlTimeout); abkuehlTimeout = null;
    clearTimeout(bruehTimeout); bruehTimeout = null;
}

function vorratWert(input) {
    const wert = Number(input);
    return Number.isFinite(wert) ? wert : 0;
}

function vorraetePruefen() {
    if (!auswahl || !rezeptbuch[auswahl]) {
        return false;
    }
    const rezept = rezeptbuch[auswahl];
    let allesOk = true;
    for (const zutat in rezept) {
        if (bestaende[zutat] < rezept[zutat]) {
            allesOk = false;
        }
    }
    if (!allesOk) {
        let fehlendeZutat = "";
        for (const zutat in rezept) {
            if (bestaende[zutat] < rezept[zutat]) {
                fehlendeZutat = namen[zutat];
                break;
            }
        }
        meldung("FEHLER: nicht genügend " + fehlendeZutat, true);
    }
    return allesOk;
}

function tempPruefen() {
    return temperatur >= zielTemparatur;
}

function maschieneSauber() {
    return tassen < reinigungsLimit;
}

function systemBereit() {
    const bereit = maschieneSauber() && tempPruefen();
    meldung(bereit ? "System bereit" : "System nicht bereit", false);
    anzeigen();
    return bereit;
}

function auswahlLoeschen() {
    getraenkeKnoepfe.forEach((el) => {
        el.classList.remove("aktiv");
    });
}

function getraenkGewaehlt(event) {
    const knopf = event.currentTarget;
    auswahlLoeschen();
    knopf.classList.add("aktiv");
    auswahl = knopf.value;

    if (!rezeptbuch[auswahl]) {
        auswahlLoeschen();
        auswahl = "";
        meldung("Getränk unbekannt", true);
        anzeigen();
        return;
    }
    if (!vorraetePruefen()) {
        auswahlLoeschen();
        meldung("Vorräte reichen nicht für " + auswahl, true);
        anzeigen();
        return;
    }
    if (!tempPruefen()) {
        auswahlLoeschen();
        meldung("Wasser zu kalt! Bitte erhitzen", false);
        anzeigen();
        return;
    }

    meldung("Getränk: " + auswahl, false);
    anzeigen();
};

getraenkeKnoepfe.forEach((knopf) => {
    knopf.addEventListener("click", getraenkGewaehlt);
});

function vorraeteAnzeigen() {
    vorratZeilen.forEach((zeile) => {
        const zutat = zeile.dataset.ressource;
        const stand = bestaende[zutat];
        const hoechst = maximum[zutat];

        zeile.querySelector("progress").max = hoechst;
        zeile.querySelector("progress").value = stand;
        zeile.querySelector("small").textContent = `${stand} / ${hoechst}`;
    });
};

function meldung(text, fehler) {
    statusMeldung = text;
    istFehler = fehler;
};

function anzeigen() {
    statusAnzeige.textContent = statusMeldung;
    displayBox.classList.toggle("fehler", istFehler);
    temperaturAnzeige.textContent = temperatur + "°";
    reinigungAnzeige.textContent = (reinigungsLimit - tassen) + " Tassen";
    startKnopf.disabled = temperatur < zielTemparatur;
    vorraeteAnzeigen();
};

// =============== ALT + NEU: HEIZEN / ABKUEHLEN / AUSSCHALTEN ===============

function heizen() {
    auswahlLoeschen();
    auswahl = "";
    alleVorgaengeStoppen();
    meldung("Heizen...", false);

    heizInterval = setInterval(() => {
        temperatur += 10;
        
        temperaturAnzeige.textContent = temperatur + "°";
        if (tempPruefen()) {
            clearInterval(heizInterval);
            heizInterval = null;
            systemBereit();
        }
    }, 500);
    anzeigen();
};


function ausschalten() {
    alleVorgaengeStoppen();

    temperatur = 0;
    auswahl = "";
    auswahlLoeschen();
    meldung("Maschiene ausgeschaltet", false);
    anzeigen();
};

heizenKnopf.addEventListener("click", heizen);
ausKnopf.addEventListener("click", ausschalten);
formular.addEventListener("submit", (e) => {e.preventDefault();});

// =============== NEU + ALT: STARTEN ===============

function starten() {
    if (!auswahl || !rezeptbuch[auswahl]) {
        meldung("Bitte Getränk wählen", true);
    } else if (!tempPruefen()) {
        meldung("Wasser zu kalt! Bitte erhitzen", true);
    } else if (tassen >= reinigungsLimit) {
        meldung("Reinigung nötig!", true);
    } else if (!vorraetePruefen()) {
        // FEHLER: nicht genügend …  ->  wird in vorraetePruefen gesetzt
    } else {
        zubereiten();
    }
    anzeigen();
};

startKnopf.addEventListener("click", starten);

// =============== ALT + NEU: BRUEHEN (ZUBEREITEN) ===============

function abkuehlen() {
    alleVorgaengeStoppen()
    
    abkuehlInterval = setInterval(() => {
        if(temperatur > zielAbkühlTemp) {
            temperatur -= 5;
            temperaturAnzeige.textContent = temperatur + "°";
            meldung("Abkühlen...", false);
            anzeigen();
        }else if (temperatur <= zielAbkühlTemp) {
            clearInterval(abkuehlInterval);
            abkuehlInterval = null;
            meldung("System bereit", false);
            anzeigen();
        }
    }, 1000);
    
}

function zubereiten() {
    const rezept = rezeptbuch[auswahl];
    let genug = true;
    let fehlendeZutat = ""
    alleVorgaengeStoppen();

    const schritte = [
        { text: "Wasser wird erhitzt...", delay: 3000 },
        { text: "Brühvorgang läuft...", delay: 5000 },
        { text: "Tasse wird vorbereitet...", delay: 2000 },
        { text: auswahl + " ist fertig! Bitte Getränk entnehmen", delay: 1000 },
    ];
    let schritt = 0;

    for (const zutat in rezept) {
        if (bestaende[zutat] < rezept[zutat]) {
              genug = false;
              fehlendeZutat = namen[zutat];
              break;
        }
    }

    if (genug) {
        for (const zutat in rezept) {
              bestaende[zutat] -= rezept[zutat];
        }
        
        function nextStep() {
            if (schritt < schritte.length) {
                const aktueller = schritte[schritt];
                meldung(aktueller.text, false);
                anzeigen();
                schritt++;
                bruehTimeout = setTimeout(nextStep, aktueller.delay);
            } else {
                systemBereit();
                abkuehlTimeout = setTimeout(() => {
                    abkuehlTimeout = null;
                    abkuehlen();
                }, 1000);
            }
        }
        tassen++;
        auswahl = "";
        auswahlLoeschen();
        nextStep();
    }else if (!genug) {
        meldung("FEHLER: nicht genügend " + fehlendeZutat, true);
    }
};

// =============== NEU: REINIGEN / VORRAT NACHFÜLLEN ===============

function reinigen() {
    tassen = 0;
    auswahl = "";
    auswahlLoeschen();
    meldung("Maschiene gereinigt", false);
    anzeigen();
};

reinigenKnopf.addEventListener("click", reinigen);

function fuellen(name) {
    auswahl = "";
    auswahlLoeschen();
    bestaende[name] = maximum[name];
    meldung(namen[name] + " wurde aufgefüllt", false);
    anzeigen();
};

vorratZeilen.forEach((zeile) => {
    const knopf = zeile.querySelector("button");
    knopf.addEventListener("click", () => {
        fuellen(zeile.dataset.ressource);
    });
});

// =============== INITIALISIERUNG ===============

anzeigen();