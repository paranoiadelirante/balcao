'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../lib/logic.js');

const HOJE = new Date('2026-12-14T09:00:00'); // segunda-feira

test('agenda: bloqueio tira o horário dos livres e impede marcar', () => {
  const bloqueios = [{ data: '2026-12-14', horario: '12:00' }, { data: '2026-12-14', horario: '13:00' }];
  assert.ok(!B.horariosLivres([], '2026-12-14', bloqueios).includes('13:00'));
  const r = B.criarAgendamento([], {
    servicoId: 'revisao', data: '2026-12-14', horario: '13:00', nome: 'Maria'
  }, bloqueios);
  assert.match(r.erro, /bloqueado/);
  const alternado = B.alternarBloqueio(bloqueios, '2026-12-14', '13:00');
  assert.equal(alternado.bloqueadoAgora, false);
  assert.ok(B.horariosLivres([], '2026-12-14', alternado.bloqueios).includes('13:00'));
});

test('agenda: linha do dia mostra livre, ocupado e bloqueado', () => {
  const ags = B.agendamentosDeExemplo(HOJE);
  const linha = B.linhaDoDia(ags, '2026-12-14', B.bloqueiosDeExemplo(HOJE));
  assert.equal(linha.length, B.HORARIOS.length);
  assert.equal(linha.find((s) => s.horario === '08:00').estado, 'ocupado');
  assert.equal(linha.find((s) => s.horario === '11:00').estado, 'livre');
  assert.equal(linha.find((s) => s.horario === '17:00').estado, 'bloqueado');
  // Cancelado das 13:00 volta a ficar livre, com registro do cancelamento.
  const treze = linha.find((s) => s.horario === '13:00');
  assert.equal(treze.estado, 'livre');
  assert.equal(treze.cancelado.nome, 'Carlos Mendes');
});

test('agenda: indicadores do dia são fatos, sem falta inventada', () => {
  const ags = B.agendamentosDeExemplo(HOJE);
  const n = B.indicadoresDoDia(ags, '2026-12-14', B.bloqueiosDeExemplo(HOJE));
  assert.equal(n.atendimentos, 5);
  assert.equal(n.cancelados, 1);
  assert.equal(n.bloqueados, 1);
  assert.equal(n.receitaPrevista, 180 + 120 + 150 + 180 + 0);
  assert.equal(n.lembretesProgramados, 5);
  assert.ok(n.ocupacaoPercentual > 0 && n.ocupacaoPercentual <= 100);
});

test('agenda: busca de cliente, filtro por serviço e histórico', () => {
  const ags = B.agendamentosDeExemplo(HOJE);
  const maria = B.filtrarAgendamentos(ags, { busca: 'maria' });
  assert.ok(maria.length >= 4);
  const oleo = B.filtrarAgendamentos(ags, { data: '2026-12-14', servicoId: 'troca-oleo' });
  assert.ok(oleo.every((a) => a.servicoId === 'troca-oleo'));
  const historico = B.historicoDoCliente(ags, 'Maria Silva', 'ex-1');
  assert.ok(historico.length >= 3);
  assert.ok(historico.every((a) => a.id !== 'ex-1'));
});

test('agenda: remarcar move, recusa ocupado/bloqueado e devolve o antigo', () => {
  const ags = B.agendamentosDeExemplo(HOJE);
  const ok = B.remarcarAgendamento(ags, 'ex-2', '11:00', []);
  assert.equal(ok.horarioAntigo, '09:00');
  assert.equal(ok.agendamento.horario, '11:00');
  assert.match(B.remarcarAgendamento(ags, 'ex-2', '08:00', []).erro, /livre/);
  assert.match(
    B.remarcarAgendamento(ags, 'ex-2', '15:00', [{ data: '2026-12-14', horario: '15:00' }]).erro,
    /bloqueado/
  );
  assert.match(B.remarcarAgendamento(ags, 'nao-existe', '15:00', []).erro, /Não achei/);
});

test('painel: filtro por período muda o total', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00')));
  const mes = B.resumirVendas(leitura.vendas, 'mes');
  const anterior = B.resumirVendas(leitura.vendas, 'mes-anterior');
  const tudo = B.resumirVendas(leitura.vendas, 'tudo');
  assert.ok(anterior.total > 0 && anterior.total < mes.total);
  assert.equal(tudo.total, mes.total + anterior.total);
  assert.ok(B.resumirVendas(leitura.vendas, '30-dias').total >= mes.total);
});

