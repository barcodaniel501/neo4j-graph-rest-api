const { Sequelize } = require('sequelize');

// Credentials are read from environment variables (see .env.example).
// Never hardcode database credentials in source code.

// Local MySQL / MariaDB instance
const bdmysql = new Sequelize(
    process.env.MYSQL_DATABASE,
    process.env.MYSQL_USER,
    process.env.MYSQL_PASSWORD,
    {
        host: process.env.MYSQL_HOST || 'localhost',
        port: process.env.MYSQL_PORT || 3306,
        dialect: 'mysql'
    }
);


// Cloud-hosted MySQL instance
const bdmysqlNube = new Sequelize(
    process.env.MYSQL_CLOUD_DATABASE,
    process.env.MYSQL_CLOUD_USER,
    process.env.MYSQL_CLOUD_PASSWORD,
    {
        host: process.env.MYSQL_CLOUD_HOST,
        port: process.env.MYSQL_CLOUD_PORT || 3306,
        dialect: 'mysql'
    }
);

module.exports = {
    bdmysql, bdmysqlNube
}
