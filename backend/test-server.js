const express = require('express');
const app = express();

app.use(express.json());

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

// Auth test route
app.get('/api/auth/me', (req, res) => {
  res.json({
    status: 'success',
    data: {
      user: {
        id: '1',
        name: 'Demo User',
        email: 'demo@example.com'
      }
    }
  });
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Test server running on http://localhost:${PORT}`);
  console.log('Try accessing: http://localhost:3001/test');
  console.log('Or: http://localhost:3001/api/auth/me');
});
