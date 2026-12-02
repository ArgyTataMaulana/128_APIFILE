const express = require('express');
const connectDatabase = require('./config/db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

app.use('/api', require('./routes/api'));

app.use((err, req, res, next) => {
    if (err) {
        return res.status(400).json({
            message: err.message
        });
    }
    next();
});

async function startServer() {
    await connectDatabase();
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

startServer();
