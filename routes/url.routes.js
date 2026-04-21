const express = require("express");
const router = express.Router();

const { createShortUrl, redirectUrl, deactivateUrl, activateUrl } = require("../controllers/url.controller");

router.post("/", createShortUrl);
router.get("/:shortUrl", redirectUrl);
router.put("/deactivate/:id", deactivateUrl);
router.put("/activate/:id", activateUrl);


module.exports = router;