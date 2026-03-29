const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'super_secret_fruit_key'; // In prod, use .env

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database Connection
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false,
  }
);

// Models
const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
});

const Fruit = sequelize.define('Fruit', {
  name: { type: DataTypes.STRING, allowNull: false },
  emoji: { type: DataTypes.STRING, allowNull: false },
  color: { type: DataTypes.STRING, allowNull: false },
  userId: { type: DataTypes.INTEGER, allowNull: false }, 
});

// Associations
User.hasMany(Fruit, { foreignKey: 'userId' });
Fruit.belongsTo(User, { foreignKey: 'userId' });

// Database Sync and Server Start with Retry
const startServer = async () => {
  let retries = 5;
  while (retries) {
    try {
      await sequelize.authenticate();
      console.log('Database connected!');
      await sequelize.sync(); // Creates tables if not exist
      
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
      break;
    } catch (err) {
      console.log(`DB Connection failed. Retrying in 5s... (${retries} left)`);
      retries -= 1;
      await new Promise(res => setTimeout(res, 5000));
    }
  }
};

startServer();

// --- Routes ---

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashedPassword });
    res.status(201).json({ message: 'User created' });
  } catch (err) {
    res.status(400).json({ error: 'Username already exists' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY);
    res.json({ token, username: user.username });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get Fruits
app.get('/api/fruits', authenticateToken, async (req, res) => {
  try {
    const fruits = await Fruit.findAll({ where: { userId: req.user.id } });
    res.json(fruits);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch fruits' });
  }
});

// Add Fruit
app.post('/api/fruits', authenticateToken, async (req, res) => {
  try {
    const { name, emoji, color } = req.body;
    const fruit = await Fruit.create({
      name,
      emoji,
      color,
      userId: req.user.id
    });
    res.status(201).json(fruit);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add fruit' });
  }
});

// Delete Fruit
app.delete('/api/fruits/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Fruit.destroy({ where: { id: req.params.id, userId: req.user.id } });
    if (result) res.json({ message: 'Fruit deleted' });
    else res.sendStatus(404);
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete fruit' });
  }
});
