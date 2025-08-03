const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure 'uploads' directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true }); // recursive: true bilan papka yaratish
}

// Static files
app.use('/uploads', express.static(uploadsDir));


// Check for required route files
const requiredRoutes = [
  path.join(__dirname, 'routes', 'books.js'),
  path.join(__dirname, 'routes', 'auth.js'),
  path.join(__dirname, 'routes', 'users.js'),
];

for (const routePath of requiredRoutes) {
  if (!fs.existsSync(routePath)) {
    console.error(`Required route file missing: ${routePath}`);
    // process.exit(1); // Serverni to'xtatmasdan, faqat xatolikni ko'rsatish
  }
}

// MongoDB connection with fallback
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ebooks';

// Try to connect to MongoDB
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // 5 second timeout
})
.then(() => {
  console.log('MongoDB ga muvaffaqiyatli ulandi');
})
.catch(err => {
  console.error('MongoDB ulanishida xatolik:', err.message);
  console.log('MongoDB ishlamayapti. Iltimos MongoDB ni o\'rnating va ishga tushiring.');
  console.log('1. https://www.mongodb.com/try/download/community dan yuklab oling');
  console.log('2. O\'rnatgandan keyin "net start MongoDB" buyrug\'ini ishga tushiring');
  // process.exit(1); // Serverni to'xtatmasdan, faqat xatolikni ko'rsatish
});

// Routes
app.use('/api/books', require('./routes/books'));
app.use('/api/users', require('./routes/users'));
app.use('/api/auth', require('./routes/auth'));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('client/build'));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server ${PORT} portda ishlamoqda`);
});
