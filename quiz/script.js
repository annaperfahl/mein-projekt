let fragen = [];

const fragenAnzahl = 9;

const apiURL =
    "https://opentdb.com/api.php?amount=" +
    fragenAnzahl +
    "&category=21&difficulty=easy&type=multiple&encode=url3986";

const speicherSchluessel = "quizSpielstand";
const maximaleInaktivitaet = 30 * 60* 1000;

let wirdGeladen = false;
let fragenStatus = [];
let aktuellerFrageindex = 0;

const spielfeld = document.getElementById("spielfeld");
const frageElement = document.getElementById("frage");
const antwortenElement = document.getElementById("antworten");
const feedbackElement = document.getElementById("feedback");
const fortschrittElement = document.getElementById("fortschritt");
const neustartButton = document.getElementById("neustart");

function spielfeldErstellen() {

    spielfeld.replaceChildren();

    for (let i = 0; i < fragen.length; i++) {

        const kachel = document.createElement("button");

        kachel.id = "kachel-" + i;
        kachel.textContent = "Frage " + (i + 1);

        kachel.classList.add("kachel");
        kachel.classList.add(fragenStatus[i]);

        kachel.addEventListener("click", function() {
            kachelAnklicken(i);
        });

        spielfeld.appendChild(kachel);
    }
}

function kachelAnklicken(index) {

    if (fragenStatus[index] === "richtig") {

        feedbackElement.textContent =
            "Diese Frage wurde bereits richtig beantwortet.";

        feedbackElement.className = "feedback-richtig";

    } else if (index === aktuellerFrageindex) {

        frageAnzeigen(index);

    } else {

        feedbackElement.textContent =
            "Diese Frage ist noch nicht freigeschaltet!";

        feedbackElement.className = "feedback-falsch";

    }

    spielstandSpeichern();
}

function antwortenMischen(antworten) {

    for (let i = antworten.length - 1; i > 0; i--) {

        let zufall = Math.floor(Math.random() * (i + 1));

        let zwischenspeicher = antworten[i];

        antworten[i] = antworten[zufall];

        antworten[zufall] = zwischenspeicher;
    }

    return antworten;
}

function frageAnzeigen(index) {

    const aktuelleFrage = fragen[index];

    frageElement.textContent = aktuelleFrage.question;

    antwortenElement.replaceChildren();

    feedbackElement.textContent = "";
    feedbackElement.className = "";

    let antworten = [
        aktuelleFrage.correct_answer,
        ...aktuelleFrage.incorrect_answers
    ];

    antworten = antwortenMischen(antworten);

    antworten.forEach(function(antwort) {

        const button = document.createElement("button");

        button.textContent = antwort;

        button.classList.add("antwort");

        button.addEventListener("click", function() {
            antwortPruefen(index, antwort);
        });

        antwortenElement.appendChild(button);

    });

    if (fragenStatus[index] === "falsch") {

        feedbackElement.textContent =
            "Leider falsch. Versuche es erneut!";

        feedbackElement.className = "feedback-falsch";
    }

    spielstandSpeichern();
}

function antwortPruefen(index, antwort) {

    if (index !== aktuellerFrageindex) {
        return;
    }

    if (antwort === fragen[index].correct_answer) {

        fragenStatus[index] = "richtig";

        feedbackElement.textContent =
            "Richtig beantwortet!";

        feedbackElement.className = "feedback-richtig";

        antwortenElement.replaceChildren();

        aktuellerFrageindex++;

        if (aktuellerFrageindex < fragen.length) {

            fragenStatus[aktuellerFrageindex] = "aktuell";

            const weiterButton = document.createElement("button");

            weiterButton.textContent = "Nächste Frage";

            weiterButton.classList.add("antwort");

            weiterButton.addEventListener("click", function() {
                frageAnzeigen(aktuellerFrageindex);
            });

            antwortenElement.appendChild(weiterButton);

        } else {

            spielendeAnzeigen();

        }

    } else {

        fragenStatus[index] = "falsch";

        feedbackElement.textContent =
            "Leider falsch. Versuche es erneut!";

        feedbackElement.className = "feedback-falsch";

    }

    spielfeldErstellen();

    fortschrittAktualisieren();

    spielstandSpeichern();
}

function spielendeAnzeigen() {

    frageElement.textContent =
        "Finish! Du hast alle Fragen richtig beantwortet.";

    antwortenElement.replaceChildren();

    feedbackElement.textContent =
        "Herzlichen Glückwunsch!";

    feedbackElement.className = "feedback-richtig";
}

