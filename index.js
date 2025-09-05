const express = require('express');
const bodyParser = require('body-parser');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const adapter = new FileSync('data/db.json');
const db = low(adapter);

// Set some defaults if the database is empty
db.defaults({ registrations: [] }).write();

const app = express();
const port = 3000;

// Serve static files from the public directory
app.use(express.static('public'));
app.use(bodyParser.json());

app.post('/api/register', (req, res) => {
  const newRegistration = {
    id: Date.now().toString(),
    ...req.body,
  };
  db.get('registrations').push(newRegistration).write();
  res.status(201).json({ message: 'Registration successful!', registration: newRegistration });
});

app.get('/api/registrations', (req, res) => {
  const registrations = db.get('registrations').value();
  res.json(registrations);
});

app.get('/api/registrations/csv', (req, res) => {
  const registrations = db.get('registrations').value();
  if (registrations.length === 0) {
    return res.status(404).send('No registrations to export.');
  }

  const header = Object.keys(registrations[0]).join(',');
  const csv = registrations.map(row => Object.values(row).join(',')).join('\n');
  const csvData = `${header}\n${csv}`;

  res.header('Content-Type', 'text/csv');
  res.attachment('registrations.csv');
  res.send(csvData);
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
