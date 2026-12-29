# Fonderie Control Hub — version modulaire

## Utilisation
- **Au quotidien / iPhone / partage** : ouvrir `dist/FonderieControlHub.html` (un seul fichier, tout inclus).
- **Développement** : ouvrir `index.html` (charge les fichiers séparés `css/` et `js/`).
- Les données restent dans le navigateur (localStorage) : changer de version du programme ne les efface pas
  (même nom de fichier / même emplacement = mêmes données ; sinon Export global JSON puis Import).

## Structure (1 fichier = 1 sujet)
| Fichier | Rôle | Taille |
|---|---|---|
| js/00-base.js | Socle : Process Flow, Control Plan, PFMEA, audits, CSR… (stable, on n'y touche presque plus) | 470 Ko |
| modules-src/spc.html, defectlab.html | Modules SPC et DefectLab, en clair | 180 / 56 Ko |
| js/05-modsrc.js | GÉNÉRÉ depuis modules-src/ par tools/build.py | — |
| js/10-core.js | Menu, groupes, helpers communs | 5 Ko |
| js/20-soustraitants.js | Validation sous-traitants VDA 6.3 (A/B/C/D) | 26 Ko |
| js/30-processflow.js | Logigramme + export | 13 Ko |
| js/40-fiches.js | Fiches de contrôle + master PSCR | 30 Ko |
| js/50-suivi-of.js | Suivi OF pièce type / pré-série / essai | 26 Ko |
| js/60-remarques-fab.js | Remarques fab, reprise soudure, rebut | 21 Ko |
| js/80-revue-processus.js | Revue des processus ISO 9001 / 14001 / 45001 / IATF : fiches, indicateurs, risques, aspects env/SST, revues | 25 Ko |
| js/70-ppap.js | Dossiers PPAP (AIAG) / VDA 2 : livrables, niveau, jalons, OF liés | 20 Ko |
| js/90-demarrage.js | Tableau de bord, démarrage | 3 Ko |
| js/95-multi-appareils.js | Détection iPhone / iPad / PC | 7 Ko |
| css/base.css, rwd.css, modules.css | Styles (socle, responsive, modules) | 12 / 12 / 6 Ko |

## Ajouter un module (ex. un nouveau suivi)
1. Créer `js/85-mon-module.js` (s'inspirer de `js/70-ppap.js`).
2. Ajouter une ligne `<script src="js/85-mon-module.js"></script>` dans `index.html`, avant `90-demarrage.js`.
3. Ajouter l'entrée de menu dans `js/10-core.js`.
4. `python3 tools/build.py` régénère `dist/FonderieControlHub.html`.
Un module n'a pas à connaître les autres : sa clé de stockage (`fch_xxx_v1`) est propre, et il s'enregistre
dans `MODS` (export / import / sauvegarde) et `VIEWS` (affichage).

## Pour limiter le coût de chaque évolution (IA)
- Demander la modification **d'un module nommé** : « dans js/50-suivi-of.js, ajoute… ». Seul ce fichier (≈ 25 Ko) est lu et réécrit.
- Ne renvoyer à l'IA que le(s) fichier(s) concerné(s), pas le site entier.
- Éviter de toucher à `00-base.js` sauf besoin réel ; l'IA corrige par petites modifications ciblées, pas par réécriture.

## Ajouts (version Melt / remarques de fabrication)

| Fichier | Rôle |
|---|---|
| `js/65-remarques-fabrication.js` | Module **Remarques de fabrication** (fiche éditable, lots, actions suivies dans Audits / PAC, vérification d'efficacité) |
| `js/60-remarques-fab.js` | Module **Reprise soudure** (taux par coulée / lot) |
| `js/97-melt.js` | Entrées **Rebut**, **Avancement OF**, **Temps** (MeltAnalytics intégré), carte Rebut du dashboard, carte « État du contenu » |
| `modules-src/meltanalytics.html` | MeltAnalytics adapté (généré par `tools/integrer_meltanalytics.py`, lecteur Excel hors ligne `tools/xlsx_shim.js`) |

Les 3 entrées Melt partagent le même jeu de données (IndexedDB `meltanalytics3`). Après modification : `python3 tools/build.py`.
| `js/98-aide.js` | 3 boutons d'affichage 📱📲💻 + module **Aide** |
| `js/99-donnees.js` | Import / export uniformisés (Exporter tout / Importer, MeltAnalytics inclus) |
| `js/99-secret.js`, `js/99-securite.js`, `js/99-securite-ui.js` | Sécurité : clé d'utilisation, comptes + PIN, droits par rôle, journal |
| `tools/generer_cles.py`, `tools/secret.hex` | Générateur de clés (NE PAS DIFFUSER : `secret.hex` valide les clés) |
| `js/91-liens.js` | Liens entre modules : OF ↔ MeltAnalytics (n° d'OF), bandeau 🔗 Liens, création de fiches OF depuis Melt |

## Matrice de polycompétence (onglet Compétences du module Temps)
- `tools/melt_skills.js` : code injecté dans MeltAnalytics par `tools/integrer_meltanalytics.py` (onglet n°12 « Compétences »).
- Niveaux stockés dans `localStorage fch_comp_v1` (module `comp` : inclus dans Exporter tout, sauvegardes, droits groupe HAB).

## Réunion Top 10 rebut
- `js/92-top10.js` : module `top10` (menu Méthodes industrielles), stockage `fch_top10_v1` (module `top10`, inclus dans Exporter tout, droits : fiches/actions = Saisies, le reste = Suivis).

## Fusion / coulée
- `js/93-fusion.js` : module `fusion` (groupe Fonderie, avant Mesure & SPC), stockage `fch_fusion_v1`, tuile dashboard sous le bloc SPC sablerie (enveloppe de `dashSB`).

## Imports (fusion/coulée PDF, matrice, registre remarques)
- `js/94-lecture-pdf.js` + `vendor/pdfjs/` (pdf.js embarqué, compressé par `tools/build.py` dans `js/05-pdfjs.js`, chargé à la demande) : lecture des PDF fusion et coulée.
- `js/93-fusion.js` : import par lots (PDF/Excel/CSV/JSON), archivage des moules anciens.
- `js/95-matrice.js` + `tools/melt_skills.js` : import de la matrice de polyvalence (feuille OP), niveaux bruts dans `fch_comp_v1.mx`.
- `js/96-registre-rf.js` : registre historique des remarques (`fch_rfreg_v1`).
- `ofReadXlsx(buf,{sheet,keep})` : lecture d'une feuille nommée.

## Rapport mensuel
- `js/96-rapport.js` : module `rapport` (groupe Système qualité), stockage `fch_rapport_v1` ; compile PPAP, audits/PAC, Top 10, Melt (rebut), fiches de contrôle (VRS), fusion (analyses), SPC mécaniques, remarques ; saisies manuelles par mois ; export HTML / PDF / Excel.
- `js/96-comite.js` : module `comite` (`fch_comite_v1`) : registres ROC, livraisons, DDP, étalonnage, news, CAO ; calculs `cmRocCols`, `cmDdpM`, `cmPpm`… utilisés par `96-rapport.js`.

## Audit VRS (build 26/12)
Module `Audit VRS` (Système qualité) : audit terrain 10 questions OK/NOK par poste ; objectifs/jour travaillé 8 parachèvement, 4 fonderie, 4 qualité produit ; bilan mois/année ; import Excel/CSV ; section VRS du rapport mensuel alimentée. Affichage atelier : nouveaux indicateurs (audits VRS jour/mois, conformité VRS, ROC ouvertes, étalonnages en retard) et panneaux VRS / ROC.

## Version démo (build 26/12)
`python3 tools/build.py` produit aussi `dist/FonderieControlHub_DEMO.html` : stockage en mémoire (rien n'est écrit dans le navigateur), connexion automatique, données fictives (audits VRS, ROC, livraisons, étalonnage, reprise/rebut, indicateurs atelier). Sources : `demo/demo-pre.js`, `demo/demo-post.js`.

## Outils intégrés (build 26/12 22h)
modules-src/ : ddplab, meltquote (Développement produit) ; trial, issulab (Méthodes industrielles). js/96-outils.js : enregistrement des modules (FRAMES, MODS, NEWV), lien DDPlab → rapport mensuel. Droits : KEYMAP/MODGRP de 99-securite.js.

## Liens des outils intégrés (build 26/12 23h)
js/96-outils-liens.js : liaison DDPlab / Issulab / Trial / Meltquote avec liens des fiches (linksFor), dashboard, Affichage atelier (ddpl, issl, trl + panneau), rapport (section dev), barre de navigation et création de demande DDPlab depuis Meltquote.

## SPC fusion / ferrailles (build 27/12 00h)
js/96-spc-fusion.js (module fspc, store fch_fspc_v1) ; js/96-ferrailles.js (onglet Ferrailles & retours de Fusion, FU.stk : ini/ent/inv/px/min/retMin/retMax).

## Suivi parachèvement / contrôle qualité (build 27/12 01h)
tools/melt_prod.js (publie fch_melt_prod depuis Melt : agrégats mois/jour par opération, OF ouverts, file d'attente) → js/96-production.js (modules para, ctlq ; réglages fch_prod_v1). Relancer tools/integrer_meltanalytics.py après modification de melt_prod.js.

## Dashboard réorganisé (build 27/12 11h)
- Les sections du Dashboard suivent l'ordre, les groupes et les noms du menu de gauche.
- Nouveaux panneaux : Audit VRS, Meltquote (chiffrage), DDPlab (délais), Trial (essais), Issulab (projets / actions), SPC fusion, Suivi du parachèvement, Suivi du contrôle qualité (`js/97-dashboard.js`).
- Outils intégrés : bandeau Hub au-dessus de chaque outil (indicateurs, création d'une demande DDPlab depuis Meltquote, lien vers le Dashboard et le rapport) ; les pastilles flottantes sont supprimées.

## Essais mécaniques, registre VRS, parachèvement (build 27/12 15h)
- Module « Essais mécaniques » (`js/97-essais-meca.js`) : import de la feuille Saisie (IndexedDB), bilan mensuel / annuel, SPC par nuance, rapport mensuel, indicateur atelier « emcf ».
- Audit VRS : import du registre .xlsm (`js/97-vrs-registre.js`), clés par ligne, mise à jour sans doublon, 10 ou 12 questions, questionnaires par poste.
- Parachèvement / Contrôle qualité : lecture automatique des données Melt (`js/97-prodfix.js`), diagnostic explicite, données des autres modules.

## Sauvegarde / partage JSONBin (build 27/12 22h)
- `js/99-jsonbin.js` : panneau dans « Données ». Envoi de la base (modules au choix, MeltAnalytics compris) vers JSONBin.io, compressée (gzip + base64) et découpée en bins privés ; code / lien de partage `FCHJB1.…` à coller sur un autre appareil ; récupération par remplacement ou fusion (copie de sécurité JSON automatique avant).
- La politique de sécurité (`index.html`) autorise désormais `connect-src https://api.jsonbin.io` (seul accès réseau du Hub). Désactivé dans la version démo.
- La clé JSONBin est saisie par l'utilisateur et stockée dans ce navigateur (`fch_jsonbin_v1`), jamais dans le code. Utiliser une Access Key limitée, pas la Master Key.

## Mises à jour / imports (build 27/12 23h)
- `js/99-maj.js` : entrée de menu « Mises à jour (tous les imports) » sous le Dashboard. Dépôt multi-fichiers avec reconnaissance (registre VRS, essais mécaniques feuille Saisie, registre RF « Tableau synthèse », matrice feuille OP, JSON global / module / Melt) et tuiles d'état par source ; journal `fch_maj_v1`.

## Import MeltAnalytics depuis « Mises à jour » (build 28/12 08h)
- `tools/melt_prod.js` expose `window.fchImport(files)` dans MeltAnalytics (même traitement que son bouton d'import). `js/99-maj.js` (`majMelt`) lance une instance Melt cachée, importe, supprime les instances Melt ouvertes (données périmées) et republie `fch_melt_prod`. Régénérer avec `tools/integrer_meltanalytics.py`.
- Test de non-régression : 50 modules ouverts sur PC et iPhone sans erreur.

## Quota localStorage (build 28/12 10h)
- `js/05-pub.js` (`FCHPUB`) : les résumés Melt (`fch_melt_prod`, `fch_melt_of`, `fch_melt_sum`) sont écrits dans localStorage si possible, sinon gardés en mémoire + IndexedDB (`fch_pub`). Melt publie via `fchPut` (parent.FCHPUB). La page « Mises à jour » affiche l'occupation du stockage.

## Mode local sans mot de passe (build 28/12 11h)
- `cfg.nopw` (défaut vrai) dans `js/99-securite.js` : licence virtuelle, `login()` sans PIN, 5 profils créés au premier lancement (`seedProfiles`). Écran « Qui utilise le site ? » (`SECUI.pickP`). Réglage réversible dans Droits par rôle (demande alors un PIN administrateur et une clé). Les droits par rôle, le journal et les gardes d'écriture sont inchangés.
- Tests : les en-têtes de test cliquent `.sprof[data-role="admin"]`.

## Essais ↔ chimie ↔ TTH (build 28/12 18h)
- `js/97-essais-liens.js` : liaison essai → fiche de coulée (`emFiche`, repère + QAD + date) → analyse finale (`emChim`), onglets « Chimie ↔ essais » et « TTH et interactions » de `97-essais-meca.js`, courbes de four stockées dans IndexedDB `fch_emec` (clé `T`, exportées avec le module `emec`), vue `tt` mutualisée avec les essais.

## Optimisation (build 28/12 22h)
- `tools/build.py` : sources des modules intégrés stockées en texte (plus en base64) ; les fichiers livrés sont **auto-décompressants** (gzip + `DecompressionStream`, ≈ −49 % : 2,9 → 1,5 Mo). Variante non compressée de secours : `dist/*_brut.html` (navigateur ancien).
- Audits VRS stockés au format compact `v2` (dictionnaire secteur / poste / auditeur, date en jours) : −49 % dans localStorage, sans perte, relecture transparente des anciennes données (`VRZ` dans `js/96-vrs.js`, `FCHCODEC` pour le garde-fou de droits).
