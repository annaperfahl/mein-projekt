let zaehler1 = 0;
let zaehler2 = 0;
let zaehler3 = 0;
document.getElementById("button1").onclick = function() {
    zaehler1 = zaehler1 + 1;
    zaehler3 = zaehler3 + 1;

    document.getElementById("zaehler1").textContent = zaehler1;
    document.getElementById("zaehler3").textContent = zaehler3;
};
document.getElementById("button2").onclick = function() {
    zaehler2 = zaehler2 + 1;
    zaehler3 = zaehler3 + 1;

    document.getElementById("zaehler2").textContent = zaehler2;
    document.getElementById("zaehler3").textContent = zaehler3;
};