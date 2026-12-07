// routes/personaNeo.route.js

const {validarCampos} = require('../middlewares/validar-campos');
const { existePaisPorId,existeCiudadEnPais,existePersonaPorId,noExistePersonaPorId} = require('../helpers/db-validatorsNeo4j');
const { check } = require('express-validator');

const { Router } = require('express');
const { createPersona,
    getAllPersonas,
    getPersonaById,
    updatePersona,
    deletePersona
    } = require('../controllers/personasNeo.controller');

const router = Router();

router.post('/',
    check('id', 'El id es obligatorio').not().isEmpty(),
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('id').custom(noExistePersonaPorId ),
    check('pais_nacimiento').custom( existePaisPorId ),
    check('ciudad_nacimiento').custom( existeCiudadEnPais ),
    validarCampos,
    createPersona);

router.get('/', getAllPersonas);
router.get('/:id',
    check('id').custom( existePersonaPorId ),
    validarCampos,
    getPersonaById);
router.put('/:id',
    check('id').custom( existePersonaPorId ),
    check('pais_nacimiento').if(check('ciudad_nacimiento').exists()).custom( existePaisPorId ),
    check('ciudad_nacimiento').optional().custom( existeCiudadEnPais ),
    validarCampos,
    updatePersona);
router.delete('/:id',
    check('id').custom( existePersonaPorId ),
    validarCampos,
    deletePersona);

module.exports = router;
