// Anzeige des Taschenrechners aus HTML holen
const display = document.getElementById("display");

let ergebnisBerechnet = false;


// 1. Funktionen für die vier Rechenarten

function addieren(a, b) {
    return a + b;
}

function subtrahieren(a, b) {
    return a - b;
}

function multiplizieren(a, b) {
    return a * b;
}

function dividieren(a, b) {
    if (b === 0) {
        return NaN;
    }

    return a / b;
}


// 2. Funktionen zum Löschen

function allesLoeschen() {
    display.value = "";
    ergebnisBerechnet = false;
}

function letztesZeichenLoeschen() {
    if (display.value === "Fehler") {
        allesLoeschen();
    } else {
        display.value = display.value.slice(0, -1);
        ergebnisBerechnet = false;
    }
}


// 3. Fehlermeldung anzeigen

function fehlerAnzeigen() {
    display.value = "Fehler";
    ergebnisBerechnet = false;
}


// 4. Eingabe prüfen und zerlegen

function parse(eingabe) {

    eingabe = eingabe.replace(/,/g, ".");
    eingabe = eingabe.replace(/\s/g, "");

    const muster = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([+\-*/])(-?(?:\d+(?:\.\d*)?|\.\d+))$/;

    let teile = eingabe.match(muster);

    if (teile === null) {
        fehlerAnzeigen();
        return null;
    }

    return {
        zahl1: parseFloat(teile[1]),
        operator: teile[2],
        zahl2: parseFloat(teile[3])
    };
}


// 5. Berechnung durchführen

function berechnen() {

    if (ergebnisBerechnet) {
        return;
    }

    let werte = parse(display.value);

    if (werte === null) {
        return;
    }

    let ergebnis;

    if (werte.operator === "+") {
        ergebnis = addieren(werte.zahl1, werte.zahl2);
    } else if (werte.operator === "-") {
        ergebnis = subtrahieren(werte.zahl1, werte.zahl2);
    } else if (werte.operator === "*") {
        ergebnis = multiplizieren(werte.zahl1, werte.zahl2);
    } else if (werte.operator === "/") {
        ergebnis = dividieren(werte.zahl1, werte.zahl2);
    }

    if (!Number.isFinite(ergebnis)) {
        fehlerAnzeigen();
    } else {
        display.value = String(Number(ergebnis.toPrecision(12)));
        ergebnisBerechnet = true;
    }
}


// 6. Zahlen und Operatoren eingeben

function eingeben(zeichen) {

    if (zeichen === ",") {
        zeichen = ".";
    }

    // Andere Zeichen ignorieren
    if (!/^[0-9.+\-*/]$/.test(zeichen)) {
        return;
    }

    // Fehlermeldung bei neuer Eingabe entfernen
    if (display.value === "Fehler") {
        allesLoeschen();
    }

    // Nach einem Ergebnis mit einer neuen Zahl beginnen
    if (ergebnisBerechnet && /^[0-9.]$/.test(zeichen)) {
        allesLoeschen();
    }

    let eingabe = display.value + zeichen;

    // Unvollständige, aber bisher gültige Eingaben erlauben
    const eingabeMuster = /^-?(?:\d+(?:\.\d*)?|\.\d*)?(?:[+\-*/]-?(?:\d+(?:\.\d*)?|\.\d*)?)?$/;

    // Nur Minus als führenden Operator erlauben
    if (display.value === "" && /^[+*/]$/.test(zeichen)) {
        return;
    }

    if (display.value === "-" && /^[+\-*/]$/.test(zeichen)) {
        return;
    }

    // Ungültige Eingaben verhindern
    if (!eingabeMuster.test(eingabe)) {
        return;
    }

    // Operator erst nach einer gültigen Zahl zulassen
    if (/^[+\-*/]$/.test(zeichen) &&
        !/^-?\d*\.?\d+\.?$/.test(display.value) &&
        display.value !== "" &&
        !(/[+\-*/]$/.test(display.value) && zeichen === "-")) {
        return;
    }

    display.value = eingabe;
    ergebnisBerechnet = false;
}


// 7. Bedienung mit Maus oder Touchscreen

const tasten = document.querySelectorAll(".key");

tasten.forEach(function(taste) {

    taste.addEventListener("click", function() {

        let wert = taste.dataset.value;
        let aktion = taste.dataset.action;

        if (aktion === "clear") {
            allesLoeschen();

        } else if (aktion === "backspace") {
            letztesZeichenLoeschen();

        } else if (aktion === "equals") {
            berechnen();

        } else if (wert !== undefined) {
            eingeben(wert);
        }

    });

});


// 8. Bedienung mit der Tastatur

document.addEventListener("keydown", function(event) {

    let taste = event.key;

    // Navigation und Tastenkombinationen nicht blockieren
    if (taste === "Tab" || event.metaKey ||
        event.ctrlKey || event.altKey) {
        return;
    }

    event.preventDefault();

    if (taste === "Enter" || taste === "=") {
        berechnen();

    } else if (taste === "Escape" || taste.toLowerCase() === "c") {
        allesLoeschen();

    } else if (taste === "Backspace") {
        letztesZeichenLoeschen();

    } else {
        eingeben(taste);
    }

});


// 9. Direkte Eingaben über mobile Bildschirmtastaturen

display.addEventListener("input", function(event) {

    if (event.inputType === "deleteContentBackward") {
        ergebnisBerechnet = false;
        return;
    }

    let eingabe = display.value.replace(/,/g, ".");
    eingabe = eingabe.replace(/\s/g, "");

    const muster = /^-?(?:\d+(?:\.\d*)?|\.\d*)?(?:[+\-*/]-?(?:\d+(?:\.\d*)?|\.\d*)?)?$/;

    if (muster.test(eingabe)) {
        display.value = eingabe;
        ergebnisBerechnet = false;
    } else {
        fehlerAnzeigen();
    }

});