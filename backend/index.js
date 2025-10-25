import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';

// Configuración inicial
const app = express();
app.use(cors()); // Permite que el frontend se conecte al backend
app.use(express.json()); // Permite al servidor entender JSON

// Conexión a la base de datos
const db = new sqlite3.Database('./database.db', (err) => {
    if(err){
        console.error("Error al abrir la base de datos", err.message);
    }
    else{
        console.log("Conectado a la base de datos SQLite");
        //Crear la tabla si no existe
        db.run(`CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            completed BOOLEAN DEFAULT 0
            )`);
    }
})

//Endpoints (Rutas de la API)

// 1.OBTENER TODAS LAS TAREAS (READ)
app.get('/api/tasks', (req, res) => {
    db.all("SELECT * FROM tasks ORDER BY id DESC", [], (err, rows) => {
        if(err){
            res.status(500).json({"error": err.message});
            return;
        }
        res.json({tasks: rows});
    });
});

//2. CREAR una nueva tarea (Create)
app.post('/api/tasks', (req, res) => {
    const { title } = req.body;
    if(!title){
        return res.status(400).json({"error": "El titulo es requerido"});
    }
    const stmt = db.prepare("INSERT INTO tasks (title) VALUES (?)");
    stmt.run(title, function(err) {
        if(err){
            res.status(500).json({"error": err.message});
            return;
        }
        res.status(201).json({id: this.lastID, title: title, completed: 0});
    });
    stmt.finalize();
})

//3. ACTUALIZAR  una tarea (Update)
app.put('/api/tasks/:id', (req, res) => {
    const { completed } = req.body;
    const { id } = req.params;

    db.run(`UPDATE tasks SET completed = ? WHERE id = ?`, [completed, id], function(err){
        if(err){
            res.status(500).json({"error": err.message});
            return;
        }
        res.json({ changes: this.changes });
    });
});

//4. BORRAR  una tarea (Delete)
app.delete('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM tasks WHERE id = ?`, id, function(err){
        if(err){
            res.status(500).json({ "error": err.message });
            return;
        }
        res.json({ deleted: this.changes });
    });
});

//Iniciar el Servidor
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});