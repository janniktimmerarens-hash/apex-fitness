# APEX — Personal Fitness

APEX ist eine lokale Fitness-Web-App auf Basis von Next.js. In Phase 1 sind das Grundgerüst, das responsive Dashboard, das dunkle Türkis-Design, die PWA-Metadaten und die IndexedDB-Grundstruktur eingerichtet.

## Voraussetzungen
- Node.js 20.9 oder neuer
- npm
- Git

## Lokal starten
```bash
npm install
npm run dev
```
Danach `http://localhost:3000` öffnen.

## Produktionsbuild prüfen
```bash
npm run typecheck
npm run build
```

## GitHub
1. Neues Repository mit dem Namen `apex-fitness` erstellen.
2. Projektdateien in das Repository laden oder lokal committen:
```bash
git init
git add .
git commit -m "Initial APEX project scaffold"
git branch -M main
git remote add origin https://github.com/DEIN-USERNAME/apex-fitness.git
git push -u origin main
```

## Vercel
1. Bei Vercel „Add New → Project“ wählen.
2. Das GitHub-Repository `apex-fitness` importieren.
3. Framework Preset: Next.js (automatische Erkennung).
4. Keine Datenbank und zunächst keine Environment Variables einrichten.
5. Deploy starten.

## Lokale Datenspeicherung
APEX nutzt IndexedDB im Browser. Es gibt keine Supabase- oder sonstige Backend-Datenbank. Browserdaten können durch das Löschen von Website-Daten verloren gehen. Deshalb ist ein JSON-Backup vorgesehen.

## Nächste Phasen
- Phase 2: Profil und persönliche Einstellungen
- Phase 3: Trainingsplan und Trainingsprotokoll
- Phase 4: Fortschrittsanalyse und Coach
- Phase 5–6: manuelle Aktivitäten und Prüfung der Galaxy-Fit3-/Health-Connect-Integration
- Phase 7: Ernährungstagebuch

## Hinweis zur Fitnessuhr
Eine gehostete Next.js-Web-App kann nicht automatisch alle Android-Health-Connect-Daten lesen. Für die spätere Synchronisation muss geprüft werden, welche Daten Samsung Health auf dem konkreten Gerät über Health Connect bereitstellt und ob eine kleine native Android-Komponente nötig ist.
