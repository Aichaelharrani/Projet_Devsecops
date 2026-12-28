# SAST et SCA : procédure et résultats

## Scénario 1 : Semgrep
Risque : injection SQL.
1. `sh scripts/scan.sh reference`
2. `git switch -c lab/sast`
3. `cp lab/SearchLab.java.txt src/main/java/ma/enset/tasks/service/SearchLab.java`
4. `sh scripts/scan.sh sast-defaut`, puis `semgrep scan --config semgrep-rules.yml src`
5. Correction : remplacer la concaténation par `:title` puis `.setParameter("title", title)`.
6. `semgrep scan --config semgrep-rules.yml src` puis `sh scripts/scan.sh sast-apres`

| Fichier | Ligne | Règle | Gravité | Vrai ou faux positif | Décision |
|---|---|---|---|---|---|
| SearchLab.java | 6 | sql-concatenation | ERROR | Vrai positif : paramètre concaténé dans le SQL (code de labo non exposé) | Corrigé avec un paramètre nommé |

Résultat : 1 alerte avant correction ; 0 alerte après (102 règles exécutées sur 12 fichiers).

Commande pour le pipeline : `semgrep scan --config p/java --config semgrep-rules.yml --error src`

## Scénario 2 : Trivy
Risque : dépendance avec une CVE connue.
Référence (avant ajout) : 0 vulnérabilité dans pom.xml.
1. `git switch main && git switch -c lab/sca`
2. Ajouter dans pom.xml `org.apache.commons:commons-text:1.9` (CVE-2022-42889).
3. `sh scripts/scan.sh sca-avant`
4. Passer à la version 1.10.0.
5. `mvn test` puis `sh scripts/scan.sh sca-apres`

L'application n'appelle pas cette bibliothèque : elle est présente, mais pas exploitable par l'API.

| CVE | Paquet | Version | Version corrigée | CVSS | EPSS / KEV | Utilisé et exposé ? | Priorité |
|---|---|---|---|---|---|---|---|
| CVE-2022-42889 | org.apache.commons:commons-text | 1.9 | 1.10.0 | 9.8 | 0,999 (27/12/2026) / absente de KEV | Non : aucun appel dans le code | Haute : critique et facile à corriger, mais non exploitable ici |
Résultat : 1 vulnérabilité CRITICAL avant correction ; 0 après.

Commande pour le pipeline : `trivy fs --scanners vuln --severity CRITICAL,HIGH --exit-code 1 .`
