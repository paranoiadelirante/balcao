'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const pasta = path.join(__dirname, '..', 'public');
const tela = ['index.html', 'app.js', 'logic.js']
  .map((arquivo) => fs.readFileSync(path.join(pasta, arquivo), 'utf8'))
  .join('\n');

// Palavras que um dono de oficina/clínica/loja não tem obrigação de conhecer.
// Se alguma voltar para a tela, este teste quebra de propósito.
const JARGAO = [
  'api', 'webhook', 'llm', 'dashboard', 'chatbot', 'saas', 'onboarding',
  'backend', 'frontend', 'deploy', 'workflow', 'prompt', 'token', 'crm',
  'lead', 'funil de vendas', 'kpi', 'roi', 'machine learning', 'big data',
  // English jargon a small-business owner should not need either:
  'synergy', 'leverage', 'upsell', 'cross-sell', 'touchpoint', 'funnel',
  'conversion rate', 'churn', 'stakeholder', 'deliverable', 'bandwidth'
];

test('tela principal não tem jargão sem explicação', () => {
  const texto = tela.toLowerCase();
  for (const palavra of JARGAO) {
    const padrao = new RegExp('(^|[^a-z])' + palavra.replace(/ /g, '\\s+') + '([^a-z]|$)');
    assert.ok(!padrao.test(texto), 'Jargão encontrado na tela: ' + palavra);
  }
});

test('tela marca a demonstração e o diferencial', () => {
  assert.match(tela, /Demonstração/);
  assert.match(tela, /Não inventa resposta/);
  assert.match(tela, /Preço fechado/);
  assert.match(tela, /R\$ 590/);
  assert.match(tela, /R\$ 490/);
  assert.match(tela, /R\$ 790/);
});

test('acessibilidade básica presente na tela', () => {
  const html = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(pasta, 'styles.css'), 'utf8');
  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /<label/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
});
