'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const B = require('../lib/logic.js');

const HOJE = new Date('2026-12-14T09:00:00'); // segunda-feira / Monday

test('english: services, money and dates read naturally', () => {
  assert.equal(B.servicos('en')[0].nome, 'Full service');
  assert.equal(B.servicos('pt')[0].nome, 'Revisão completa');
  assert.equal(B.servicos()[0].nome, 'Revisão completa'); // português é o padrão
  assert.equal(B.formatarDinheiro(1234.5, 'en'), '$1,234.50');
  assert.equal(B.formatarDinheiro(1234.5, 'pt'), 'R$ 1.234,50');
  assert.equal(B.formatarData('2026-12-14', 'en'), '12/14/2026');
  assert.equal(B.formatarData('2026-12-14', 'pt'), '14/12/2026');
  assert.equal(B.nomeDoMes('2026-12', 'en'), 'December 2026');
});

test('english: booking confirms, refuses kindly and reminds in English', () => {
  const r = B.criarAgendamento([], {
    servicoId: 'revisao', data: '2026-12-14', horario: '09:00', nome: 'Sarah Miller'
  }, [], 'en');
  assert.equal(r.erro, undefined);
  assert.equal(r.agendamento.servicoNome, 'Full service');
  const lembrete = B.lembreteDoAgendamento(r.agendamento, 'en');
  assert.match(lembrete, /Sarah Miller/);
  assert.match(lembrete, /12\/14\/2026/);
  assert.match(lembrete, /reply to this message/);

  const semNome = B.criarAgendamento([], {
    servicoId: 'revisao', data: '2026-12-14', horario: '10:00', nome: '  '
  }, [], 'en');
  assert.match(semNome.erro, /name of the person/);
  const bloqueado = B.criarAgendamento([], {
    servicoId: 'revisao', data: '2026-12-14', horario: '10:00', nome: 'Sarah'
  }, [{ data: '2026-12-14', horario: '10:00' }], 'en');
  assert.match(bloqueado.erro, /blocked that time/);
  assert.match(B.cancelarAgendamento([], 'nada', 'en').erro, /could not find/);
});

test('english: example schedule is translated', () => {
  const ags = B.agendamentosDeExemplo(HOJE, 'en');
  assert.equal(ags[0].nome, 'Sarah Miller');
  assert.equal(ags[0].servicoNome, 'Full service');
  assert.equal(ags[0].telefone, '(555) 010-0000');
  assert.ok(ags.every((a) => !/Revisão|Troca|Alinhamento|Avaliação/.test(a.servicoNome)));
});

test('english: example sheet, comparison and summary in English', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00'), 'en'), 'en');
  assert.equal(leitura.erro, undefined);
  assert.ok(leitura.vendas.some((v) => v.item === 'Shock absorber' && v.estoque === 2));
  const resumo = B.resumirVendas(leitura.vendas);
  const comparacao = B.textoComparacao(resumo, 'en');
  assert.match(comparacao, /December 2026/);
  assert.match(comparacao, /November 2026/);
  assert.match(comparacao, /difference of \$/);
  const texto = B.textoResumo(resumo, 'en');
  assert.match(texto, /Month summary/);
  assert.match(texto, /Best-selling items/);
  assert.match(texto, /Suggested order/);
  assert.ok(!/Resumo|Vendas:|Estoque/.test(texto));
});

test('english: sheet headings, US amounts and month/day dates', () => {
  const csv = 'date,item,quantity,amount,stock\n12/02/2026,Oil filter,2,"$70.00",4\n12/03/2026,Battery,1,"$1,340.00",5';
  const leitura = B.lerPlanilha(csv, 'en');
  assert.equal(leitura.erro, undefined);
  assert.equal(leitura.vendas[0].data, '2026-12-02');
  assert.equal(B.resumirVendas(leitura.vendas).total, 1410);

  const errada = B.lerPlanilha('a,b\n1,2', 'en');
  assert.match(errada.erro, /"item" and "amount" columns/);
  const baguncada = B.lerPlanilha(
    'date,item,quantity,amount,stock\n12/02/2026,Oil filter,2,pricey,4\n12/03/2026,Battery,1,340,5', 'en'
  );
  assert.equal(baguncada.vendas.length, 1);
  assert.ok(baguncada.avisos.some((a) => /does not look like a number/.test(a)));
});

test('english: support answers only from the approved list', () => {
  const preco = B.responder('How much is a full service?', B.BASE_PADRAO_EN, [], 'en');
  assert.equal(preco.respondido, true);
  assert.match(preco.texto, /\$180/);
  for (const pergunta of B.PERGUNTAS_RAPIDAS_EN) {
    const r = B.responder(pergunta, B.BASE_PADRAO_EN, [], 'en');
    if (pergunta.includes('bodywork')) {
      assert.equal(r.respondido, false, pergunta);
    } else {
      assert.equal(r.respondido, true, pergunta);
    }
  }
});

test('english: outside the list it never makes up an answer', () => {
  const historico = [
    { quem: 'cliente', texto: 'Hi, good afternoon' },
    { quem: 'atendimento', texto: 'Hello!' }
  ];
  const r = B.responder('Do you do bodywork and paint?', B.BASE_PADRAO_EN, historico, 'en');
  assert.equal(r.respondido, false);
  assert.match(r.texto, /do not make things up/);
  assert.match(r.texto, /called the owner/);
  assert.match(r.resumoParaODono, /bodywork/);
  assert.match(r.resumoParaODono, /Customer: Hi, good afternoon/);

  // Base editada pelo dono continua sendo a única fonte, também em inglês.
  const base = [{ assunto: 'Test', palavras: 'delivery', resposta: 'We deliver in 2 days.' }];
  assert.equal(B.responder('Do you offer delivery?', base, [], 'en').texto, 'We deliver in 2 days.');
  assert.equal(B.responder('How much does it cost?', base, [], 'en').respondido, false);
});

test('english: page has the language switch and English prices', () => {
  const pasta = path.join(__dirname, '..', 'public');
  const html = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(pasta, 'app.js'), 'utf8') +
    fs.readFileSync(path.join(pasta, 'logic.js'), 'utf8');
  assert.match(html, /lang="pt-BR"/); // português continua sendo o padrão
  assert.match(html, /id="idioma-pt"/);
  assert.match(html, /id="idioma-en"/);
  assert.match(app, /You did not lose the customer to a competitor\. You lost them to a slow reply\./);
  assert.match(app, /Never makes up an answer\./);
  assert.match(app, /from US\$90/);
  assert.match(app, /from US\$75/);
  assert.match(app, /from US\$110/);
  assert.match(app, /fixed price is confirmed in writing/i);
  assert.match(app, /How much is a full service\?/);
});
