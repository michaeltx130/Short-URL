const db = require("../db");

// generar código corto
function generarCodigo() {
  return Math.random().toString(36).substring(2, 8);
}

// verificar si existe (para evitar colisión)
function existeCodigo(codigo) {
  return new Promise((resolve, reject) => {
    db.query(
      "SELECT * FROM urls WHERE shortUrl = ?",
      [codigo],
      (err, results) => {
        if (err) reject(err);
        resolve(results.length > 0);
      }
    );
  });
}

const createShortUrl = async (req, res) => {
  const { email, originalUrl } = req.body;

  if (!email || !originalUrl) {
    return res.status(400).json({ message: "Faltan datos" });
  }

  try {
    new URL(originalUrl);
  } catch (error) {
    return res.status(400).json({ message: "URL inválida" });
  }

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, users) => {
    if (err) return res.status(500).json(err);

    if (users.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const user = users[0];

    try {
      let shortUrl;
      let existe = true;

      while (existe) {
        shortUrl = generarCodigo();
        existe = await existeCodigo(shortUrl);
      }

      const query = `
        INSERT INTO urls (originalUrl, shortUrl, userId, isActive)
        VALUES (?, ?, ?, true)
      `;

      db.query(query, [originalUrl, shortUrl, user.id], (err, result) => {
        if (err) return res.status(500).json(err);

        res.json({
          shortUrl: `http://localhost:3000/url/${shortUrl}`
        });
      });

    } catch (error) {
      res.status(500).json(error);
    }
  });
};

const redirectUrl = (req, res) => {
  const { shortUrl } = req.params;

  const query = "SELECT * FROM urls WHERE shortUrl = ?";

  db.query(query, [shortUrl], (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length === 0) {
      return res.status(404).json({ message: "URL no encontrada" });
    }

    const url = results[0];

    if (!url.isActive) {
      return res.status(403).json({ message: "URL desactivada" });
    }

    res.redirect(url.originalUrl);
  });
};

const deactivateUrl = (req, res) => {
  const { id } = req.params;

  const query = "UPDATE urls SET isActive = false WHERE id = ?";

  db.query(query, [id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "URL no encontrada" });
    }

    res.json({ message: "URL desactivada" });
  });
};

const activateUrl = (req, res) => {
  const { id } = req.params;

  const query = "UPDATE urls SET isActive = true WHERE id = ?";

  db.query(query, [id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "URL no encontrada" });
    }

    res.json({ message: "URL activada" });
  });
};

module.exports = { createShortUrl, redirectUrl, deactivateUrl, activateUrl };