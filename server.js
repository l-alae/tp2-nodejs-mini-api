// Entry point for the Node.js server
const { getCurrentTime } = require('./utils');
const path = require('path');
const fs = require('fs');
const os = require('os');
const url = require('url');
const http = require('http');

console.log("Démarrage du serveur à :", getCurrentTime());
console.log("Chemin du projet :", path.resolve(__dirname));
console.log("Utilisateur :", os.userInfo().username);
console.log("Plateforme :", os.platform());
console.log("Mémoire libre :", (os.freemem() / 1024 / 1024).toFixed(2), "MB");

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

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
    } else if (pathname === '/style.css') {
        const cssPath = path.join(__dirname, 'public', 'style.css');
        fs.readFile(cssPath, (err, data) => {
            res.writeHead(200, { 'Content-Type': 'text/css' });
            res.end(data);
        });
    } else if (pathname === '/api/tasks' && req.method === 'GET') {
        const data = fs.readFileSync('./data/tasks.json');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
    } else if (pathname === '/api/add' && req.method === 'GET') {
        const text = parsedUrl.query.text;
        const tasks = JSON.parse(fs.readFileSync('./data/tasks.json'));
        tasks.push({ id: Date.now(), text });
        fs.writeFileSync('./data/tasks.json', JSON.stringify(tasks, null, 2));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Tâche ajoutée', tasks }));
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Page non trouvée');
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Serveur Node démarré sur http://localhost:${PORT}`);
});