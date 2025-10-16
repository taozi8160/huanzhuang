require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const generateRoute = require('./routes/generateRoute');

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(morgan('tiny'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api', generateRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Backend is running on http://localhost:${PORT}`);
});


