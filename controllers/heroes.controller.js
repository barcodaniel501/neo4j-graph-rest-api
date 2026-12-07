//3 Consultas a la BD, con GET 

const { response, request } = require('express')
const { Op } = require('sequelize');
const { Heroes } = require('../models/mySqlHeroes.model');
const { bdmysqlNube } = require('../database/mySqlConnection');
const { CasaProductora } = require('../models/casaProductora.model');
//SELECT * FROM heroes
// Para mostrar el nombre de la casa productora junto a cada héroe
const incluirProductora =  {
    model: CasaProductora,
    as: 'productora',
    attributes: ['id', 'nombre', 'pais']
};

//SELECT * FROM heroes
const heroesGet = async (req, res = response) => {
    try {
        const unosHeroes = await Heroes.findAll({ include: incluirProductora });

        res.json({
            ok: true,
            data: unosHeroes
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        })
    }
}

//SELECT * FROM heroes WHERE id = ?
const heroeIdGet = async (req, res = response) => {
    const { id } = req.params;

    try {
        const unHeroe = await Heroes.findByPk(id, { include: incluirProductora });

        if (!unHeroe) {
            return res.status(404).json({
                ok: false,
                msg: 'No existe un heroe con el id: ' + id
            })
        }

        res.json({
            ok: true,
            data: unHeroe
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        })
    }
}

const heroesComoGet = async (req = request, res = response) => {
    const { termino } = req.params;

    try {
        // Con replacements el término va como parámetro y no concatenado en el SQL
        const [results, metadata] = await bdmysqlNube.query(
            "SELECT UPPER(h.nombre) as nombre, h.bio, h.casa, c.nombre as productora" +
            " FROM heroes h" +
            " LEFT JOIN casas_productoras_heroes c ON c.id = h.productora_id" +
            " WHERE h.nombre LIKE :termino" +
            " ORDER BY h.nombre",
            { replacements: { termino: `%${termino}%` } }
        );

        res.json({
            ok: true,
            data: results,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        });
    }
};

const heroesPost = async (req, res = response) => {
    const { nombre, bio, img, aparicion, casa, productora_id } = req.body;

    try {
        const existeHeroe = await Heroes.findOne({ where: { nombre: nombre } });

        if (existeHeroe) {
            return res.status(400).json({
                ok: false,
                msg: 'Ya existe un Heroe llamado: ' + nombre
            })
        }

        // Cada héroe debe quedar asignado a una productora existente.
        const productora = productora_id == null ? null : await CasaProductora.findByPk(productora_id);
        if (!productora) {
            return res.status(400).json({ ok: false, msg: 'Debe indicar un productora_id de una Casa Productora existente' });
        }

        // Guardar en BD
        const heroe = await Heroes.create({ nombre, bio, img, aparicion, casa, productora_id });

        res.status(201).json({
            ok: true,
            msg: 'Heroe INSERTADO',
            data: heroe
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        })
    }
}

const heroePut = async (req, res = response) => {
    const { id } = req.params;
    const { nombre, bio, img, aparicion, casa, productora_id } = req.body;

    try {
        const heroe = await Heroes.findByPk(id);

        if (!heroe) {
            return res.status(404).json({
                ok: false,
                msg: 'No existe un heroe con el id: ' + id
            })
        }

        const productoraFinal = productora_id === undefined ? heroe.productora_id : productora_id;
        const productora = productoraFinal == null ? null : await CasaProductora.findByPk(productoraFinal);
        if (!productora) {
            return res.status(400).json({ ok: false, msg: 'El héroe debe quedar asignado a una Casa Productora existente' });
        }

        // Si cambia el nombre, verificar que no lo tenga otro héroe
        if (nombre) {
            const otroHeroe = await Heroes.findOne({
                where: { nombre: nombre, id: { [Op.ne]: id } }
            });

            if (otroHeroe) {
                return res.status(400).json({
                    ok: false,
                    msg: 'Ya existe otro Heroe llamado: ' + nombre
                })
            }
        }

        // Solo se actualizan los campos que llegaron en el body (y nunca el id)
        const datos = Object.fromEntries(
            Object.entries({ nombre, bio, img, aparicion, casa, productora_id })
                .filter(([, valor]) => valor !== undefined)
        );

        await heroe.update(datos);

        res.json({
            ok: true,
            msg: "Heroe ACTUALIZADO",
            data: heroe
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el Administrador',
            err: error
        })
    }
}

const heroeDelete = async (req, res = response) => {
   
    const { id } = req.params;

    console.log(id);
 
    try {

        const heroe = await Heroes.findByPk(id);

        if (!heroe) {
            return res.status(404).json({ok:false,
                msg: 'No existe un heroe con el id: ' + id
            })
        }

        //Borrado Logico.
        //await heroe.update({estado:false});

        //Borrado de la BD
        await heroe.destroy();

        res.json({ok:true,
            msg:"Heroe ELIMINADO",
            heroe:heroe,
        });
   

    } catch (error) {
        console.log(error);
        res.status(500).json({ok:false,
            msg: 'Hable con el Administrador',
            err: error
        })


    }
}





module.exports = {
    incluirProductora,

    heroesGet,
    heroeIdGet,
    heroesComoGet,
    
    //CREATE
    heroesPost,

    //UPDATE
    heroePut,

    //DELETE
    heroeDelete

}
