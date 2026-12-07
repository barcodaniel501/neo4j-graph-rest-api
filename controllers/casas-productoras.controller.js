const { response } = require('express');
const { Op } = require('sequelize');
const { CasaProductora } = require('../models/casaProductora.model');


// INSERT: crear una casa productora
const casasProductorasPost = async (req, res = response) => {

    const { nombre, pais, tipo_medio, heroes_famosos } = req.body;

    try {
        // Evitar nombres duplicados
        const existeCasa = await CasaProductora.findOne({ where: { nombre: nombre } });

        if (existeCasa) {
            return res.status(400).json({
                ok: false,
                msg: 'Ya existe una Casa Productora con el nombre ' + nombre
            });
        }

        const casa = await CasaProductora.create({ nombre, pais, tipo_medio, heroes_famosos });

        res.status(201).json({
            ok: true,
            msg: 'Casa Productora Creada',
            data: casa
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        });
    }
}


// UPDATE: modificar una casa productora
const casasProductorasPut = async (req, res = response) => {

    const { id } = req.params;
    const { nombre, pais, tipo_medio, heroes_famosos } = req.body;

    try {
        const casa = await CasaProductora.findByPk(id);

        if (!casa) {
            return res.status(404).json({
                ok: false,
                msg: 'No existe una Casa Productora con el id ' + id
            });
        }

        // Si cambia el nombre, verificar que no lo tenga otra casa
        if (nombre) {
            const otraCasa = await CasaProductora.findOne({
                where: { nombre: nombre, id: { [Op.ne]: id } }
            });

            if (otraCasa) {
                return res.status(400).json({
                    ok: false,
                    msg: 'Ya existe otra Casa Productora con el nombre ' + nombre
                });
            }
        }

       const datos = Object.fromEntries(
    Object.entries({ nombre, pais, tipo_medio, heroes_famosos })
        .filter(([, valor]) => valor !== undefined)
);
await casa.update(datos);

        res.json({
            ok: true,
            msg: 'Casa Productora Modificada',
            data: casa
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        });
    }
}


// DELETE: eliminar una casa productora
const casasProductorasDelete = async (req, res = response) => {

    const { id } = req.params;

    try {
        const casa = await CasaProductora.findByPk(id);

        if (!casa) {
            return res.status(404).json({
                ok: false,
                msg: 'No existe una Casa Productora con el id ' + id
            });
        }

        await casa.destroy();

        res.json({
            ok: true,
            msg: 'Casa Productora Eliminada',
            data: casa
        });

    } catch (error) {
        console.log(error);

        // La llave foránea impide borrar una casa que tiene héroes asignados
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(409).json({
                ok: false,
                msg: 'No se puede eliminar: la Casa Productora tiene Héroes asociados'
            });
        }

        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        });
    }
}


// SELECT * FROM casas_productoras_heroes
const casasProductorasGet = async (req, res = response) => {

    try {
        const casas = await CasaProductora.findAll();

        res.json({
            ok: true,
            data: casas
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        });
    }
}


// SELECT por id
const casasProductorasGetById = async (req, res = response) => {

    const { id } = req.params;

    try {
        const casa = await CasaProductora.findByPk(id);

        if (!casa) {
            return res.status(404).json({
                ok: false,
                msg: 'No existe una Casa Productora con el id ' + id
            });
        }

        res.json({
            ok: true,
            data: casa
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        });
    }
}


// SELECT por texto (nombre, país, tipo de medio o héroes famosos)
const casasProductorasGetByTexto = async (req, res = response) => {

    const { texto } = req.params;
    const patron = `%${texto}%`;

    try {
        const casas = await CasaProductora.findAll({
            where: {
                [Op.or]: [
                    { nombre: { [Op.like]: patron } },
                    { pais: { [Op.like]: patron } },
                    { tipo_medio: { [Op.like]: patron } },
                    { heroes_famosos: { [Op.like]: patron } },
                ]
            }
        });

        res.json({
            ok: true,
            data: casas
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        });
    }
}


module.exports = {
    casasProductorasPost,
    casasProductorasPut,
    casasProductorasDelete,
    casasProductorasGet,
    casasProductorasGetById,
    casasProductorasGetByTexto,
}