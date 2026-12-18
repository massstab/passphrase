let wordList = [];
let customListLoaded = false; // true, sobald eine eigene Wortliste hochgeladen wurde
let currentLang = 'de';

// Bei jeder Änderung an den Wortlisten erhöhen, damit Browser nicht die alte Version aus dem Cache nehmen
const ASSET_VERSION = '20261218';
const MIN_WORDS = 4;
const MAX_WORDS = 12;
const MIN_RECOMMENDED_LIST_SIZE = 2000;
const SPECIAL_CHARS = ['@','#','$','%','&','*','!','?','_','+'];
const DIGITS = ['0','1','2','3','4','5','6','7','8','9'];
const SEPARATOR_CHARS = DIGITS.concat(SPECIAL_CHARS);

// Voreinstellungen je Verwendungszweck (alles bleibt danach frei änderbar)
// - account:  5 Wörter ≈ 63 Bit, ~31 Zeichen – gut von Hand abtippbar
// - database: 7 Wörter ≈ 88 Bit, ~43 Zeichen – wird kopiert, nicht getippt.
//             Bewusst ohne Sonderzeichen: @ : / # % ? + brechen Connection-URLs
//             (postgres://user:passwort@host) und Shell-Befehle.
const PRESETS = {
  account:  { numWords: 5, caseStyle: 'lowercase', specialChars: false, numbers: false, randomSeparators: false, delimiter: '-' },
  database: { numWords: 7, caseStyle: 'lowercase', specialChars: false, numbers: false, randomSeparators: false, delimiter: '-' }
};

