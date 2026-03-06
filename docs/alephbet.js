// Aleph-Bet Trainer JS
// Hebrew letters, including sofit (final) forms
const ALEPH_BET = [
    "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
    "כ", "ך", // kaf, final kaf
    "ל", "מ", "ם", // mem, final mem
    "נ", "ן", // nun, final nun
    "ס", "ע",
    "פ", "ף", // pe, final pe
    "צ", "ץ", // tsadi, final tsadi
    "ק", "ר", "ש", "ת"
];
// Common niqqud marks
const NIQQUD = [
    "\u05B0", // sheva
    "\u05B1", // hataf segol
    "\u05B2", // hataf patach
    "\u05B3", // hataf kamatz
    "\u05B4", // hiriq
    "\u05B5", // tsere
    "\u05B6", // segol
    "\u05B7", // patach
    "\u05B8", // kamatz
    "\u05B9", // holam
    "\u05BB", // kubutz
    "\u05C1", // shin dot
    "\u05C2", // sin dot
    "\u05C7", // qamats qatan
];
// Letters that can take dagesh (regular forms only)
const DAGESH_LETTERS = ["ב", "כ", "פ"];
const DAGESH = "\u05BC";

// Map sofit forms to their base letter
const SOFIT_MAP = {
    "ך": "כ",
    "ם": "מ",
    "ן": "נ",
    "ף": "פ",
    "ץ": "צ"
};
const BASE_LETTERS = [
    "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
    "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"
];

// Track which base letters are enabled (default: all false)
let enabledLetters = {};
for (const l of BASE_LETTERS) enabledLetters[l] = false;

function renderLetterButtons() {
    const container = document.getElementById('letter-buttons');
    container.innerHTML = '';
    BASE_LETTERS.forEach(letter => {
        const btn = document.createElement('button');
        btn.textContent = letter;
        btn.className = 'letter-btn' + (enabledLetters[letter] ? ' selected' : '');
        btn.onclick = () => {
            enabledLetters[letter] = !enabledLetters[letter];
            btn.classList.toggle('selected');
            updateCombos();
            updateToggleAllBtn();
        };
        container.appendChild(btn);
    });
}

function updateToggleAllBtn() {
    const btn = document.getElementById('toggle-all-btn');
    const allSelected = BASE_LETTERS.every(l => enabledLetters[l]);
    if (allSelected) {
        btn.textContent = 'Deselect all';
        btn.classList.add('selected');
    } else {
        btn.textContent = 'Select all';
        btn.classList.remove('selected');
    }
}

document.getElementById('toggle-all-btn').onclick = function() {
    const btn = this;
    const allSelected = BASE_LETTERS.every(l => enabledLetters[l]);
    for (const l of BASE_LETTERS) enabledLetters[l] = !allSelected;
    renderLetterButtons();
    updateCombos();
    updateToggleAllBtn();
};

function getEnabledLettersWithSofit() {
    // For each enabled base letter, include its sofit form if it has one
    let result = [];
    for (const l of BASE_LETTERS) {
        if (enabledLetters[l]) {
            result.push(l);
            for (const [sofit, base] of Object.entries(SOFIT_MAP)) {
                if (base === l) result.push(sofit);
            }
        }
    }
    return result;
}

function updateCombos() {
    const allowedLetters = getEnabledLettersWithSofit();
    window.ALL_COMBOS = allLetterNiqqudCombos(allowedLetters);
    // Optionally, generate a new pair immediately:
    newWord();
}

