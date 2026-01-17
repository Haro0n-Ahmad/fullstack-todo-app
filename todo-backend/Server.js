const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/todos';

mongoose.connect(mongoURI)
    .then(() => {
        console.log('✓ Connected to MongoDB');
    })
    .catch((error) => {
        console.error('✗ MongoDB connection error:', error);
        process.exit(1);
    });

// Todo Schema
const todoSchema = new mongoose.Schema({
    todo: {
        type: String,
        required: true,
        trim: true,
    },
    completed: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Todo Model
const Todo = mongoose.model('Todo', todoSchema);

// CRUD API Routes

// GET /api/todos - Fetch all todos
app.get('/api/todos', async (req, res) => {
    try {
        const todos = await Todo.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            data: todos,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching todos',
            error: error.message,
        });
    }
});

// POST /api/todos - Create a new todo
app.post('/api/todos', async (req, res) => {
    try {
        const { todo } = req.body;

        if (!todo || !todo.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Todo text is required',
            });
        }

        const newTodo = new Todo({
            todo: todo.trim(),
            completed: false,
        });

        const savedTodo = await newTodo.save();

        res.status(201).json({
            success: true,
            message: 'Todo created successfully',
            data: savedTodo,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating todo',
            error: error.message,
        });
    }
});

// PUT /api/todos/:id - Update a todo
app.put('/api/todos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { todo } = req.body;

        if (!todo || !todo.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Todo text is required',
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid todo ID',
            });
        }

        const updatedTodo = await Todo.findByIdAndUpdate(
            id,
            { todo: todo.trim() },
            { new: true, runValidators: true }
        );

        if (!updatedTodo) {
            return res.status(404).json({
                success: false,
                message: 'Todo not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Todo updated successfully',
            data: updatedTodo,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating todo',
            error: error.message,
        });
    }
});

// PATCH /api/todos/:id/toggle - Toggle todo completion status
app.patch('/api/todos/:id/toggle', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid todo ID',
            });
        }

        const todo = await Todo.findById(id);

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: 'Todo not found',
            });
        }

        todo.completed = !todo.completed;
        const updatedTodo = await todo.save();

        res.status(200).json({
            success: true,
            message: 'Todo toggled successfully',
            data: updatedTodo,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error toggling todo',
            error: error.message,
        });
    }
});

// DELETE /api/todos/:id - Delete a todo
app.delete('/api/todos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid todo ID',
            });
        }

        const deletedTodo = await Todo.findByIdAndDelete(id);

        if (!deletedTodo) {
            return res.status(404).json({
                success: false,
                message: 'Todo not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Todo deleted successfully',
            data: deletedTodo,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting todo',
            error: error.message,
        });
    }
});

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: err.message,
    });
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