const translations = {
  de: {
    title: 'Passphrase Generator',
    fileLabel: 'Eigene Wortliste (optional, .txt):',
    presetLabel: 'Verwendungszweck:',
    presetAccountOption: 'Account-Login (zum Abtippen)',
    presetDatabaseOption: 'Datenbank / Server (wird kopiert)',
    presetHints: {
      account: '5 Wörter ≈ 63 Bit, ca. 31 Zeichen – gut von Hand einzugeben.',
      database: '7 Wörter ≈ 88 Bit, ohne Sonderzeichen – sicher in Connection-Strings und Shell.'
    },
    numWordsLabel: 'Anzahl der Wörter:',
    caseLabel: 'Groß-/Kleinschreibung:',
    lowercaseOption: 'Nur Kleinbuchstaben',
    capitalizedOption: 'Erste Groß, Rest klein',
    uppercaseOption: 'Nur Großbuchstaben',
    specialCharsLabel: 'Sonderzeichen einfügen (nur für Passwort-Richtlinien):',
    includeNumbersLabel: 'Zahl einfügen (nur für Passwort-Richtlinien):',
    randomSeparatorsLabel: 'Zufällige Trennzeichen (Zahlen/Sonderzeichen):',
    yesText: 'Ja',
    yesText2: 'Ja',
    yesText3: 'Ja',
    delimiterLabel: 'Trennzeichen zwischen Wörtern:',
    generateButton: 'Passphrase generieren',
    copyButton: 'In Zwischenablage kopieren',
    generatedLabel: 'Generierte Passphrase:',
    errorLoadFile: 'Fehler: Die Wortliste konnte nicht geladen werden!',
    errorEmptyList: 'Fehler: Die Wortliste ist leer!',
    warnSmallList: (n) => `Warnung: Die Wortliste enthält nur ${n} verschiedene Wörter. Das schwächt die Passphrase – empfohlen sind mindestens ${MIN_RECOMMENDED_LIST_SIZE}.`,
    numWordsClamped: (n) => `Hinweis: Wortanzahl auf ${n} angepasst (erlaubt: ${MIN_WORDS}–${MAX_WORDS}).`,
    successCopy: 'Passphrase erfolgreich in die Zwischenablage kopiert!\nAchtung! Die Passphrase befindet sich noch im Zwischenspeicher.',
    errorCopy: 'Kopieren fehlgeschlagen – bitte manuell markieren und kopieren.',
    clipboardWarning: '⚠️ Die Passphrase könnte weiterhin in der Zwischenablage-Historie gespeichert sein!',
    alertLoad: (n) => `Wortliste erfolgreich geladen (${n} verschiedene Wörter)!`,
    alertCopyEmpty: 'Keine Passphrase zum Kopieren vorhanden!',
    strength: (bits, rating) => `Stärke: ≈ ${bits} Bit – ${rating}`,
    ratings: ['schwach', 'mittel', 'stark', 'sehr stark']
  },
  en: {
    title: 'Passphrase Generator',
    fileLabel: 'Custom word list (optional, .txt):',
    presetLabel: 'Purpose:',
    presetAccountOption: 'Account login (typed by hand)',
    presetDatabaseOption: 'Database / server (copied)',
    presetHints: {
      account: '5 words ≈ 63 bits, about 28 characters – easy to type by hand.',
      database: '7 words ≈ 88 bits, no special characters – safe in connection strings and shells.'
    },
    numWordsLabel: 'Number of words:',
    caseLabel: 'Case style:',
    lowercaseOption: 'Lowercase only',
    capitalizedOption: 'Capitalize first letter',
    uppercaseOption: 'Uppercase only',
    specialCharsLabel: 'Include special character (for password policies only):',
    includeNumbersLabel: 'Include number (for password policies only):',
    randomSeparatorsLabel: 'Random separators (digits/special characters):',
    yesText: 'Yes',
    yesText2: 'Yes',
    yesText3: 'Yes',
    delimiterLabel: 'Delimiter between words:',
    generateButton: 'Generate Passphrase',
    copyButton: 'Copy to Clipboard',
    generatedLabel: 'Generated Passphrase:',
    errorLoadFile: 'Error: The word list could not be loaded!',
    errorEmptyList: 'Error: The word list is empty!',
    warnSmallList: (n) => `Warning: The word list only contains ${n} distinct words. This weakens the passphrase – at least ${MIN_RECOMMENDED_LIST_SIZE} are recommended.`,
    numWordsClamped: (n) => `Note: Number of words adjusted to ${n} (allowed: ${MIN_WORDS}–${MAX_WORDS}).`,
    successCopy: 'Passphrase successfully copied to clipboard!\nWarning! The passphrase may still be in clipboard history.',
    errorCopy: 'Copy failed – please select and copy the passphrase manually.',
    clipboardWarning: '⚠️ The passphrase may still be stored in clipboard history!',
    alertLoad: (n) => `Word list successfully loaded (${n} distinct words)!`,
    alertCopyEmpty: 'No passphrase to copy!',
    strength: (bits, rating) => `Strength: ≈ ${bits} bits – ${rating}`,
    ratings: ['weak', 'fair', 'strong', 'very strong']
  }
};

const TEXT_IDS = [
  'title', 'fileLabel', 'presetLabel', 'presetAccountOption', 'presetDatabaseOption', 'numWordsLabel', 'caseLabel', 'lowercaseOption', 'capitalizedOption',
  'uppercaseOption', 'specialCharsLabel', 'includeNumbersLabel', 'randomSeparatorsLabel',
  'yesText', 'yesText2', 'yesText3', 'delimiterLabel', 'generateButton', 'copyButton',
  'generatedLabel', 'clipboardWarning'
];

function $(id) { return document.getElementById(id); }

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  const t = translations[lang];
  TEXT_IDS.forEach(id => { $(id).textContent = t[id]; });
  $('presetHint').textContent = t.presetHints[$('preset').value];

  // Bereits angezeigte Stärke in neuer Sprache neu ausgeben
  if ($('passphrase').textContent) updateStrength();

  // Eine selbst hochgeladene Wortliste wird beim Sprachwechsel NICHT überschrieben
  if (!customListLoaded) loadWordList((lang === 'de' ? 'wordlist.json' : 'wordlist_en.json') + '?v=' + ASSET_VERSION);
}