test('painel: comparação explicada em linguagem simples', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00')));
  const texto = B.textoComparacao(B.resumirVendas(leitura.vendas));
  assert.match(texto, /dezembro de 2026/);
  assert.match(texto, /novembro de 2026/);
  assert.match(texto, /diferença de R\$/);
  const semAnterior = B.textoComparacao(B.resumirVendas([
    { data: '2026-12-02', item: 'Filtro', quantidade: 1, valor: 35, estoque: 9 }
  ]));
  assert.match(semAnterior, /Sem mês anterior/);
});

test('painel: série do gráfico por dia e por semana soma o período', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00')));
  const porDia = B.serieDeVendas(leitura.vendas, 'mes', 'dia');
  const porSemana = B.serieDeVendas(leitura.vendas, 'mes', 'semana');
  const total = B.resumirVendas(leitura.vendas, 'mes').total;
  assert.equal(porDia.reduce((s, p) => s + p.valor, 0), total);
  assert.equal(porSemana.reduce((s, p) => s + p.valor, 0), total);
  assert.ok(porSemana.length <= porDia.length);
});

test('painel: tabela ordenável por total, nome e quantidade', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00')));
  const produtos = B.resumirVendas(leitura.vendas).produtos;
  const porTotal = B.ordenarProdutos(produtos, 'valor', false);
  assert.ok(porTotal[0].valor >= porTotal[1].valor);
  const porNome = B.ordenarProdutos(produtos, 'item', true);
  assert.equal(porNome[0].item, produtos.map((p) => p.item).sort((a, b) => a.localeCompare(b, 'pt-BR'))[0]);
  const porQtd = B.ordenarProdutos(produtos, 'quantidade', false);
  assert.ok(porQtd[0].quantidade >= porQtd[porQtd.length - 1].quantidade);
});

test('painel: estoque acabando traz sugestão de compra explicada', () => {
  const leitura = B.lerPlanilha(B.planilhaDeExemplo(new Date('2026-12-13T12:00:00')));
  const r = B.resumirVendas(leitura.vendas);
  const amortecedor = r.acabando.find((e) => e.item === 'Amortecedor');
  assert.equal(amortecedor.estoque, 2);
  assert.ok(amortecedor.sugestaoCompra >= 5);
  assert.match(B.textoResumo(r), /Sugestão: encomendar/);
});

test('painel: planilha bagunçada gera avisos humanos, não quebra', () => {
  const csv = '\uFEFFdata;item;quantidade;valor;estoque\n' +
    '02/12/2026;Filtro;2;70,00;4\n' +
    'ontem;Óleo;1;120,00;20\n' +
    '03/12/2026;Pastilha;1;caro;3\n' +
    '; ; ; ;\n';
  const leitura = B.lerPlanilha(csv);
  assert.equal(leitura.erro, undefined);
  assert.equal(leitura.vendas.length, 2);
  assert.equal(leitura.vendas[0].data, '2026-12-02');
  assert.ok(leitura.linhasIgnoradas >= 1);
  assert.ok(leitura.avisos.some((a) => /não parece um número/.test(a)));
  assert.ok(leitura.avisos.some((a) => /não foi entendida/.test(a)));
});

test('atendimento: categorias, fila do dono e estatísticas honestas', () => {
  assert.ok(B.categoriasDaBase(B.BASE_PADRAO).includes('Preços e pagamento'));
  const chamado = B.criarChamado('Faz funilaria?', 'Resumo da conversa', 'hoje às 10:00');
  assert.equal(chamado.estado, 'esperando');
  const resolvidos = B.resolverChamado([chamado], chamado.id);
  assert.equal(resolvidos[0].estado, 'resolvido');
  const stats = B.estatisticasAtendimento([
    { tipo: 'respondida' }, { tipo: 'respondida' }, { tipo: 'respondida' }, { tipo: 'chamou-dono' }
  ]);
  assert.equal(stats.percentualResolvido, 75);
  assert.equal(B.estatisticasAtendimento([]).percentualResolvido, null);
});

test('atendimento: pergunta rápida fora da base continua sem inventar', () => {
  for (const pergunta of B.PERGUNTAS_RAPIDAS) {
    const r = B.responder(pergunta, B.BASE_PADRAO, []);
    if (pergunta.includes('funilaria')) {
      assert.equal(r.respondido, false, pergunta);
      assert.ok(r.resumoParaODono.includes('funilaria'));
    } else {
      assert.equal(r.respondido, true, pergunta);
    }
  }
});

test('atendimento: busca no registro ignora acento', () => {
  const registro = ['Respondido (Preços): "quanto custa?"', 'Chamou o dono: funilaria'];
  assert.equal(B.filtrarRegistro(registro, 'preco').length, 1);
  assert.equal(B.filtrarRegistro(registro, '').length, 2);
  assert.equal(B.filtrarRegistro(registro, 'xyz').length, 0);
});
