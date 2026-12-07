const { Router } = require('express');
const { check } = require('express-validator');

const {
    casasProductorasGet,
    casasProductorasGetById,
    casasProductorasGetByTexto,
    casasProductorasPost,
    casasProductorasPut,
    casasProductorasDelete
} = require('../controllers/casas-productoras.controller');

const { validarJWT } = require('../middlewares/validar-jwt');
const { validarCampos } = require('../middlewares/validar-campos');
const { existeCasaProductoraPorId } = require('../helpers/db-validatorsMySql');

const router = Router();

// SELECT todas
router.get('/',
    validarJWT,
    casasProductorasGet);

// SELECT por texto (va antes de '/:id' por claridad)
router.get('/buscar/:texto',
    validarJWT,
    check('texto', 'El texto de búsqueda es obligatorio').trim().notEmpty(),
    validarCampos,
    casasProductorasGetByTexto);

// SELECT por id
router.get('/:id',
    validarJWT,
    check('id').isInt().withMessage('El id debe ser un número entero'),
    check('id').custom(existeCasaProductoraPorId),
    validarCampos,
    casasProductorasGetById);

// INSERT
router.post('/',
    validarJWT,
    check('nombre', 'El nombre es obligatorio').trim().notEmpty(),
    check('nombre', 'El nombre no puede pasar de 100 caracteres').isLength({ max: 100 }),
    check('pais', 'El país es obligatorio').trim().notEmpty(),
    check('pais', 'El país no puede pasar de 100 caracteres').isLength({ max: 100 }),
    check('tipo_medio', 'El tipo de medio no puede pasar de 100 caracteres').optional().isLength({ max: 100 }),
    check('heroes_famosos', 'Los héroes famosos deben ser texto').optional().isString(),
    validarCampos,
    casasProductorasPost);

// UPDATE
router.put('/:id',
    validarJWT,
    check('id').isInt().withMessage('El id debe ser un número entero'),
    check('id').custom(existeCasaProductoraPorId),
    check('nombre', 'El nombre no puede estar vacío').optional().trim().notEmpty(),
    check('nombre', 'El nombre no puede pasar de 100 caracteres').optional().isLength({ max: 100 }),
    check('pais', 'El país no puede estar vacío').optional().trim().notEmpty(),
    check('tipo_medio', 'El tipo de medio no puede pasar de 100 caracteres').optional().isLength({ max: 100 }),
    check('heroes_famosos', 'Los héroes famosos deben ser texto').optional().isString(),
    validarCampos,
    casasProductorasPut);

// DELETE
router.delete('/:id',
    validarJWT,
    check('id').isInt().withMessage('El id debe ser un número entero'),
    check('id').custom(existeCasaProductoraPorId),
    validarCampos,
    casasProductorasDelete);

module.exports = router;