const db = require("../models");

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

function parseGenreIds(genre_ids) {
  if (!genre_ids) return [];
  if (Array.isArray(genre_ids)) return genre_ids;
  if (typeof genre_ids === "string") {
    try {
      const parsed = JSON.parse(genre_ids);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return genre_ids
        .split(",")
        .map((id) => Number(id.trim()))
        .filter((id) => !Number.isNaN(id));
    }
  }
  return [genre_ids];
}

async function getAll(req, res) {
  try {
    const komik = await Komik.findAll({
      include: [
        {
          model: Penulis,
          as: "penulis",
          attributes: ["id", "nama", "email"]
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(200).json(komik);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function create(req, res) {
  try {
    const {
      judul,
      sinopsis,
      tahun_terbit,
      penulis_id,
      genre_ids
    } = req.body;

    const penulis = await Penulis.findByPk(penulis_id);
    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    const gambar = req.file ? req.file.filename : null;

    const komik = await Komik.create({
      judul,
      sinopsis,
      tahun_terbit,
      gambar,
      penulis_id
    });

    const parsedGenreIds = parseGenreIds(genre_ids);
    if (parsedGenreIds.length > 0) {
      const genres = await Genre.findAll({
        where: {
          id: parsedGenreIds
        }
      });

      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(komik.id, {
      include: [
        {
          model: Penulis,
          as: "penulis",
          attributes: ["id", "nama", "email"]
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(201).json({
      message: "Komik berhasil ditambahkan.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  getAll,
  create
};
