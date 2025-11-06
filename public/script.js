const API_URL = 'http://localhost:3000/api';

// Create Account
document.getElementById('accountForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const accountData = {
        accountNumber: document.getElementById('accountNumber').value,
        accountHolder: document.getElementById('accountHolder').value,
        balance: document.getElementById('balance').value,
        accountType: document.getElementById('accountType').value
    };
    
    try {
        const response = await fetch(`${API_URL}/accounts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(accountData)
        });
        
        const data = await response.json();
        alert('Account created successfully!');
        e.target.reset();
        loadAccounts();
    } catch (error) {
        alert('Error creating account: ' + error.message);
    }
});

// Load Accounts
async function loadAccounts() {
    try {
        const response = await fetch(`${API_URL}/accounts`);
        const accounts = await response.json();
        
        const accountsList = document.getElementById('accountsList');
        accountsList.innerHTML = accounts.map(account => `
            
                ${account.accountHolder}
                
                    Account ID: ${account._id}
                    Account Number: ${account.accountNumber}
                    Type: ${account.accountType}
                    Balance: ₹${account.balance.toFixed(2)}
                
                Delete Account
            
        `).join('');
    } catch (error) {
        alert('Error loading accounts: ' + error.message);
    }
}

// Delete Account
async function deleteAccount(id) {
    if (!confirm('Are you sure you want to delete this account?')) return;
    
    try {
        await fetch(`${API_URL}/accounts/${id}`, { method: 'DELETE' });
        alert('Account deleted successfully!');
        loadAccounts();
    } catch (error) {
        alert('Error deleting account: ' + error.message);
    }
}

// Create Transaction
document.getElementById('transactionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const transactionData = {
        accountId: document.getElementById('transactionAccountId').value,
        type: document.getElementById('transactionType').value,
        amount: document.getElementById('amount').value,
        description: document.getElementById('description').value
    };
    
    try {
        const response = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transactionData)
        });
        
        const data = await response.json();
        alert('Transaction completed successfully!');
        e.target.reset();
        loadAccounts();
    } catch (error) {
        alert('Error processing transaction: ' + error.message);
    }
});

// Load Transactions
async function loadTransactions() {
    const accountId = document.getElementById('viewTransactionAccountId').value;
    
    if (!accountId) {
        alert('Please enter an Account ID');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/transactions/${accountId}`);
        const transactions = await response.json();
        
        const transactionsList = document.getElementById('transactionsList');
        
        if (transactions.length === 0) {
            transactionsList.innerHTML = 'No transactions found for this account.';
            return;
        }
        
        transactionsList.innerHTML = transactions.map(transaction => `
            
                
                    Type: ${transaction.type.toUpperCase()}
                    Amount: ₹${transaction.amount.toFixed(2)}
                    Description: ${transaction.description || 'N/A'}
                    Date: ${new Date(transaction.timestamp).toLocaleString()}
                
                Delete Transaction
            
        `).join('');
    } catch (error) {
        alert('Error loading transactions: ' + error.message);
    }
}

// Delete Transaction
async function deleteTransaction(id) {
    if (!confirm('Are you sure you want to delete this transaction?')) return;
    
    try {
        await fetch(`${API_URL}/transactions/${id}`, { method: 'DELETE' });
        alert('Transaction deleted successfully!');
        loadTransactions();
    } catch (error) {
        alert('Error deleting transaction: ' + error.message);
    }
}

// Load accounts on page load
window.onload = () => {
    loadAccounts();
};

