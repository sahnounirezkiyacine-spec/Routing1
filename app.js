const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Configuration du moteur de template EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware pour les fichiers statiques (CSS)
app.use(express.static(path.join(__dirname, 'public')));

// Middleware personnalisé pour vérifier les heures d'ouverture
const workingHoursMiddleware = (req, res, next) => {
    const date = new Date();
    const day = date.getDay(); // 0 = Dimanche, 1 = Lundi, ..., 6 = Samedi
    const hour = date.getHours();

    // Vérifier si c'est un jour de semaine (lundi au vendredi) et entre 9h et 17h
    const isWorkingDay = day >= 1 && day <= 5;
    const isWorkingHour = hour >= 9 && hour < 17;

    if (isWorkingDay && isWorkingHour) {
        next(); // Continuer vers la route demandée
    } else {
        // Afficher une page d'indisponibilité
        res.status(503).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Application indisponible</title>
                <link rel="stylesheet" href="/css/style.css">
            </head>
            <body>
                <div class="container">
                    <h1>🚫 Application indisponible</h1>
                    <p>Notre application n'est accessible que pendant les heures d'ouverture :</p>
                    <p><strong>Lundi au Vendredi : 9h00 - 17h00</strong></p>
                    <p>Merci de revenir pendant ces horaires.</p>
                    <a href="/" class="btn">Vérifier à nouveau</a>
                </div>
            </body>
            </html>
        `);
    }
};

// Appliquer le middleware à toutes les routes
app.use(workingHoursMiddleware);

// Routes
app.get('/', (req, res) => {
    res.render('index', {
        title: 'Accueil',
        currentPage: 'home'
    });
});

app.get('/services', (req, res) => {
    res.render('services', {
        title: 'Nos Services',
        currentPage: 'services'
    });
});

app.get('/contact', (req, res) => {
    res.render('contact', {
        title: 'Nous Contacter',
        currentPage: 'contact'
    });
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).render('404', { title: 'Page non trouvée' });
});

// Démarrage du serveur
app.listen(port, () => {
    console.log(`Serveur démarré sur http://localhost:${port}`);
});