function loadWordList(fileName) {
  fetch(fileName)
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data)) throw new Error('Invalid word list');
      wordList = uniqueWords(data);
      $('error').textContent = '';
    })
    .catch(() => { wordList = []; $('error').textContent = translations[currentLang].errorLoadFile; });
}

// Normalisieren + Duplikate entfernen: Duplikate würden einzelne Wörter häufiger ziehen
function uniqueWords(words) {
  return [...new Set(words.map(w => String(w).trim().toLowerCase()).filter(w => w.length > 0))];
}

function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  document.querySelector('.container').classList.toggle('dark-mode');
  document.querySelectorAll('button').forEach(btn => btn.classList.toggle('dark-mode'));
  document.querySelectorAll('input, select').forEach(el => el.classList.toggle('dark-mode'));
  $('passphrase').classList.toggle('dark-mode');
}

function readFile(file) {
  const reader = new FileReader();
  reader.onload = function(event) {
    const t = translations[currentLang];
    const words = uniqueWords(event.target.result.split(/\s+/));
    if (words.length === 0) { $('error').textContent = t.errorEmptyList; return; }
    wordList = words;
    customListLoaded = true;
    $('error').textContent = words.length < MIN_RECOMMENDED_LIST_SIZE ? t.warnSmallList(words.length) : '';
    alert(t.alertLoad(words.length));
  };
  reader.readAsText(file);
}

// Kryptografisch sicherer Zufall (ohne Modulo-Bias): liefert eine Ganzzahl in [0, max)
function secureRandomInt(max) {
  if (!Number.isInteger(max) || max < 1 || max > 0x100000000) throw new RangeError('invalid max');
  const limit = Math.floor(0x100000000 / max) * max; // Werte >= limit verwerfen
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}

function pick(arr) { return arr[secureRandomInt(arr.length)]; }

function applyCase(word, mode) {
  switch (mode) {
    case 'lowercase': return word.toLowerCase();
    case 'uppercase': return word.toUpperCase();
    default: return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }
}

// Liest die Wortanzahl, begrenzt sie auf [MIN_WORDS, MAX_WORDS] und schreibt sie ins Feld zurück
function getNumWords() {
  const input = $('numWords');
  const raw = parseInt(input.value, 10);
  const n = Number.isNaN(raw) ? PRESETS[$('preset').value].numWords : Math.min(MAX_WORDS, Math.max(MIN_WORDS, raw));
  if (String(n) !== input.value) {
    input.value = n;
    $('error').textContent = translations[currentLang].numWordsClamped(n);
  }
  return n;
}

function getOptions() {
  return {
    numWords: getNumWords(),
    specialChars: $('specialChars').checked,
    numbers: $('includeNumbers').checked,
    randomSeparators: $('randomSeparators').checked,
    delimiter: $('delimiter').value || '',
    caseStyle: $('caseStyle').value
  };
}

// Entropie unter der Annahme, dass ein Angreifer Wortliste und Verfahren kennt.
// Groß-/Kleinschreibung ist fest gewählt und bringt daher 0 Bit.
function estimateEntropyBits(opts, listSize) {
  const n = opts.numWords;
  let bits = n * Math.log2(listSize);
  if (opts.specialChars && opts.numbers) bits += Math.log2(n * (n - 1) * SPECIAL_CHARS.length * DIGITS.length);
  else if (opts.specialChars) bits += Math.log2(n * SPECIAL_CHARS.length);
  else if (opts.numbers) bits += Math.log2(n * DIGITS.length);
  if (opts.randomSeparators) bits += (n - 1) * Math.log2(SEPARATOR_CHARS.length);
  return bits;
}

function updateStrength() {
  const t = translations[currentLang];
  if (wordList.length === 0) { $('strength').textContent = ''; return; }
  const bits = estimateEntropyBits(getOptions(), wordList.length);
  const rating = bits < 50 ? 0 : bits < 65 ? 1 : bits < 80 ? 2 : 3;
  $('strength').textContent = t.strength(Math.floor(bits), t.ratings[rating]);
  $('strength').className = 'strength-' + rating;
}

