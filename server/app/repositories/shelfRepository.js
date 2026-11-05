const { Shelf, Product, ShelfProduct } = require('../models/associations');

exports.getAllShelves = async (req, res) => {
    try {
        const shelves = await Shelf.findAll();
        res.status(200).json(shelves);
    } catch (error) {
        res.status(500).json({message : "ERROR FINDING SHELVES: " + error.message});
    }
}

exports.getShelfById = async (req, res) => {
    try {
        const id = req.params.id;
        const shelf = await Shelf.findByPk(id);
        res.status(200).json(shelf)
    } catch (error) {
        res.status(500).json({message: `ERROR FINDING THE SHELF ${id}: ` + error.message});
    }
}

exports.createShelf = async (req, res) => {
    try {
        const {location, shelf_space} = req.body;
        const shelf = await Shelf.create({
            location,
            shelf_space
    });
        res.status(201).json({message: 'Shelf created', shelf});
    } catch (error) {

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: 'A shelf with this location and shelf space already exists',});
        }
        res.status(500).json({message : "ERROR CREATING SHELF: " + error.message});
    }
}

exports.updateShelf = async (req, res) => {
  try {
    const { id } = req.params;
    const { location, shelf_space } = req.body;

    const shelf = await Shelf.findByPk(id);
    if (!shelf) {
      return res.status(404).json({ message: 'Shelf not found' });
    }

    await shelf.update({
      location: location ?? shelf.location,
      shelf_space: shelf_space ?? shelf.shelf_space,
    });

    res.status(200).json({ message: 'Shelf updated', shelf });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        message: 'A shelf with this location and shelf space already exists',
      });
    }
    res.status(500).json({ message: 'ERROR UPDATING SHELF: ' + error.message });
  }
};

exports.deleteShelf = async (req, res) => {
    try {
        const id = req.params.id;

        const shelf = await Shelf.findByPk(id);
        if(!shelf) {
            return res.status(404).json({message: 'Shelf not found'});
        }

        await ShelfProduct.destroy({ where: { shelf_id: id } });

        await shelf.destroy(id);

        res.status(200).json({message: `Shelf id: ${id} deleted successfully`});
        
    } catch (error) {
        res.status(500).json({message : "ERROR DELETING SHELF: " + error.message});
    }
}
/*
const ShelfRepository = {
    async getAll() {
        return await Shelf.findAll();
    },

    async getById(id) {
        return await Shelf.findByPk(id);
    },

    async create(data) {
        return await Shelf.create(data);
    },

    async update(id, data) {
        await Shelf.update(data, {
            where: { id }
        });

        return await Shelf.findByPk(id);
    },

    async delete(id) {
        return await Shelf.destroy({
            where: { id }
        });
    },
*/
//     async getWithProducts(id) {
//         return await Shelf.findByPk(id, {
//             include: {
//                 model: Product,
//                 through: {
//                     attributes: ['quantity']
//                 }
//             }
//         });
//     }
// };

// module.exports = ShelfRepository;