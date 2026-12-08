

/* =====================================================================
   BARISTA 2026 - VERSION 8: REGELN (ARBEITSVORLAGE)
   ---------------------------------------------------------------------
   ZIEL: Der Automat arbeitet nach seinen Regeln: Er prüft, ob er
         zubereiten darf, zieht Zutaten ab, zählt Tassen, lässt sich
         reinigen und nachfüllen.
   
   AUSGANGSLAGE: Ihr startet auf dem Stand von Version 6 (HTML/CSS sind 
                fertig vorbereitet, inkl. data-ressource im HTML und 
                .display.fehler im CSS). Jetzt baut ihr die komplette 
                Logik schrittweise selbst!
   ===================================================================== */

// Test, ob Datei richtig eingebunden ist
//console.log("Datei richtig eingebunden");


// =============== SCHRITT 1: DATEN ALS OBJEKTE & ZUSTAND ===============
// 1. Erstelle ein Objekt 'rezeptbuch' (const) für die vier Getränke:
//    - Espresso: 50 Wasser, 10 Bohnen
//    - Kaffee: 150 Wasser, 15 Bohnen
//    - Cappuccino: 100 Wasser, 10 Bohnen, 100 Milch, 50 Zucker
//    - Tee: 250 Wasser
const rezeptbuch = {
      Espresso: { wasser: 50, bohnen: 10, },
      Kaffee: { wasser: 150, bohnen: 15, },
      Cappuccino: { wasser: 100, bohnen: 10, milch: 100, zucker: 50, },
      Tee: { wasser: 250 },
};

// ####### TEST ########
// Zum Testen Kommentare entfernen ;-)

/*
console.log("Rezeptbuch: ", rezeptbuch, typeof rezeptbuch);
console.log("Rezept: ", rezeptbuch.Cappucino, typeof rezeptbuch.Cappucino);
console.log("Zutat:", rezeptbuch.Cappucino.milch, typeof rezeptbuch.Cappucino.milch)
*/



//
// 2. Erstelle zwei Objekte 'bestaende' und 'maximum' (jeweils const) für die Tanks:
//    - wasser: 500, bohnen: 150, milch: 1000, zucker: 100
const bestaende = { wasser: 500, bohnen: 150, milch: 1000, zucker: 100 };
const maximum = { wasser: 500, bohnen: 150, milch: 1000, zucker: 100 };
// Fehlerkorrektur: Habe die eingaben in leeren strings gelassen, welche aber eine startwert haben MÜSSEN

// 3. Erstelle ein Objekt 'namen' (const), das den technischen Schlüsseln 
//    schöne Anzeigenamen zuordnet (z.B. wasser: "Wasser", bohnen: "Bohnen", ...).
const namen = { wasser: "Wasser", bohnen: "Bohnen", milch: "Milch", zucker: "Zucker" };
//    - temperatur (Startwert: 20)
//    - auswahl (Startwert: "")
//    - tassen (Startwert: 0)
//    - statusMeldung (Startwert: "System bereit")
//    - istFehler (Startwert: false)
//    - reinigungsLimit (Konstante mit Wert 10)
let temperatur = 20;
let auswahl = "";
let tassen = 0 ;
let statusMeldung = "System bereit";
let istFehler = false;
const reinigungsLimit = 10;

// =============== SCHRITT 2: HTML-ELEMENTE SUCHEN ===============
// Suche alle benötigten Elemente aus dem DOM und speichere sie in Konstanten:
// - Einzelne Elemente (querySelector):
//   * statusAnzeige (#status)
//   * temperaturAnzeige (#anzeige-temperatur)
//   * reinigungAnzeige (#anzeige-reinigung)
//   * displayBox (.display)
//   * formular (.steuerung)
//   * Buttons: heizenKnopf (#btn-heizen), reinigenKnopf (#btn-reinigen), 
//              startKnopf (#btn-start), ausKnopf (#btn-aus)
//
// - Element-Listen (querySelectorAll):
//   * getraenkeKnoepfe (alle Buttons in .auswahl)
//   * vorratZeilen (alle Zeilen mit der Klasse .vorrat)
const statusAnzeige = document.querySelector("#status");
const temperaturAnzeige = document.querySelector("#anzeige-temperatur");
const reinigungAnzeige = document.querySelector("#anzeige-reinigung");
const displayBox = document.querySelector(".display");
const formular = document.querySelector(".steuerung");
const heizenKnopf = document.querySelector("#btn-heizen");
const reinigenKnopf = document.querySelector("#btn-reinigen");
const startKnopf = document.querySelector("#btn-start");
const ausKnopf = document.querySelector("#btn-aus");
const getraenkeKnoepfe = document.querySelectorAll(".auswahl button");
const vorratZeilen = document.querySelectorAll(".vorrat");


