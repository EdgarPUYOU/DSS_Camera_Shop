# Focus — DSS de choix de caméra

Application web autonome en français qui recommande des appareils photo à partir de préférences personnalisées. Elle combine les poids AHP, le classement TOPSIS, une comparaison SAW, un catalogue modifiable et une matrice experte AHP avec contrôle du ratio de cohérence.

## Lancer l’application

Ouvrez `index.html` dans un navigateur moderne. Aucun serveur, installation de dépendances ou étape de compilation n’est nécessaire. Les préférences du catalogue et la matrice experte sont enregistrées dans le `localStorage` du navigateur.

## Utilisation

1. Réglez l’importance de vos critères de 1 à 5 ou choisissez un profil rapide, puis cliquez sur **Calculer ma recommandation**.
2. Comparez les classements TOPSIS et SAW et développez une ligne pour voir les atouts et points à considérer.
3. Ajoutez ou modifiez les caméras et critères dans le catalogue. Le bouton **Réinitialiser** restaure les données initiales.
4. Ouvrez le **Mode expert** pour modifier les comparaisons par paires de Saaty et consulter les poids AHP et le ratio de cohérence (avertissement à partir de 0,10).

## Organisation

- `index.html` : structure et formulaires.
- `styles.css` : mise en page responsive.
- `ahp.js` : normalisation des priorités et cohérence AHP.
- `topsis.js` : classement TOPSIS et comparaison SAW.
- `app.js` : catalogue, interface, profils et persistance.
