const { response } = require('express');
const { Usuarios } = require('../models/usuarios.model');

const usuarioPublico = (usuario) => {
    const { password, ...datos } = usuario.toJSON();
    return datos;
};

const bcryptjs = require("bcryptjs");
const { generarJWT } = require("../helpers/generar-jwt");


const usuariosPost = async (req, res = response) => {


    //Desestructuracion de los Datos, desde el BODY, que es donde estamos pasando la informacion
    const { nombre, correo, password, img, rol, google } = req.body;


    const usuario = new Usuarios({ nombre, correo, password, img, rol, google });

    try {
       
        const existeUsuario = await Usuarios.findOne({ where: { correo: correo} });

        if (existeUsuario) {
            return res.status(400).json({ok:false,
                msg: 'Ya existe un Usuario con el correo ' + correo
            })
        }



        //Encryptar la constraseña
        const salt = bcryptjs.genSaltSync();
        //let unpassword = usuario.password;
        usuario.password = bcryptjs.hashSync(usuario.password, salt);



        // Guardar en BD
        await usuario.save();

        res.json({
            ok:true,
            msg:"Usuario Creado",
            data: usuarioPublico(usuario)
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

const login = async (req, res = response) => {
    const { correo, password } = req.body;

    try {
       
        const usuario = await Usuarios.findOne({ where: { correo: correo} });

       
        if (!usuario) {
            return res
                .status(400)
                .json({
                    ok: false,
                    msg: "Usuario / Password no son correctos - correo: " + correo,
                });
        }

        // Verificar si el usuario esta activo
        if (!usuario.estado) {
            return res
                .status(400)
                .json({
                    ok: false,
                    msg: "Usuario / Password no son correctos - estado: false",
                });
        }


        const validaPassword = bcryptjs.compareSync(password, usuario.password);
        // Verificar la contraseña

        if (!validaPassword) {
            return res
                .status(400)
                .json({
                    ok: false,
                    msg: "Usuario / Password no son correctos - password",
                });
        }


        // Generar el JWT
        const token = await generarJWT(usuario.id);

        res.json({
            ok: true,
            msg: "Login ok",
            usuario: usuarioPublico(usuario),
            token,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            ok: false,
            msg: "Hable con el Administrador...",
            error: error,
        });
    }
};


//SELECT * FROM usuarios
const usuariosGet = async (req, res = response) => {


    try {
        //select * from usuarios;
        const unosUsuarios = await Usuarios.findAll();


        res.json({
            ok: true,
            data: unosUsuarios.map(usuarioPublico)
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


module.exports = {
    usuariosPost,
    login,
    usuariosGet,
  
}






