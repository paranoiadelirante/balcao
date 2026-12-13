'use strict';
// Verificação simples de que o produto está no ar (para publicação futura).
module.exports = function (req, res) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ ok: true, produto: 'Balcão', demonstracao: true }));
};
