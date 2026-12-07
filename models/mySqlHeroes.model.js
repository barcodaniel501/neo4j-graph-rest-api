const { DataTypes } = require('sequelize');
const { bdmysqlNube } = require('../database/mySqlConnection');
const { CasaProductora } = require('./casaProductora.model');


const Heroes = bdmysqlNube.define('heroes',
    {
        // Model attributes are defined here
        'id': {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },


        'nombre': {
            type: DataTypes.STRING,
            allowNull: false
            // allowNull defaults to true
        },

        'bio': {
            type: DataTypes.TEXT,
            allowNull: false
            // allowNull defaults to true
        },
        'img': {
            type: DataTypes.STRING,
            allowNull: false
            // allowNull defaults to true
        },
        'aparicion': {
            type: DataTypes.DATE
            // allowNull defaults to true
        },
        'casa': {
            type: DataTypes.STRING
            // allowNull defaults to true
        },
       'productora_id': {
            type: DataTypes.INTEGER
            // allowNull defaults to true
        },


    },


    {
        //Maintain table name don't plurilize
        freezeTableName: true,


        // I don't want createdAt
        createdAt: false,


        // I don't want updatedAt
        updatedAt: false
    }
);

// Un Héroe pertenece a una Casa Productora
Heroes.belongsTo(CasaProductora, { foreignKey: 'productora_id', as: 'productora' });
CasaProductora.hasMany(Heroes, { foreignKey: 'productora_id', as: 'heroes' });




module.exports = {
    Heroes,
}
