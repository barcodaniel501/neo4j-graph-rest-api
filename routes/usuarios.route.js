const { Router } = require('express');

const {
    usuariosPost,
    login,
    usuariosGet
} = require('../controllers/usuarios.controller');

const { validarJWT} = require('../middlewares/validar-jwt');


const { check } = require('express-validator');
const { validarCampos } = require('../middlewares/validar-campos');
const { existeUsuarioPorEmailMySql,noExisteUsuarioPorEmailMySql } = require('../helpers/db-validatorsMySql');


const router = Router();


router.post('/', 
    check('correo','El correo es obligatorio').isEmail(),
    check('correo').custom( noExisteUsuarioPorEmailMySql),
    validarCampos,

    usuariosPost);

router.post('/login', 
    
    //Valido que el correo se un correo Valido
    check('correo','El correo es invalido').isEmail(),
    //Valido que la contraseña no sea vacía 
    check('password','La contraseña es obligatoria').not().isEmpty(),
    check('correo').custom( existeUsuarioPorEmailMySql),
    
    validarCampos,

    login);

router.get('/', 
    
    validarJWT,

    usuariosGet);

module.exports = router;
