const { DataTypes } = require('sequelize');
const { bdmysqlNube } = require('../database/mySqlConnection');

const CasaProductora = bdmysqlNube.define('casas_productoras_heroes',
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        nombre: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        pais: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        tipo_medio: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        heroes_famosos: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        fecha_creacion: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        // No pluralizar el nombre de la tabla
        freezeTableName: true,

        createdAt: false,
        updatedAt: false
    }
);

module.exports = {
    CasaProductora
}