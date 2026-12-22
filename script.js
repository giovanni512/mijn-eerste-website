const knop = document.getElementById("trolley-knop");
const antwoord = document.getElementById("quiz-antwoord");

knop.addEventListener("click", () => {
  antwoord.textContent = "Goed! TR staat voor trolley.";
});
const fouteKnoppen = document.querySelectorAll(".fout-antwoord");

fouteKnoppen.forEach((fouteKnop) => {
  fouteKnop.addEventListener("click", () => {
    antwoord.textContent = "Bijna! Kijk eens naar de letters achter het modelnummer.";
  });
});