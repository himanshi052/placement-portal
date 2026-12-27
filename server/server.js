require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err.message));

app.get('/', (req, res) => res.send('Placement Portal API is running'));
app.use('/api/auth' , require('./auth'));
app.use('/api/profile' , require('./profile'));
app.use('/api/drives' , require('./drives'));
app.use('/api/applications' , require('./applications'));
app.listen(5000, () => console.log('Server on port 5000'));