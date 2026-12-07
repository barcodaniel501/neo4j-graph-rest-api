// routes/ciudadNeo.route.js

const {validarCampos} = require('../middlewares/validar-campos');
const { existePaisPorId,existeCiudadPorNombre,noExisteCiudadPorNombre,ciudadSinDependencias} = require('../helpers/db-validatorsNeo4j');
const { body, param } = require('express-validator');

const { Router } = require('express');
const { createCiudad,
    getAllCiudades,
    getCiudadByNombre,
    getCiudadesByPais,
    updateCiudad,
    deleteCiudad
    } = require('../controllers/ciudadesNeo.controller');

const router = Router();

router.post('/',
    body('nombre', 'El nombre es obligatorio').not().isEmpty(),
    body('pais', 'El país es obligatorio').not().isEmpty(),
    body('nombre').custom( noExisteCiudadPorNombre ),
    body('pais').custom( existePaisPorId ),
    validarCampos,
    createCiudad);

router.get('/', getAllCiudades);

//Ciudades que pertenecen a un País
router.get('/pais/:id',
    param('id').custom( existePaisPorId ),
    validarCampos,
    getCiudadesByPais);

router.get('/:nombre',
    param('nombre').custom( existeCiudadPorNombre ),
    validarCampos,
    getCiudadByNombre);
router.put('/:nombre',
    param('nombre').custom( existeCiudadPorNombre ),
    body('pais').optional().custom( existePaisPorId ),
    validarCampos,
    updateCiudad);
router.delete('/:nombre',
    param('nombre').custom( existeCiudadPorNombre ),
    param('nombre').custom( ciudadSinDependencias ),
    validarCampos,
    deleteCiudad);

module.exports = router;