// =============== SCHRITT 3: GETRÄNKE-AUSWAHL MIT SCHLEIFE ===============
// 1. Schreibe eine Funktion 'auswahlLoeschen()':
//    - Gehe mit forEach über alle 'getraenkeKnoepfe' und entferne die Klasse "aktiv".
//
// 2. Schreibe eine Funktion 'getraenkGewaehlt(event)':
//    - Hole dir den angeklickten Button über event.currentTarget.
//    - Rufe auswahlLoeschen() auf und gib dem geklickten Button die Klasse "aktiv".
//    - Speichere den Wert des Buttons (knopf.value) in der Variable 'auswahl'.
//    - Setze eine Statusmeldung (z.B. "Espresso ausgewählt", kein Fehler) und rufe anzeigen() auf.
//
// 3. Binde das Klick-Event an alle Getränke-Buttons:
//    - Nutze forEach für 'getraenkeKnoepfe', um jedem Button beim "click" die 
//      Funktion 'getraenkGewaehlt' zuzuweisen.
function auswahlLoeschen() {
      getraenkeKnoepfe.forEach(el => {
            el.classList.remove("aktiv")
      });      
};

function getraenkGewaehlt(event) {
      const knopf = event.currentTarget;
      auswahlLoeschen();
      knopf.classList.add("aktiv");
      auswahl = knopf.value;
      anzeigen(`${auswahl} ausgewählt`, false);
};

getraenkeKnoepfe.forEach((knopf) => {
      knopf.addEventListener("click", getraenkGewaehlt);
});


// =============== SCHRITT 4: VORRÄTE AUS DEN DATEN ANZEIGEN ===============
// Schreibe eine Funktion 'vorraeteAnzeigen()':
// - Gehe mit forEach durch jede 'zeile' in 'vorratZeilen':
//   1. Lies aus 'zeile.dataset.ressource' aus, um welche Zutat es geht ("wasser", "bohnen", ...).
//   2. Hole dir den aktuellen Stand aus 'bestaende' und den Höchstwert aus 'maximum' 
//      (Tipp: Eckige Klammern nutzen, da der Name in einer Variable steckt!).
//   3. Suche innerhalb der Zeile das <small>-Element und schreibe "stand / hoechst" hinein.
//   4. Suche innerhalb der Zeile das <progress>-Element und setze dessen .max und .value.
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
//Fehlerkorrektur: Hatte es mit einem for loop gemacht. Dabei musste es mit constanten versehen werden und per queryselector ausgegeben werden wie es jetzt ist.


// =============== SCHRITT 5: ANZEIGE & HILFSFUNKTIONEN ===============
// 1. Schreibe eine Hilfsfunktion 'meldung(text, fehler)':
//    - Speichert 'text' in 'statusMeldung' und 'fehler' (true/false) in 'istFehler'.
//
// 2. Schreibe die zentrale Funktion 'anzeigen()':
//    - Schreibt 'statusMeldung' in die 'statusAnzeige'.
//    - Schaltet die Klasse "fehler" an der 'displayBox' um (classList.toggle("fehler", istFehler)).
//    - Aktualisiert die 'temperaturAnzeige' (z.B. temperatur + "°").
//    - Aktualisiert die 'reinigungAnzeige' (verbleibende Tassen bis zum reinigungsLimit).
//    - Sperrt den 'startKnopf' (disabled), solange 'temperatur < 90' ist.
//    - Ruft 'vorraeteAnzeigen()' auf, um die Balken zu aktualisieren.

