// =============================================================================
// EECE/CS 3093C Software Engineering — Lab 4
// server.js — code skeleton provided by Phu Phung
// Complete implementation by Randa Alhalabieh
// =============================================================================

const express = require('express');
require('dotenv').config();

const app = express();
const { MongoClient } = require('mongodb');
const cors = require('cors');

app.use(express.urlencoded({ extended: false }));
app.use(cors());

const uri = process.env.MONGODB_URI;
const mongoclient = new MongoClient(uri);

// Database collection used by both search routes
const uscities = mongoclient
  .db('uscities-microservices')
  .collection('uscities');

// Common fields projection
const fields = {
  _id: 0,
  city: 1,
  state_id: 1,
  state_name: 1,
  county_name: 1,
  timezone: 1,
  zips: 1
};

async function mongoconnect() {
  await mongoclient.connect();
  console.log('Debug> connected to MongoDB server!');
}

const PORT = process.env.PORT || 8080;

(async () => {
  try {
    await mongoconnect();

    app.listen(PORT, () => {
      console.log('Server running on port ' + PORT);
    });
  } catch (err) {
    console.log(
      'Error>server.js: failed to start — database connection error',
      err
    );
    process.exit(1);
  }
})();

app.get('/', (req, res) => {
  res.send('USCities-Microservices Gateway by Randa Alhalabieh');
});

app.get('/echo/:input', (req, res) => {
  const input = req.params.input;
  res.send(input);
});

// Lab 4 Task 1.a — Search by ZIP code
app.get(/^\/uscities-search\/(\d{1,5})$/, async (req, res) => {
  const zipCode = req.params[0];
  console.log(`Debug> zipCode= ${zipCode}`);

  try {
    const zipRegEx = new RegExp(zipCode);

    const results = await uscities
      .find({ zips: zipRegEx })
      .project(fields)
      .toArray();

    res.json(results);
  } catch (error) {
    console.error('ZIP search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Lab 4 Task 1.b — Search by city name
// This route must remain after the ZIP route.
app.get('/uscities-search/:city', async (req, res) => {
  console.log(`Debug> /uscities-search -> city= ${req.params.city}`);

  try {
    const cityRegEx = new RegExp(req.params.city, 'i');

    const results = await uscities
      .find({ city: cityRegEx })
      .project(fields)
      .toArray();

    res.json(results);
  } catch (error) {
    console.error('City search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
