const db = require("../db");
const bcrypt = require("bcrypt");

// función para generar código simple
function generarCodigo() {
  return Math.random().toString(36).substring(2, 8);
}

const register = (req, res) => {
  const { email, password } = req.body;

  // 1. Validar datos
  if (!email || !password) {
    return res.status(400).json({ message: "Faltan datos" });
  }

  // 2. Verificar si el email ya existe
  const queryCheck = "SELECT * FROM users WHERE email = ?";
  db.query(queryCheck, [email], async (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length > 0) {
      return res.status(400).json({ message: "El email ya existe" });
    }

    try {
      // 3. Encriptar contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // 4. Generar código de verificación
      const code = generarCodigo();

      // 5. Guardar usuario
      const queryInsert = `
        INSERT INTO users (email, password, verificationCode, isVerified)
        VALUES (?, ?, ?, false)
      `;

      db.query(queryInsert, [email, hashedPassword, code], (err, result) => {
        if (err) return res.status(500).json(err);

        res.json({
          message: "Usuario registrado",
          verificationCode: code, // solo para pruebas
        });
      });
    } catch (error) {
      res.status(500).json(error);
    }
  });
};

const verify = (req, res) => {
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ message: "Faltan datos" });
  }

  const query = "SELECT * FROM users WHERE email = ?";

  db.query(query, [email], (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const user = results[0];

    // validar código
    if (user.verificationCode !== code) {
      return res.status(400).json({ message: "Código incorrecto" });
    }

    // actualizar usuario
    const updateQuery = "UPDATE users SET isVerified = true WHERE email = ?";

    db.query(updateQuery, [email], (err, result) => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Usuario verificado correctamente" });
    });
  });
};
const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Faltan datos" });
  }

  const query = "SELECT * FROM users WHERE email = ?";

  db.query(query, [email], async (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const user = results[0];

    try {
      // comparar contraseña
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(400).json({ message: "Contraseña incorrecta" });
      }

      // verificar si está verificado
      if (!user.isVerified) {
        return res.status(403).json({ message: "Usuario no verificado" });
      }

      res.json({ message: "Usuario válido" });
    } catch (error) {
      res.status(500).json(error);
    }
  });
};

module.exports = { register, verify, login };
