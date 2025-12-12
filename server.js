const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const connectDB = require('./config/db');

require('dotenv').config();

// Conectar a la base de datos
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(cors());
app.use(express.json());


// Importar rutas
app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/reservas', require('./routes/reservas'));
app.use('/api/contactos', require('./routes/contactos'));  
app.use('/api/eventos', require('./routes/eventos'));
app.use('/api/inventario', require('./routes/Inventario'));
app.use('/api/graficas', require('./routes/graficas'));
app.use('/api/cargaMasiva', require('./routes/cargaMasivaRoutes'));
app.use('/api/colaboradores', require('./routes/colaboradores'));
app.use('/api/proveedores', require('./routes/proveedores'));

// WebSockets
io.on('connection', (socket) => {
    console.log('Usuario conectado');

    socket.on('mensaje', (data) => {
        console.log(data);
    });

    socket.on('disconnect', () => {
        console.log('Usuario desconectado');
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
