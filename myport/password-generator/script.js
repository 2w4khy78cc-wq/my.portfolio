const passwordField = document.querySelector("#password");
const lengthInput = document.querySelector("#length");
const lengthValue = document.querySelector("#lengthValue");
const lowercaseInput = document.querySelector("#lowercase");
const uppercaseInput = document.querySelector("#uppercase");
const numbersInput = document.querySelector("#numbers");
const symbolsInput = document.querySelector("#symbols");
const generateButton = document.querySelector("#generateButton");
const copyButton = document.querySelector("#copyButton");
const message = document.querySelector("#message");
const strengthText = document.querySelector("#strengthText");
const strengthBars = [...document.querySelectorAll(".strength-bars i")];

const characterSets = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?"
};

function getSelectedSets() {
  const sets = [];

  if (lowercaseInput.checked) sets.push(characterSets.lowercase);
  if (uppercaseInput.checked) sets.push(characterSets.uppercase);
  if (numbersInput.checked) sets.push(characterSets.numbers);
  if (symbolsInput.checked) sets.push(characterSets.symbols);

  return sets;
}

function getRandomCharacter(characters) {
  const randomValue = new Uint32Array(1);
  crypto.getRandomValues(randomValue);
  return characters[randomValue[0] % characters.length];
}

function shuffle(value) {
  const characters = [...value];

  for (let index = characters.length - 1; index > 0; index -= 1) {
    const randomValue = new Uint32Array(1);
    crypto.getRandomValues(randomValue);
    const randomIndex = randomValue[0] % (index + 1);

    [characters[index], characters[randomIndex]] =
      [characters[randomIndex], characters[index]];
  }

  return characters.join("");
}

function calculateStrength(length, selectedSetCount) {
  let score = 1;

  if (length >= 10) score += 1;
  if (length >= 14 && selectedSetCount >= 3) score += 1;
  if (length >= 18 && selectedSetCount === 4) score += 1;

  return Math.min(score, 4);
}

function updateStrength() {
  const score = calculateStrength(
    Number(lengthInput.value),
    getSelectedSets().length
  );

  const labels = ["SCHWACH", "MITTEL", "STARK", "SEHR STARK"];
  strengthText.textContent = labels[score - 1];

  strengthBars.forEach((bar, index) => {
    bar.classList.toggle("active", index < score);
  });
}

function generatePassword() {
  const selectedSets = getSelectedSets();
  const passwordLength = Number(lengthInput.value);

  if (selectedSets.length === 0) {
    passwordField.value = "";
    message.textContent = "Bitte mindestens eine Zeichenart auswählen.";
    updateStrength();
    return;
  }

  let password = "";

  selectedSets.forEach((set) => {
    password += getRandomCharacter(set);
  });

  const allCharacters = selectedSets.join("");

  while (password.length < passwordLength) {
    password += getRandomCharacter(allCharacters);
  }

  passwordField.value = shuffle(password);
  message.textContent = "Neues Passwort wurde erstellt.";
  updateStrength();
}

async function copyPassword() {
  if (!passwordField.value) {
    message.textContent = "Bitte zuerst ein Passwort erstellen.";
    return;
  }

  try {
    await navigator.clipboard.writeText(passwordField.value);
    message.textContent = "Passwort wurde kopiert.";
  } catch {
    passwordField.select();
    document.execCommand("copy");
    message.textContent = "Passwort wurde kopiert.";
  }
}

lengthInput.addEventListener("input", () => {
  lengthValue.textContent = lengthInput.value;
  updateStrength();
});

[lowercaseInput, uppercaseInput, numbersInput, symbolsInput].forEach((input) => {
  input.addEventListener("change", updateStrength);
});

generateButton.addEventListener("click", generatePassword);
copyButton.addEventListener("click", copyPassword);

generatePassword();
