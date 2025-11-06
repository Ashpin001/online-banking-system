const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// MongoDB Connection
const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'bankingDB';
let db;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Connect to MongoDB
MongoClient.connect(MONGO_URL, { useUnifiedTopology: true })
  .then(client => {
    console.log('Connected to MongoDB');
    db = client.db(DB_NAME);
  })
  .catch(error => console.error('MongoDB connection error:', error));

// Routes

// Home route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 1. Create Account (INSERT)
app.post('/api/accounts', async (req, res) => {
  try {
    const account = {
      accountNumber: req.body.accountNumber,
      accountHolder: req.body.accountHolder,
      balance: parseFloat(req.body.balance) || 0,
      accountType: req.body.accountType,
      createdAt: new Date()
    };
    
    const result = await db.collection('accounts').insertOne(account);
    res.status(201).json({ 
      message: 'Account created successfully', 
      accountId: result.insertedId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Get All Accounts (FETCH)
app.get('/api/accounts', async (req, res) => {
  try {
    const accounts = await db.collection('accounts').find().toArray();
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Get Account by ID (FETCH)
app.get('/api/accounts/:id', async (req, res) => {
  try {
    const account = await db.collection('accounts').findOne({ 
      _id: new ObjectId(req.params.id) 
    });
    
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }
    
    res.json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Create Transaction (INSERT)
app.post('/api/transactions', async (req, res) => {
  try {
    const transaction = {
      accountId: new ObjectId(req.body.accountId),
      type: req.body.type, // 'deposit' or 'withdrawal'
      amount: parseFloat(req.body.amount),
      description: req.body.description,
      timestamp: new Date()
    };
    
    // Update account balance
    const updateAmount = transaction.type === 'deposit' 
      ? transaction.amount 
      : -transaction.amount;
    
    await db.collection('accounts').updateOne(
      { _id: new ObjectId(transaction.accountId) },
      { $inc: { balance: updateAmount } }
    );
    
    const result = await db.collection('transactions').insertOne(transaction);
    res.status(201).json({ 
      message: 'Transaction completed successfully', 
      transactionId: result.insertedId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Get Transactions for an Account (FETCH)
app.get('/api/transactions/:accountId', async (req, res) => {
  try {
    const transactions = await db.collection('transactions')
      .find({ accountId: new ObjectId(req.params.accountId) })
      .sort({ timestamp: -1 })
      .toArray();
    
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Delete Account (DELETE)
app.delete('/api/accounts/:id', async (req, res) => {
  try {
    const result = await db.collection('accounts').deleteOne({ 
      _id: new ObjectId(req.params.id) 
    });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }
    
    // Also delete associated transactions
    await db.collection('transactions').deleteMany({ 
      accountId: req.params.id 
    });
    
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. Delete Transaction (DELETE)
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const result = await db.collection('transactions').deleteOne({ 
      _id: new ObjectId(req.params.id) 
    });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});