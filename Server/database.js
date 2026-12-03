
const Connection = require('tedious').Connection;

const config = {
    server: process.env.DB_SERVER,
    authentication: {
        type: 'default',
        options: {
            userName: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD
        }
    },
    options: {
        port: Number(process.env.DB_PORT || 1433),
        encrypt: true,
        trustServerCertificate: true,
        database: process.env.DB_NAME
    }
};

const connection = new Connection(config);

connection.on('connect', function(err) {
    if (err) {
        console.error('Kết nối thất bại:', err);
    } else {
        console.log('Connected to SQL Server!');
    }
});

connection.connect();

module.exports = connection;