// Update allLetterNiqqudCombos to accept allowedLetters
function allLetterNiqqudCombos(allowedLetters) {
    const combos = [];
    for (const letter of ALEPH_BET) {
        if (!allowedLetters.includes(letter)) continue;
        if (DAGESH_LETTERS.includes(letter)) {
            for (const niqqud of NIQQUD) {
                if (niqqud !== DAGESH) {
                    combos.push(letter + DAGESH + niqqud);
                }
            }
            for (const niqqud of NIQQUD) {
                if (niqqud !== DAGESH) {
                    combos.push(letter + niqqud);
                }
            }
        } else if (["ך", "ף"].includes(letter)) {
            for (const niqqud of NIQQUD) {
                if (niqqud !== DAGESH) {
                    combos.push(letter + niqqud);
                }
            }
        } else {
            for (const niqqud of NIQQUD) {
                if (niqqud !== DAGESH) {
                    combos.push(letter + niqqud);
                }
            }
        }
    }
    return combos;
}

function getWordLength() {
    const slider = document.getElementById('word-length');
    return slider ? parseInt(slider.value, 10) : 2;
}

function updateWordLengthLabel() {
    const slider = document.getElementById('word-length');
    const label = document.getElementById('word-length-value');
    if (slider && label) label.textContent = slider.value;
}

function randomLetterWithNiqqud() {
    return window.ALL_COMBOS[Math.floor(Math.random() * window.ALL_COMBOS.length)];
}

function isSofit(letter) {
    return Object.keys(SOFIT_MAP).includes(letter);
}
function isBaseLetter(letter) {
    return BASE_LETTERS.includes(letter);
}

function getEnabledRegularCombos() {
    // Only combos whose base letter is enabled and is not a sofit
    const allowedLetters = getEnabledLettersWithSofit();
    return allLetterNiqqudCombos(allowedLetters.filter(isBaseLetter));
}
function getEnabledSofitCombos() {
    // Only combos whose sofit form is enabled (via its base letter)
    const allowedLetters = getEnabledLettersWithSofit();
    return allLetterNiqqudCombos(allowedLetters.filter(l => isBaseLetter(l) || isSofit(l)));
}

function getEnabledLastCharCombos() {
    // For the last character:
    // - If a letter has a sofit, only the sofit form is allowed (if enabled)
    // - If a letter does not have a sofit, its regular form is allowed (if enabled)
    const allowedLetters = getEnabledLettersWithSofit();
    const sofitForms = Object.keys(SOFIT_MAP);
    const baseWithSofit = Object.values(SOFIT_MAP);
    let lastLetters = [];
    // Add enabled sofit forms
    for (const sofit of sofitForms) {
        if (allowedLetters.includes(sofit)) lastLetters.push(sofit);
    }
    // Add enabled letters that do not have a sofit form
    for (const l of BASE_LETTERS) {
        if (!baseWithSofit.includes(l) && allowedLetters.includes(l)) {
            lastLetters.push(l);
        }
    }
    return allLetterNiqqudCombos(lastLetters);
}

function newWord() {
    const len = getWordLength();
    if (!window.ALL_COMBOS || window.ALL_COMBOS.length === 0) {
        document.getElementById('pair').textContent = '';
        return;
    }
    const regularCombos = getEnabledRegularCombos();
    const lastCharCombos = getEnabledLastCharCombos();
    if (regularCombos.length === 0 || lastCharCombos.length === 0) {
        document.getElementById('pair').textContent = '';
        return;
    }
    let word = '';
    for (let i = 0; i < len; ++i) {
        if (i === len - 1) {
            word += lastCharCombos[Math.floor(Math.random() * lastCharCombos.length)];
        } else {
            word += regularCombos[Math.floor(Math.random() * regularCombos.length)];
        }
    }
    document.getElementById('pair').textContent = word;
}

document.addEventListener('keydown', function(e) {
    newWord();
});

document.addEventListener('click', function(e) {
    if (e.target.id !== 'help') {
        newWord();
    }
});

document.getElementById('word-length').addEventListener('input', function() {
    updateWordLengthLabel();
    newWord();
});

// On load, render buttons and set up combos
window.onload = function() {
    renderLetterButtons();
    updateCombos();
    updateWordLengthLabel();
    newWord();
    updateToggleAllBtn();
};
