# Modern Passphrase Generator

Webbasierter Passphrase-Generator für starke, gut merkbare und leicht abtippbare Passwörter. Alles läuft lokal im Browser – es werden keine Daten an den Server gesendet.

[English version](README_EN.md)

## Features

- Zwei Voreinstellungen: **Account-Login** (5 Wörter, zum Abtippen) und **Datenbank / Server** (7 Wörter, wird kopiert)
- Stärke-Anzeige in Bit
- Deutsche und englische Wortliste, eigene Wortliste (`.txt`) hochladbar
- Optional Groß-/Kleinschreibung, Sonderzeichen, Zahl oder zufällige Trennzeichen
- Dark Mode

## Sicherheit

### Stärke

Jedes Wort bringt ≈ **12,6 Bit** (6'360 Wörter). Angenommen wird, dass ein Angreifer Wortliste und Verfahren kennt.

| Wörter | Zeichen | Entropie | Leak, langsamer Hash (bcrypt) | Leak, schneller Hash (MD5), 8-GPU-Rig |
|---|---|---|---|---|
| 4 | ~25 | 50 Bit | ~500 Jahre | ~9 Minuten |
| 5 | ~31 | 63 Bit | Millionen Jahre | ~40 Tage |
| 6 | ~37 | 76 Bit | ∞ | ~700 Jahre |
| 7 | ~43 | 88 Bit | ∞ | Millionen Jahre |

*Durchschnittliche Zeit, grobe Größenordnungen.*

- **Account-Login (5 Wörter):** Online-Angriffe sind zu langsam. Gefährlich wird es nur, wenn die Website geleakt wird und Passwörter schlecht speichert.
- **Datenbank / Server (7 Wörter):** Werden kopiert, die Länge spielt keine Rolle. Ohne Sonderzeichen, da `@ : / # % ?` Connection-Strings wie `postgres://user:pass@host` kaputt machen.
- **Master-Passwörter und Verschlüsselung:** mindestens 6 Wörter.

### Warum keine Sonderzeichen im Standard?

Großschreibung bringt 0 Bit, ein Sonderzeichen oder eine Zahl nur ~5 Bit – ein zusätzliches Wort bringt 12,6 Bit. Die Optionen sind nur für Passwort-Richtlinien da. Aus demselben Grund bringt eine größere Wortliste kaum etwas: Jede Verdopplung ergibt nur +1 Bit pro Wort.

### Umsetzung

- Zufall über `crypto.getRandomValues`, ohne Modulo-Bias
- Wortlisten bereinigt: nur Buchstaben, keine Umlaute, mindestens 4 Zeichen, keine Duplikate
- Content-Security-Policy als `<meta>`-Tag: Die Seite lädt nur eigene Dateien
- Kopierte Passphrasen können in der Zwischenablage-Historie bleiben

## Deployment

Als statische Seite mit Coolify (Build Pack *Static*), mit aktivierter Weiterleitung auf HTTPS.

Lokal: `python3 -m http.server 8080` und `http://localhost:8080` öffnen (direktes Öffnen von `index.html` funktioniert nicht, da die Wortlisten per `fetch` geladen werden).

## Lizenz

[MIT Lizenz](LICENSE)

## Hinweise

- Der Code wurde von Eric Smith entwickelt und vollständig durch vibe coding generiert.
