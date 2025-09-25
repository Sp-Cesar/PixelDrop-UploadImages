const mysql = require('mysql');
const route = require('../routes');

const conexion = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'dbpixeldrop'
});

conexion.connect((error)=>{
    if(error){
        console.error('El error de conexion es: '+error);
        return
    }
    console.log('Se conecto exitosamente a la BD MySQL!!!!');
});

module.exports = conexion;