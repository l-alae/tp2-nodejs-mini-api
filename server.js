const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const os = require('os');
const { getCurrentTime } = require('./utils');

console.log("Démarrage du serveur à :", getCurrentTime());
console.log("Utilisateur :", os.userInfo().username);
console.log("Plateforme :", os.platform());
console.log("Mémoire libre :", os.freemem() / 1024 / 1024, "MB");
console.log("Chemin du projet :", path.resolve(__dirname));

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Serve index.html
  if (pathname === '/') {
    const filePath = path.join(__dirname, 'public', 'index.html');
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Fichier introuvable');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
  }

  // Serve CSS
  else if (pathname === '/style.css') {
    const cssPath = path.join(__dirname, 'public', 'style.css');
    fs.readFile(cssPath, (err, data) => {
      res.writeHead(200, { 'Content-Type': 'text/css' });
      res.end(data);
    });
  }

  // API – GET /api/tasks
  else if (pathname === '/api/tasks' && req.method === 'GET') {
    const data = fs.readFileSync('./data/tasks.json');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(data);
  }

  // API – GET /api/add?text=NouvelleTache
  else if (pathname === '/api/add' && req.method === 'GET') {
    const text = parsedUrl.query.text;
    const tasks = JSON.parse(fs.readFileSync('./data/tasks.json'));
    tasks.push({ id: Date.now(), text });
    fs.writeFileSync('./data/tasks.json', JSON.stringify(tasks, null, 2));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Tâche ajoutée', tasks }));
  }

  // 404
  else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Page non trouvée');
  }
});

server.listen(3000, () => {
  console.log('Serveur Node démarré sur http://localhost:3000');
});
