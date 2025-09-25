const express = require('express');
const app = express();

// Middleware para archivos estáticos (CSS, imágenes, JS)
app.use(express.static('public'));

app.set('view engine', 'ejs');

app.use('/', require('./routes'));

app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});