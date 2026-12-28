# Fonderie Control Hub

Application qualité 100 % locale (un seul fichier HTML) pour fonderie d'acier : Process Flow, Control Plan, PFMEA, SPC, audits, VRS, essais mécaniques, suivis atelier, imports et partage JSONBin.

- `index.html` + `js/` : application ; `modules-src/` : outils intégrés (MeltAnalytics, Meltquote, DDPlab, Trial, Issulab, DefectLab, SPC) ; `tools/build.py` : assemblage en un fichier (`dist/FonderieControlHub.html` et version démo).
- Construire : `python3 tools/build.py`.
- Mode local sans mot de passe par défaut (profils : administrateur, responsable qualité, maîtrise qualité, maîtrise atelier, opérateur).
- `js/99-secret.js` est un placeholder : le vrai secret de signature des clés et le générateur ne sont pas publiés.
- Documentation : `LISEZMOI.md`.