function meldung(text, fehler) {
      statusMeldung = text;
      istFehler = fehler;
};

function anzeigen() {
      statusAnzeige.textContent = statusMeldung;
      displayBox.classList.toggle("fehler", istFehler);
      temperaturAnzeige.textContent = temperatur + "°";
      reinigungAnzeige.textContent = (reinigungsLimit - tassen) + " Tassen";
      startKnopf.disabled = temperatur < 90;
      vorraeteAnzeigen();
};

//Fehlerkorrektur: Ich hatte eine while schleife benutzt für den disable des startknopfs welches nicht sein musste da das ganze system dann hängen bleibt. 
//Auch die reinigungsanzeige habe ich geändert. Anstatt nur tasse + "Tassen" habe ich es so korregiert das dass reinigungslimit minus die tassen genommen wird. 
//ansonsten war alles richtig 


// =============== SCHRITT 6: AUFHEIZEN, AUSSCHALTEN & FORMULAR ===============
// 1. Schreibe die Funktion 'heizen()':
//    - Setzt 'temperatur' auf 90, setzt die Meldung "Maschine vorgeheizt" (kein Fehler) 
//      und ruft anzeigen() auf.
//
// 2. Schreibe die Funktion 'ausschalten()':
//    - Setzt 'temperatur' auf 20 und 'auswahl' auf "".
//    - Entfernt die aktive Markierung der Buttons (auswahlLoeschen()).
//    - Setzt die Meldung "Maschine ausgeschaltet" (kein Fehler) und ruft anzeigen() auf.
//    - Wichtig: Tassen und Vorräte bleiben erhalten!
//
// 3. Verknüpfe 'heizenKnopf' und 'ausKnopf' per addEventListener ("click") mit den Funktionen.
//
// 4. Verhindere beim 'formular' das Standard-Absenden ("submit" -> event.preventDefault()).

function heizen() {
      temperatur = 90;
      meldung("Maschiene vorgeheizt", false);
      anzeigen();
};

function ausschalten() {
      temperatur = 20;
      auswahl = "";
      auswahlLoeschen();
      meldung("Maschiene ausgeschaltet", false);
      anzeigen();
};

heizenKnopf.addEventListener("click", heizen);
ausKnopf.addEventListener("click", ausschalten);
formular.addEventListener("submit", (e) => { e.preventDefault(); });

//Fehlerkorrektur: anstatt der meldung hatte ich versucht es über textContent zu ändern. Die option mit meldung ist aber simpler 
//Bei den Knöpfen habe ich die funktion ausgegeben heizen(), die klammern gehören aber weg
//Das formular wollte ich über queryselector steuern was ich durch das simple "formular" ausgetauscht da diese schon als konstante ausgegeben ist.
//Alles andere war sonst richtig 


// =============== SCHRITT 7: PRÜFREGELN BEIM STARTEN ===============
// Schreibe die Funktion 'starten()' und binde sie an den Klick auf 'startKnopf':
// Prüfe nacheinander mit if / else if / else:
// 1. Ist 'auswahl' leer ODER existiert das Getränk nicht im 'rezeptbuch' (=== undefined)?
//    -> Fehlermeldung: "FEHLER: Ungültige Auswahl" (istFehler = true)
// 2. Ist die 'temperatur' unter 90?
//    -> Fehlermeldung: "FEHLER: nicht vorgeheizt" (istFehler = true)
// 3. Haben 'tassen' das 'reinigungsLimit' erreicht oder überschritten (>=)?
//    -> Fehlermeldung: "FEHLER: Reinigung erforderlich" (istFehler = true)
// 4. Sonst (alles in Ordnung):
//    -> Rufe 'zubereiten()' auf.
// Am Ende von starten() immer 'anzeigen()' aufrufen!

