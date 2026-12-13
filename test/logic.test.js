'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../lib/logic.js');

test('agenda: horário ocupado sai da lista de livres', () => {
  const agendamentos = [{ data: '2026-12-14', horario: '09:00', estado: 'confirmado' }];
  const livres = B.horariosLivres(agendamentos, '2026-12-14');
  assert.ok(!livres.includes('09:00'));
  assert.ok(livres.includes('10:00'));
});

test('agenda: cancelado libera o horário de novo', () => {
  const agendamentos = [{ data: '2026-12-14', horario: '09:00', estado: 'cancelado' }];
  assert.ok(B.horariosLivres(agendamentos, '2026-12-14').includes('09:00'));
});

test('agenda: cria agendamento válido com lembrete', () => {
  const r = B.criarAgendamento([], {
    servicoId: 'revisao', data: '2026-12-14', horario: '09:00', nome: 'Maria Silva'
  });
  assert.equal(r.erro, undefined);
  assert.equal(r.agendamento.estado, 'confirmado');
  assert.match(B.lembreteDoAgendamento(r.agendamento), /Maria Silva/);
  assert.match(B.lembreteDoAgendamento(r.agendamento), /14\/12\/2026/);
});

test('agenda: recusa horário ocupado e nome vazio com recado humano', () => {
  const existentes = [{ data: '2026-12-14', horario: '09:00', estado: 'confirmado' }];
  const ocupado = B.criarAgendamento(existentes, {
    servicoId: 'revisao', data: '2026-12-14', horario: '09:00', nome: 'João'
  });
  assert.match(ocupado.erro, /ocupado/);
  const semNome = B.criarAgendamento([], {
    servicoId: 'revisao', data: '2026-12-14', horario: '10:00', nome: '  '
  });
  assert.match(semNome.erro, /nome/);
});

test('painel: lê planilha de exemplo e resume o mês', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00')));
  assert.equal(leitura.erro, undefined);
  const r = B.resumirVendas(leitura.vendas);
  assert.equal(r.mesAtual, '2026-12');
  assert.ok(r.total > 0);
  assert.ok(r.quantidadeVendas >= 10);
  assert.ok(r.maisVendidos.length >= 3);
  assert.ok(r.acabando.some((e) => e.item === 'Amortecedor' && e.estoque === 2));
  assert.ok(r.variacaoPercentual !== null);
});

test('painel: aceita vírgula, ponto e vírgula e valor em reais', () => {
  const csv = 'data,item,quantidade,valor,estoque\n2026-12-02,Filtro,2,"R$ 70,00",4\n2026-12-03,Óleo,1,"R$ 120,00",20';
  const leitura = B.lerPlanilha(csv);
  assert.equal(leitura.erro, undefined);
  const r = B.resumirVendas(leitura.vendas);
  assert.equal(r.total, 190);
  assert.equal(r.acabando.length, 1);
  assert.equal(r.acabando[0].item, 'Filtro');
  assert.equal(r.acabando[0].estoque, 4);
  assert.ok(r.acabando[0].sugestaoCompra >= 5);
});

test('painel: planilha sem colunas certas gera erro humano', () => {
  const leitura = B.lerPlanilha('a;b\n1;2');
  assert.match(leitura.erro, /item/);
});

test('painel: resumo para baixar tem total e estoque acabando', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00')));
  const texto = B.textoResumo(B.resumirVendas(leitura.vendas));
  assert.match(texto, /Resumo do mês/);
  assert.match(texto, /Estoque acabando/);
});

test('atendimento: responde só com a base aprovada', () => {
  const r = B.responder('Quanto custa a revisão?', B.BASE_PADRAO, []);
  assert.equal(r.respondido, true);
  assert.match(r.texto, /R\$ 180/);
});

test('atendimento: fora da base, não inventa e chama o dono com resumo', () => {
  const historico = [
    { quem: 'cliente', texto: 'Oi, boa tarde' },
    { quem: 'atendimento', texto: 'Olá!' }
  ];
  const r = B.responder('Vocês fazem funilaria e pintura de moto?', B.BASE_PADRAO, historico);
  assert.equal(r.respondido, false);
  assert.match(r.texto, /não inventa/);
  assert.match(r.resumoParaODono, /funilaria/);
  assert.match(r.resumoParaODono, /Oi, boa tarde/);
});

test('atendimento: base editada pelo dono é a única fonte', () => {
  const base = [{ assunto: 'Teste', palavras: 'entrega', resposta: 'Entregamos em 2 dias.' }];
  assert.equal(B.responder('Vocês fazem entrega?', base, []).texto, 'Entregamos em 2 dias.');
  // Preço não está nesta base: não pode responder com preço inventado.
  assert.equal(B.responder('Quanto custa?', base, []).respondido, false);
});

test('formatação de reais em português', () => {
  assert.equal(B.formatarReais(1234.5), 'R$ 1.234,50');
  assert.equal(B.formatarReais(590), 'R$ 590,00');
});
