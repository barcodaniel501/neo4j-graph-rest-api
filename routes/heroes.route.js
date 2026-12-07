const { Router } = require('express');
const { check, param } = require('express-validator');

const { heroesGet,
        heroeIdGet,
        heroesComoGet,
        heroesPost,
        heroePut,
        heroeDelete
} = require('../controllers/heroes.controller');

const { validarJWT } = require('../middlewares/validar-jwt');
const { validarCampos } = require('../middlewares/validar-campos');
const { existeHeroePorIdMySql } = require('../helpers/db-validatorsMySql');

const router = Router();

// El PUT necesita al menos un campo en el body
const bodyNoVacio = (req, res, next) => {
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ ok: false, msg: 'Debe enviar al menos un campo en el body' });
    }
    next();
};

//SELECT
router.get('/', validarJWT, heroesGet);

// 1
router.get('/:id',
    validarJWT,
    param('id').isInt({ min: 1 }).withMessage('El id debe ser un número entero'),
    validarCampos,
    heroeIdGet);

// 2
router.get('/como/:termino',
    validarJWT,
    param('termino').trim().notEmpty().withMessage('El término de búsqueda es obligatorio').bail()
        .isLength({ max: 100 }).withMessage('El término no puede pasar de 100 caracteres'),
    validarCampos,
    heroesComoGet);

//INSERT
router.post('/',
    validarJWT,
    // 3
    check('nombre').trim().notEmpty().withMessage('El nombre es obligatorio').bail()
        .isLength({ max: 255 }).withMessage('El nombre no puede pasar de 255 caracteres'),
    // 4
    check('bio').trim().notEmpty().withMessage('La biografía es obligatoria'),
    // 5
    check('img').trim().notEmpty().withMessage('La imagen es obligatoria').bail()
        .isLength({ max: 255 }).withMessage('La imagen no puede pasar de 255 caracteres'),
    // 6
    check('aparicion').optional()
        .isISO8601({ strict: true }).withMessage('La fecha de aparición debe ser válida (AAAA-MM-DD)'),
    // 7
    check('casa').optional()
        .isString().withMessage('La casa debe ser texto').bail()
        .isLength({ max: 255 }).withMessage('La casa no puede pasar de 255 caracteres'),
    // 8
    check('productora_id').notEmpty().withMessage('La casa productora es obligatoria').bail()
        .isInt({ min: 1 }).withMessage('La casa productora debe ser un número entero'),
    validarCampos,
    heroesPost);

//UPDATE
router.put('/:id',
    validarJWT,
    // 9
    param('id').isInt({ min: 1 }).withMessage('El id debe ser un número entero').bail()
        .custom(existeHeroePorIdMySql),
    bodyNoVacio,
    // 10
    check('nombre').optional()
        .trim().notEmpty().withMessage('El nombre no puede estar vacío').bail()
        .isLength({ max: 255 }).withMessage('El nombre no puede pasar de 255 caracteres'),
    // 11
    check('bio').optional()
        .trim().notEmpty().withMessage('La biografía no puede estar vacía'),
    // 12
    check('img').optional()
        .trim().notEmpty().withMessage('La imagen no puede estar vacía').bail()
        .isLength({ max: 255 }).withMessage('La imagen no puede pasar de 255 caracteres'),
    // 13
    check('aparicion').optional()
        .isISO8601({ strict: true }).withMessage('La fecha de aparición debe ser válida (AAAA-MM-DD)'),
    // 14
    check('casa').optional()
        .isString().withMessage('La casa debe ser texto').bail()
        .isLength({ max: 255 }).withMessage('La casa no puede pasar de 255 caracteres'),
    // 15
    check('productora_id').optional()
        .isInt({ min: 1 }).withMessage('La casa productora debe ser un número entero'),
    validarCampos,
    heroePut);

//DELETE
router.delete('/:id',
    validarJWT,
    // 16
    param('id').isInt({ min: 1 }).withMessage('El id debe ser un número entero').bail()
        .custom(existeHeroePorIdMySql),
    validarCampos,
    heroeDelete);

module.exports = router;