function fortschrittAktualisieren() {

    let richtigeFragen = fragenStatus.filter(
        status => status === "richtig"
    );

    fortschrittElement.textContent =
        "Fortschritt: " +
        richtigeFragen.length +
        " von " +
        fragen.length;
}

function spielstandSpeichern() {

    if (fragen.length === 0) {
        return;
    }

    const spielstand = {

        fragen: fragen,

        fragenStatus: fragenStatus,

        aktuellerFrageindex: aktuellerFrageindex,

        zeitstempel: Date.now()

    };

    try {

        sessionStorage.setItem(
            speicherSchluessel,
            JSON.stringify(spielstand)
        );

    } catch (error) {

        console.error("Speichern fehlgeschlagen:", error);

    }
}

function spielstandLoeschen() {

    try {

        sessionStorage.removeItem(speicherSchluessel);

    } catch (error) {

        console.error("Löschen fehlgeschlagen:", error);

    }
}

function spielstandLaden() {

    try {

        const gespeicherteDaten =
            sessionStorage.getItem(speicherSchluessel);

        if (gespeicherteDaten === null) {
            return false;
        }

        const spielstand = JSON.parse(gespeicherteDaten);

        const vergangeneZeit =
            Date.now() - spielstand.zeitstempel;

        if (!Number.isFinite(vergangeneZeit) ||
            vergangeneZeit < 0 ||
            vergangeneZeit >= maximaleInaktivitaet) {

            spielstandLoeschen();

            return false;
        }

        if (!Array.isArray(spielstand.fragen) ||
            spielstand.fragen.length !== fragenAnzahl ||
            !Array.isArray(spielstand.fragenStatus) ||
            spielstand.fragenStatus.length !==
                spielstand.fragen.length ||
            !Number.isInteger(spielstand.aktuellerFrageindex) ||
            spielstand.aktuellerFrageindex < 0 ||
            spielstand.aktuellerFrageindex >
                spielstand.fragen.length) {

            spielstandLoeschen();

            return false;
        }

        fragen = spielstand.fragen;

        fragenStatus = spielstand.fragenStatus;

        aktuellerFrageindex =
            spielstand.aktuellerFrageindex;

        spielfeldErstellen();

        fortschrittAktualisieren();

        if (aktuellerFrageindex < fragen.length) {

            frageAnzeigen(aktuellerFrageindex);

        } else {

            spielendeAnzeigen();

        }

        console.log("Spielstand wiederhergestellt.");

        return true;

    } catch (error) {

        console.error("Spielstand konnte nicht geladen werden:", error);

        spielstandLoeschen();

        return false;
    }
}

function quizNeustarten() {

    aktuellerFrageindex = 0;

    fragenStatus = fragen.map(() => "gesperrt");

    fragenStatus[0] = "aktuell";

    spielfeldErstellen();

    frageAnzeigen(aktuellerFrageindex);

    fortschrittAktualisieren();

    spielstandSpeichern();
}

function fragenLaden() {

    if (wirdGeladen) {
        return;
    }

    wirdGeladen = true;

    neustartButton.disabled = true;

    spielstandLoeschen();

    fragen = [];
    fragenStatus = [];
    aktuellerFrageindex = 0;

    spielfeld.replaceChildren();

    antwortenElement.replaceChildren();

    frageElement.textContent = "Fragen werden geladen ...";

    feedbackElement.textContent = "";
    feedbackElement.className = "";

    fortschrittElement.textContent = "Fortschritt: 0 von 0";

    fetch(apiURL)

        .then(response => {

            if (!response.ok) {
                throw new Error("HTTP-Fehler: " + response.status);
            }

            return response.json();

        })

        .then(data => {

            if (data.response_code !== 0 ||
                data.results.length === 0) {

                throw new Error(
                    "API-Fehler: " + data.response_code
                );
            }

            fragen = data.results.map(function(frage) {

                return {
                    question:
                        decodeURIComponent(frage.question),

                    correct_answer:
                        decodeURIComponent(frage.correct_answer),

                    incorrect_answers:
                        frage.incorrect_answers.map(
                            antwort => decodeURIComponent(antwort)
                        )
                };

            });

            console.log("Geladene Fragen:", fragen);

            quizNeustarten();

        })

        .catch(error => {

            frageElement.textContent =
                "Fragen konnten nicht geladen werden.";

            feedbackElement.textContent =
                "Bitte versuche es in einigen Sekunden erneut.";

            feedbackElement.className = "feedback-falsch";

            console.error("API-Fehler:", error);

        })

        .finally(() => {

            wirdGeladen = false;

            neustartButton.disabled = false;

        });

}

neustartButton.addEventListener("click", function() {
    fragenLaden();
});

if (!spielstandLaden()) {
    fragenLaden();
}