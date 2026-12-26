const express = require('express');
const app = express();
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

const users = [];
const exercises = [];

app.post('/api/users', (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }

  const newUser = {
    username,
    _id: crypto.randomUUID().replace(/-/g, '').slice(0, 24)
  };
  users.push(newUser);
  res.json(newUser);
});

app.get('/api/users', (req, res) => {
  res.json(users);
});

app.post('/api/users/:_id/exercises', (req, res) => {
  const userId = req.params._id;
  const user = users.find((u) => u._id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { description, duration, date } = req.body;
  const parsedDate = date ? new Date(date) : new Date();
  const dateObj = isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

  const newExercise = {
    userId,
    description,
    duration: Number(duration),
    date: dateObj
  };
  exercises.push(newExercise);

  res.json({
    _id: user._id,
    username: user.username,
    date: dateObj.toDateString(),
    duration: newExercise.duration,
    description: newExercise.description
  });
});

app.get('/api/users/:_id/logs', (req, res) => {
  const userId = req.params._id;
  const user = users.find((u) => u._id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { from, to, limit } = req.query;
  let userLogs = exercises.filter((e) => e.userId === userId);

  if (from) {
    const fromDate = new Date(from);
    if (!isNaN(fromDate.getTime())) {
      userLogs = userLogs.filter((e) => e.date >= fromDate);
    }
  }

  if (to) {
    const toDate = new Date(to);
    if (!isNaN(toDate.getTime())) {
      userLogs = userLogs.filter((e) => e.date <= toDate);
    }
  }

  if (limit) {
    userLogs = userLogs.slice(0, Number(limit));
  }

  res.json({
    _id: user._id,
    username: user.username,
    count: userLogs.length,
    log: userLogs.map((e) => ({
      description: e.description,
      duration: e.duration,
      date: e.date.toDateString()
    }))
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
