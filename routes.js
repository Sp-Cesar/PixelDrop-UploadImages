const express = require('express');
const route = express.Router();
const controller = require('./controllers/controller');
const conexion = require('./model/db')

route.get('/', (req, res) => {
    conexion.query('SELECT * FROM images ORDER BY id DESC', (error, result) => {
        if (error) throw error;
        res.render('index', { images: result });
    });

});

route.post('/upload', controller.uploadImage);  


module.exports = route;