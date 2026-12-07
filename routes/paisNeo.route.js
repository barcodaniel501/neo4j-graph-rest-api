// routes/paisNeo.route.js

const {validarCampos} = require('../middlewares/validar-campos');
const { existePaisPorId,noExistePaisPorId,paisSinCiudades} = require('../helpers/db-validatorsNeo4j');
const { check } = require('express-validator');

const { Router } = require('express');
const { createPais,
    getAllPaises,
    getPaisById,
    updatePais,
    deletePais
    } = require('../controllers/paisesNeo.controller');

const router = Router();

router.post('/',
    check('id', 'El id es obligatorio').not().isEmpty(),
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('id').custom( noExistePaisPorId ),
    validarCampos,
    createPais);

router.get('/', getAllPaises);
router.get('/:id',
    check('id').custom( existePaisPorId ),
    validarCampos,
    getPaisById);
router.put('/:id',
    check('id').custom( existePaisPorId ),
    validarCampos,
    updatePais);
router.delete('/:id',
    check('id').custom( existePaisPorId ),
    check('id').custom( paisSinCiudades ),
    validarCampos,
    deletePais);

module.exports = router;
