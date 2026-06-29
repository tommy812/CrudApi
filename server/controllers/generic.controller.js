// controllers/genericController.js


// controllers/genericControllers.js
const createMany = (Model) => async (req, res) => {
    try {
        // Ensure that the request body contains an array of documents
        if (!Array.isArray(req.body)) {
            return res.status(400).json({ message: 'Request body must be an array of documents.' });
        }

        // Optionally, validate each document before insertion
        // This can be enhanced based on your validation requirements

        // Use insertMany for bulk insertion
        const documents = await Model.insertMany(req.body, { ordered: false });

        res.status(201).json({
            message: `${documents.length} documents created successfully.`,
            data: documents,
        });
    } catch (error) {
        console.error('Error in createMany:', error);

        // Handle duplicate key errors or validation errors
        if (error.name === 'BulkWriteError') {
            return res.status(400).json({
                message: 'Some documents could not be created.',
                details: error.writeErrors.map((err) => ({
                    index: err.index,
                    code: err.code,
                    errmsg: err.errmsg,
                    op: err.op,
                })),
            });
        }

        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
};



// Get All Documents
const getAll = (Model) => async (req, res) => {
    try {
        const documents = await Model.find({});
        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Single Document by ID
const getOne = (Model) => async (req, res) => {
    try {
        const { id } = req.params;
        const document = await Model.findById(id);
        if (!document) {
            return res.status(404).json({ message: `${Model.modelName} not found` });
        }
        res.status(200).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a New Document
const createOne = (Model) => async (req, res) => {
    try {
        const document = await Model.create(req.body);
        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update a Document by ID
const updateOne = (Model) => async (req, res) => {
    try {
        const { id } = req.params;
        const updatedDocument = await Model.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
        if (!updatedDocument) {
            return res.status(404).json({ message: `${Model.modelName} not found` });
        }
        res.status(200).json(updatedDocument);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete a Document by ID
const deleteOne = (Model) => async (req, res) => {
    try {
        const { id } = req.params;
        const deletedDocument = await Model.findByIdAndDelete(id);
        if (!deletedDocument) {
            return res.status(404).json({ message: `${Model.modelName} not found` });
        }
        res.status(200).json({ message: `${Model.modelName} deleted successfully` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAll,
    getOne,
    createOne,
    createMany,
    updateOne,
    deleteOne
};