function generatePassphrase() {
  const t = translations[currentLang];
  if (wordList.length === 0) { $('error').textContent = t.errorLoadFile; return ''; }

  $('error').textContent = '';
  if (customListLoaded && wordList.length < MIN_RECOMMENDED_LIST_SIZE) $('error').textContent = t.warnSmallList(wordList.length);

  const opts = getOptions();
  const words = [];
  for (let i = 0; i < opts.numWords; i++) words.push(applyCase(pick(wordList), opts.caseStyle));

  // Sonderzeichen/Zahl an zwei verschiedene, zufällig gewählte Wörter anhängen
  if (opts.specialChars && opts.numbers) {
    const a = secureRandomInt(opts.numWords);
    const b = (a + 1 + secureRandomInt(opts.numWords - 1)) % opts.numWords; // garantiert b !== a, ohne Schleife
    words[a] += pick(SPECIAL_CHARS);
    words[b] += pick(DIGITS);
  } else if (opts.specialChars) {
    words[secureRandomInt(opts.numWords)] += pick(SPECIAL_CHARS);
  } else if (opts.numbers) {
    words[secureRandomInt(opts.numWords)] += pick(DIGITS);
  }

  if (!opts.randomSeparators) return words.join(opts.delimiter);
  return words.reduce((acc, w) => acc + pick(SEPARATOR_CHARS) + w);
}

function copyToClipboard(text) {
  const t = translations[currentLang];
  const successElem = $('success');
  if (!text) { alert(t.alertCopyEmpty); return; }
  const onSuccess = () => {
    successElem.textContent = t.successCopy;
    showClipboardWarning();
    setTimeout(() => { successElem.textContent = ''; }, 6000);
  };
  const onError = () => {
    $('error').textContent = t.errorCopy;
    $('error').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(onSuccess, onError);
  } else {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try { document.execCommand('copy') ? onSuccess() : onError(); }
    catch (e) { onError(); }
    finally { document.body.removeChild(textArea); }
  }
}

function showClipboardWarning() {
  const warning = $('clipboardWarning');
  warning.style.display = 'block';
  // Sicherstellen, dass Erfolgsmeldung und Warnung sichtbar sind, auch wenn sie unterhalb des Bildschirms liegen
  warning.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  let visible = true;
  const interval = setInterval(() => { warning.style.opacity = visible ? '1' : '0'; visible = !visible; }, 500);
  setTimeout(() => { clearInterval(interval); warning.style.display = 'none'; warning.style.opacity = '1'; }, 5000);
}

function applyPreset(name) {
  const p = PRESETS[name];
  $('numWords').value = p.numWords;
  $('caseStyle').value = p.caseStyle;
  $('specialChars').checked = p.specialChars;
  $('includeNumbers').checked = p.numbers;
  $('randomSeparators').checked = p.randomSeparators;
  $('delimiter').value = p.delimiter;
  $('presetHint').textContent = translations[currentLang].presetHints[name];
  syncDelimiterState();
}

function syncDelimiterState() {
  $('delimiter').disabled = $('randomSeparators').checked;
}

// Event Listener
$('fileInput').addEventListener('change', e => { if (e.target.files[0]) readFile(e.target.files[0]); });
$('generateButton').addEventListener('click', () => {
  const pass = generatePassphrase();
  if (pass) { $('passphrase').textContent = pass; updateStrength(); }
});
$('copyButton').addEventListener('click', () => { copyToClipboard($('passphrase').textContent); });
$('randomSeparators').addEventListener('change', syncDelimiterState);
$('preset').addEventListener('change', e => applyPreset(e.target.value));
$('langDeButton').addEventListener('click', () => setLanguage('de'));
$('langEnButton').addEventListener('click', () => setLanguage('en'));
$('darkModeButton').addEventListener('click', toggleDarkMode);

window.addEventListener('load', () => { applyPreset($('preset').value); setLanguage('de'); });
