# Automatenunsinn

Sammlung browserbasierter Werkzeuge rund um Spielautomaten. Die Website wird mit [Eleventy](https://www.11ty.dev/) aus HTML/Nunjucks-Vorlagen und TypeScript-/SCSS-Dateien gebaut und als statische Website veröffentlicht.

## Offline Download
Alle Tools sollten offline funktionieren und es wird nichts auf einen Server hochgeladen.
Eine aktuelle Kopie aller Seiten kann mit `Dowload ZIP` aus dem Branch `gh-pages` heruntergeladen werden,
[oder mit diesem Link](https://github.com/Automatenunsinn/automatenunsinn.github.io/archive/refs/heads/gh-pages.zip)

## Lokal starten

Voraussetzung: eine aktuelle Bun-Version. Bun bringt die benötigte JavaScript-Laufzeit mit.

```sh
git clone https://github.com/Automatenunsinn/automatenunsinn.github.io.git
cd automatenunsinn.github.io
bun install --frozen-lockfile
bun run dev
```

Eleventy baut die Website und startet anschließend den Entwicklungsserver mit Live-Reload. Die lokale Adresse wird im Terminal ausgegeben (standardmäßig `http://localhost:8080`). Mit `Ctrl+C` wird der Server beendet.

## Befehle

| Befehl | Zweck |
| --- | --- |
| `bun run dev` | Assets bauen und lokalen Eleventy-Server starten |
| `bun run build` | Produktionsausgabe in `_site/` erzeugen |
| `bun test` | Jest-Tests ausführen |

## Projektstruktur

```text
.
├── .eleventy.js       # Eleventy-Konfiguration und Build-Pipeline
├── package.json       # Abhängigkeiten und npm-Befehle
├── scripts/           # Bereinigung und Erzeugung von Browser-Assets
├── src/
│   ├── pages/         # Seitenvorlagen der Website (HTML/Nunjucks)
│   ├── _includes/     # Gemeinsame Vorlagenbausteine
│   ├── utils/         # Gemeinsam genutzte TypeScript-Helfer
│   ├── types/         # TypeScript-Deklarationen
│   ├── *.ts           # Logik der einzelnen Werkzeuge
│   ├── *.scss         # Stylesheets
│   └── *.csv, *.tsv   # Daten für Werkzeuge und Tabellen
├── public/            # Statische Bilder, Icons und weitere Dateien
├── __tests__/         # Jest-Tests
├── test/              # Zusätzliche Test-/Hilfsdateien
└── _site/             # Generierte Website (Build-Ausgabe)
```

Die meisten Seiten liegen unter `src/pages/`; die zugehörige Werkzeuglogik liegt in den TypeScript-Dateien unter `src/`. Änderungen an Vorlagen, Skripten oder Quelldaten werden beim Build in `_site/` ausgegeben. Generierte Dateien dort sollten nicht direkt bearbeitet werden.

## Lizenz

Das Projekt steht unter der GNU General Public License. Details stehen in [LICENSE](LICENSE). Die Software wird ohne Gewährleistung bereitgestellt.