function starten() {
      if (!auswahl || !rezeptbuch[auswahl]) {
            meldung("FEHLER: Ungültige Auswahl", true);
      }else if (temperatur < 90) {
            meldung("FEHLER: nicht vorgeheizt", true);
      }else if (tassen >= reinigungsLimit) {
            meldung("FEHLER: Reinigung erforderlich", true);
      }else {
            zubereiten();
      }
      anzeigen();
};
startKnopf.addEventListener("click", starten);

// =============== SCHRITT 8: GETRÄNK ZUBEREITEN ===============
// Schreibe die Funktion 'zubereiten()':
// 1. Hole dir das passende Rezept aus 'rezeptbuch[auswahl]'.
// 2. Lege eine Hilfsvariable 'genug = true' und 'fehlendeZutat = ""' an.
// 3. Erste Schleife (for ... in über das Rezept):
//    - Prüfe für jede Zutat, ob 'bestaende[zutat] < rezept[zutat]' ist.
//    - Falls ja: Setze 'genug = false', merke dir den schönen Namen aus 'namen[zutat]' 
//      in 'fehlendeZutat' und brich die Schleife mit 'break' ab.
// 4. Entscheidung (if (genug)):
//    - Falls alles reicht:
//      * Zweite Schleife (for ... in über das Rezept): Ziehe von jedem Bestand die 
//        benötigte Rezeptmenge ab.
//      * Erhöhe 'tassen' um 1.
//      * Setze eine Erfolgsmeldung (z.B. auswahl + " wird zubereitet", kein Fehler).
//      * Setze 'auswahl' zurück auf "" und rufe 'auswahlLoeschen()' auf.
//    - Falls nicht genug da ist (else):
//      * Setze eine Fehlermeldung: "FEHLER: nicht genügend " + fehlendeZutat (Fehler = true).

function zubereiten() {
      const rezept = rezeptbuch[auswahl];
      let genug = true;
      let fehlendeZutat = "";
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
            tassen++;
            meldung(auswahl + " wird zubereitet", false);
            auswahl = "";
            auswahlLoeschen();
      }else if (!genug) {
            meldung("FEHLER: nicht genügend " + fehlendeZutat, true);
      }
}


// =============== SCHRITT 9: REINIGEN UND VORRÄTE NACHFÜLLEN ===============
// 1. Schreibe die Funktion 'reinigen()' und binde sie an 'reinigenKnopf':
//    - Setzt 'tassen' auf 0, setzt die Meldung "Maschine gereinigt" (kein Fehler) 
//      und ruft anzeigen() auf.
//
// 2. Schreibe die Funktion 'fuellen(name)':
//    - Setzt 'bestaende[name]' wieder auf den Wert von 'maximum[name]'.
//    - Setzt die Meldung (z.B. namen[name] + " wurde aufgefüllt", kein Fehler) 
//      und ruft anzeigen() auf.
//
// 3. Binde die "füllen"-Buttons in jeder Vorratszeile an:
//    - Gehe mit forEach durch 'vorratZeilen'.
//    - Suche in jeder Zeile den darin enthaltenen <button>.
//    - Gib ihm einen Klick-Listener, der 'fuellen(zeile.dataset.ressource)' aufruft.

function reinigen() {
      tassen = 0;
      meldung("Maschiene gereinigt", false);
      anzeigen();
}
reinigenKnopf.addEventListener("click", reinigen);

function fuellen(name) {
      bestaende[name] = maximum[name];
      meldung(namen[name] + " wurde aufgefüllt", false);
      anzeigen();
}

vorratZeilen.forEach((zeile) => {
      const knopf = zeile.querySelector("button");
      knopf.addEventListener("click", () => {
            fuellen(zeile.dataset.ressource);
      });
})

// =============== SCHRITT 10: INITIALISIERUNG ===============
// Rufe ganz am Ende einmal 'anzeigen()' auf, damit beim Laden der Seite 
// sofort alle Startwerte (Vorräte, Temperatur, gesperrter START-Button) 
// korrekt dargestellt werden.

anzeigen();

// ###### NUR ZU TESTZWECKEN #######
//heizen();
//auswahl = "Kaffee";
//zubereiten();
//zubereiten();
//anzeigen();