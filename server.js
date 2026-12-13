'use strict';
// Balcão — servidor simples, sem dependências. Rode com: npm start
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORTA = process.env.PORT || 3000;
const PASTA = path.join(__dirname, 'public');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const servidor = http.createServer((req, res) => {
  const caminho = decodeURIComponent((req.url || '/').split('?')[0]);
  if (caminho === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, produto: 'Balcão', demonstracao: true }));
    return;
  }
  const relativo = caminho === '/' ? 'index.html' : caminho.replace(/^\/+/, '');
  const arquivo = path.join(PASTA, relativo);
  if (!arquivo.startsWith(PASTA)) {
    res.writeHead(403); res.end('Não permitido.'); return;
  }
  fs.readFile(arquivo, (erro, conteudo) => {
    if (erro) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>Página não encontrada</h1><p><a href="/">Voltar para o Balcão</a></p>');
      return;
    }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream' });
    res.end(conteudo);
  });
});

if (require.main === module) {
  servidor.listen(PORTA, () => {
    console.log('Balcão rodando em http://localhost:' + PORTA);
  });
}
module.exports = servidor;
