'use strict';
/* Balcão — comportamento da página de demonstração.
   Tudo fica guardado neste aparelho (memória do navegador). Nada sai daqui. */
(function () {
  var B = window.Balcao;
  function $(id) { return document.getElementById(id); }
  function guardar(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {} }
  function ler(chave, padrao) {
    try { var v = localStorage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; }
  }
  function esc(texto) {
    return String(texto == null ? '' : texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function recado(id, texto, tipo) {
    var el = $(id);
    el.textContent = texto || '';
    el.className = 'recado' + (tipo ? ' ' + tipo : '');
  }
  function horaAgora() {
    var d = new Date();
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  /* ---------------- Agenda ---------------- */
  // Chaves novas (balcao2) para a demonstração abrir com a agenda de exemplo.
  var agendamentos = ler('balcao2.agendamentos', null);
  if (!agendamentos) {
    agendamentos = B.agendamentosDeExemplo();
    guardar('balcao2.agendamentos', agendamentos);
  }
  var bloqueios = ler('balcao2.bloqueios', null);
  if (!bloqueios) {
    bloqueios = B.bloqueiosDeExemplo();
    guardar('balcao2.bloqueios', bloqueios);
  }
  var lembretes = ler('balcao2.lembretes', []);
  var horarioEscolhido = '';
  var remarcandoId = '';

  function proximosDias() {
    var dias = [], nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    for (var i = 0; i < 10 && dias.length < 7; i++) {
      var d = new Date(); d.setDate(d.getDate() + i);
      if (d.getDay() === 0) continue; // domingo fechado
      var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      dias.push({ iso: iso, rotulo: nomes[d.getDay()] + ', ' + B.formatarData(iso) + (i === 0 ? ' (hoje)' : '') });
    }
    return dias;
  }

  function montarAgenda() {
    $('agenda-servico').innerHTML = B.SERVICOS.map(function (s) {
      return '<option value="' + s.id + '">' + esc(s.nome) + ' — ' + esc(s.duracao) + ' — ' +
        (s.preco ? B.formatarReais(s.preco) : 'sem custo') + '</option>';
    }).join('');
    $('dono-servico').innerHTML = '<option value="">Todos os serviços</option>' + B.SERVICOS.map(function (s) {
      return '<option value="' + s.id + '">' + esc(s.nome) + '</option>';
    }).join('');
    var dias = proximosDias();
    var opcoes = dias.map(function (d) { return '<option value="' + d.iso + '">' + esc(d.rotulo) + '</option>'; }).join('');
    $('agenda-dia').innerHTML = opcoes;
    $('dono-dia').innerHTML = opcoes;
    mostrarHorarios();
    mostrarAgendaDoDono();
  }

  function mostrarHorarios() {
    var livres = B.horariosLivres(agendamentos, $('agenda-dia').value, bloqueios);
    if (livres.indexOf(horarioEscolhido) === -1) horarioEscolhido = '';
    $('agenda-horarios').innerHTML = livres.length
      ? livres.map(function (h) {
          return '<button type="button" class="horario" data-horario="' + h + '" aria-pressed="' +
            (h === horarioEscolhido) + '">' + h + '</button>';
        }).join('')
      : '<p class="nota">Nenhum horário livre neste dia. Tente outro dia.</p>';
    Array.prototype.forEach.call(document.querySelectorAll('.horario'), function (botao) {
      botao.addEventListener('click', function () {
        horarioEscolhido = botao.getAttribute('data-horario');
        mostrarHorarios();
      });
    });
  }

  function salvarAgenda() {
    guardar('balcao2.agendamentos', agendamentos);
    guardar('balcao2.bloqueios', bloqueios);
    guardar('balcao2.lembretes', lembretes);
  }

  function mostrarIndicadores(dia) {
    var n = B.indicadoresDoDia(agendamentos, dia, bloqueios);
    $('dono-indicadores').innerHTML =
      '<div class="indicador"><span class="indicador-numero">' + n.atendimentos + '</span><span>atendimentos no dia</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + n.ocupacaoPercentual + '%</span><span>do dia ocupado</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + B.formatarReais(n.receitaPrevista) + '</span><span>receita prevista do dia</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + n.lembretesProgramados + '</span><span>lembretes programados</span></div>' +
      '<p class="nota indicadores-nota">O lembrete ajuda o cliente a não faltar. Nesta demonstração, ' +
      'faltas evitadas não são medidas — só mostramos o que é fato: lembretes programados, ocupação e receita prevista.</p>';
  }

  function mostrarRemarcar() {
    var caixa = $('remarcar-caixa');
    if (!remarcandoId) { caixa.hidden = true; caixa.innerHTML = ''; return; }
    var ag = agendamentos.filter(function (a) { return a.id === remarcandoId; })[0];
    if (!ag) { remarcandoId = ''; caixa.hidden = true; return; }
    var livres = B.horariosLivres(agendamentos, ag.data, bloqueios);
    caixa.hidden = false;
    caixa.innerHTML = '<p><strong>Remarcar ' + esc(ag.nome) + '</strong> (' + esc(ag.servicoNome) +
      ', hoje às ' + esc(ag.horario) + '). Escolha o novo horário:</p>' +
      (livres.length
        ? '<div class="horarios">' + livres.map(function (h) {
            return '<button type="button" class="horario" data-novo-horario="' + h + '">' + h + '</button>';
          }).join('') + '</div>'
        : '<p class="nota">Não há outro horário livre neste dia.</p>') +
      '<button type="button" class="botao botao-claro botao-mini" id="remarcar-desistir">Desistir de remarcar</button>';
    Array.prototype.forEach.call(caixa.querySelectorAll('[data-novo-horario]'), function (botao) {
      botao.addEventListener('click', function () {
        concluirRemarcacao(ag.id, botao.getAttribute('data-novo-horario'));
      });
    });
    $('remarcar-desistir').addEventListener('click', function () {
      remarcandoId = '';
      mostrarRemarcar();
    });
  }

  function concluirRemarcacao(id, novoHorario) {
    var r = B.remarcarAgendamento(agendamentos, id, novoHorario, bloqueios);
    if (r.erro) { recado('agenda-recado', r.erro, 'erro'); return; }
    lembretes.unshift('Remarcação registrada: ' + r.agendamento.nome + ', ' + r.agendamento.servicoNome + ', ' +
      B.formatarData(r.agendamento.data) + ', de ' + r.horarioAntigo + ' para ' + r.agendamento.horario + '. (demonstração)');
    remarcandoId = '';
    salvarAgenda();
    recado('agenda-recado', 'Remarcado com confirmação: ' + r.agendamento.nome +
      ' agora é às ' + r.agendamento.horario + '. Lembrete atualizado.', 'bom');
    mostrarHorarios(); mostrarAgendaDoDono();
  }

  function mostrarHistorico(nome, excetoId) {
    var historico = B.historicoDoCliente(agendamentos, nome, excetoId);
    $('cliente-historico').innerHTML = '<h4>Histórico de ' + esc(nome) + ' (demonstração)</h4>' +
      (historico.length
        ? '<ul class="lista lista-miuda">' + historico.map(function (a) {
            return '<li>' + B.formatarData(a.data) + ' às ' + esc(a.horario) + ' — ' +
              esc(a.servicoNome) + ' · ' + esc(a.estado) + '</li>';
          }).join('') + '</ul>'
        : '<p class="nota">Primeira vez por aqui: nenhum atendimento anterior registrado.</p>');
  }

  function mostrarAgendaDoDono() {
    var dia = $('dono-dia').value;
    var busca = $('dono-busca').value;
    var servicoId = $('dono-servico').value;
    mostrarIndicadores(dia);
    mostrarRemarcar();

    var filtrando = Boolean(busca.trim() || servicoId);
    var linha = B.linhaDoDia(agendamentos, dia, bloqueios);
    var visiveis = filtrando
      ? B.filtrarAgendamentos(agendamentos, { data: dia, busca: busca, servicoId: servicoId })
          .map(function (a) { return a.id; })
      : null;

    var itens = linha.map(function (slot) {
      var ag = slot.agendamento;
      if (filtrando && (!ag || visiveis.indexOf(ag.id) === -1)) return '';
      if (slot.estado === 'ocupado' && ag) {
        return '<li class="slot ocupado" draggable="true" data-arrastar="' + ag.id + '">' +
          '<div class="agendamento-linha"><span><strong>' + esc(slot.horario) + '</strong> — ' +
          esc(ag.servicoNome) + ' · <button type="button" class="nome-cliente" data-historico="' + ag.id + '">' +
          esc(ag.nome) + '</button>' + (ag.exemplo ? ' <span class="etiqueta">exemplo</span>' : '') + '</span>' +
          '<span class="etiqueta confirmado">confirmado</span>' +
          '<span><button type="button" class="botao botao-claro botao-mini" data-remarcar="' + ag.id + '">Remarcar</button> ' +
          '<button type="button" class="botao botao-claro botao-mini" data-cancelar="' + ag.id + '">Cancelar</button></span>' +
          '</div></li>';
      }
      if (slot.estado === 'bloqueado') {
        return '<li class="slot bloqueado" data-slot="' + slot.horario + '">' +
          '<div class="agendamento-linha"><span><strong>' + esc(slot.horario) + '</strong> — bloqueado pelo dono</span>' +
          '<button type="button" class="botao botao-claro botao-mini" data-desbloquear="' + slot.horario + '">Desbloquear</button>' +
          '</div></li>';
      }
      var canceladoNota = slot.cancelado
        ? ' <span class="nota">(cancelado: ' + esc(slot.cancelado.nome) + ')</span>' : '';
      return '<li class="slot livre" data-slot="' + slot.horario + '">' +
        '<div class="agendamento-linha"><span><strong>' + esc(slot.horario) + '</strong> — livre' + canceladoNota + '</span>' +
        '<button type="button" class="botao botao-claro botao-mini" data-bloquear="' + slot.horario + '">Bloquear</button>' +
        '</div></li>';
    }).join('');

    $('dono-lista').innerHTML = itens ||
      '<li class="vazio">Nada encontrado com essa busca neste dia. Limpe a busca para ver o dia inteiro.</li>';

    ligarAcoesDaAgenda(dia);

    $('lembretes-lista').innerHTML = lembretes.length
      ? lembretes.slice(0, 5).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('')
      : '<li class="vazio">Nenhum lembrete ainda. Ao confirmar um horário, o lembrete aparece aqui.</li>';
  }

  function ligarAcoesDaAgenda(dia) {
    function todos(seletor, fn) {
      Array.prototype.forEach.call(document.querySelectorAll(seletor), fn);
    }
    todos('[data-cancelar]', function (botao) {
      botao.addEventListener('click', function () {
        var r = B.cancelarAgendamento(agendamentos, botao.getAttribute('data-cancelar'));
        if (r.erro) { recado('agenda-recado', r.erro, 'erro'); return; }
        salvarAgenda();
        recado('agenda-recado', 'Horário de ' + r.agendamento.nome + ' cancelado. O horário voltou a ficar livre.', 'bom');
        mostrarHorarios(); mostrarAgendaDoDono();
      });
    });
    todos('[data-remarcar]', function (botao) {
      botao.addEventListener('click', function () {
        remarcandoId = botao.getAttribute('data-remarcar');
        mostrarRemarcar();
        $('remarcar-caixa').scrollIntoView({ block: 'nearest' });
      });
    });
    todos('[data-historico]', function (botao) {
      botao.addEventListener('click', function () {
        var ag = agendamentos.filter(function (a) { return a.id === botao.getAttribute('data-historico'); })[0];
        if (ag) mostrarHistorico(ag.nome, ag.id);
      });
    });
    todos('[data-bloquear]', function (botao) {
      botao.addEventListener('click', function () {
        var r = B.alternarBloqueio(bloqueios, dia, botao.getAttribute('data-bloquear'));
        bloqueios = r.bloqueios;
        salvarAgenda();
        recado('agenda-recado', 'Horário das ' + botao.getAttribute('data-bloquear') + ' bloqueado. Ninguém marca nele.', 'bom');
        mostrarHorarios(); mostrarAgendaDoDono();
      });
    });
    todos('[data-desbloquear]', function (botao) {
      botao.addEventListener('click', function () {
        var r = B.alternarBloqueio(bloqueios, dia, botao.getAttribute('data-desbloquear'));
        bloqueios = r.bloqueios;
        salvarAgenda();
        recado('agenda-recado', 'Horário das ' + botao.getAttribute('data-desbloquear') + ' liberado de novo.', 'bom');
        mostrarHorarios(); mostrarAgendaDoDono();
      });
    });
    // Arrastar e soltar (computador). No celular, o toque em Remarcar faz o mesmo.
    todos('[data-arrastar]', function (item) {
      item.addEventListener('dragstart', function (evento) {
        evento.dataTransfer.setData('text/plain', item.getAttribute('data-arrastar'));
        evento.dataTransfer.effectAllowed = 'move';
      });
    });
    todos('[data-slot]', function (slot) {
      slot.addEventListener('dragover', function (evento) {
        evento.preventDefault();
        slot.classList.add('soltar-aqui');
      });
      slot.addEventListener('dragleave', function () { slot.classList.remove('soltar-aqui'); });
      slot.addEventListener('drop', function (evento) {
        evento.preventDefault();
        slot.classList.remove('soltar-aqui');
        var id = evento.dataTransfer.getData('text/plain');
        if (id) concluirRemarcacao(id, slot.getAttribute('data-slot'));
      });
    });
  }

  $('agenda-dia').addEventListener('change', mostrarHorarios);
  $('dono-dia').addEventListener('change', mostrarAgendaDoDono);
  $('dono-servico').addEventListener('change', mostrarAgendaDoDono);
  $('dono-busca').addEventListener('input', mostrarAgendaDoDono);
  $('form-agenda').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var resultado = B.criarAgendamento(agendamentos, {
      servicoId: $('agenda-servico').value,
      data: $('agenda-dia').value,
      horario: horarioEscolhido,
      nome: $('agenda-nome').value,
      telefone: $('agenda-telefone').value
    }, bloqueios);
    if (resultado.erro) { recado('agenda-recado', resultado.erro, 'erro'); return; }
    agendamentos.push(resultado.agendamento);
    lembretes.unshift(B.lembreteDoAgendamento(resultado.agendamento) + ' (lembrete simulado)');
    salvarAgenda();
    $('dono-dia').value = resultado.agendamento.data;
    $('agenda-dia').value = resultado.agendamento.data;
    recado('agenda-recado', 'Confirmado! ' + resultado.agendamento.servicoNome + ' para ' +
      resultado.agendamento.nome + ', ' + B.formatarData(resultado.agendamento.data) +
      ' às ' + resultado.agendamento.horario + '. Lembrete registrado ao lado.', 'bom');
    horarioEscolhido = '';
    mostrarHorarios(); mostrarAgendaDoDono();
  });

  /* ---------------- Painel ---------------- */
  var vendasAtuais = null;
  var resumoAtual = null;
  var ordemTabela = { campo: 'valor', crescente: false };

  function graficoSvg(serie, agrupamento) {
    if (!serie.length) {
      return '<p class="nota">Sem vendas com data neste período para desenhar o gráfico.</p>';
    }
    var largura = 720, altura = 240, margemBaixo = 34, margemTopo = 26;
    var maior = Math.max.apply(null, serie.map(function (s) { return s.valor; }).concat([1]));
    var passo = largura / serie.length;
    var larguraBarra = Math.min(64, passo * 0.62);
    var barras = serie.map(function (s, i) {
      var h = Math.max(3, (s.valor / maior) * (altura - margemBaixo - margemTopo));
      var x = i * passo + (passo - larguraBarra) / 2;
      var y = altura - margemBaixo - h;
      var rotuloValor = s.valor >= 1000
        ? 'R$ ' + (s.valor / 1000).toFixed(1).replace('.', ',') + ' mil'
        : B.formatarReais(s.valor).replace(',00', '');
      return '<g><rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + larguraBarra.toFixed(1) +
        '" height="' + h.toFixed(1) + '" rx="3" class="barra-grafico"><title>' +
        (agrupamento === 'semana' ? 'Semana de ' : 'Dia ') + B.formatarData(s.data) + ': ' +
        B.formatarReais(s.valor) + '</title></rect>' +
        '<text x="' + (x + larguraBarra / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) +
        '" text-anchor="middle" class="grafico-valor">' + esc(rotuloValor) + '</text>' +
        '<text x="' + (x + larguraBarra / 2).toFixed(1) + '" y="' + (altura - 12) +
        '" text-anchor="middle" class="grafico-rotulo">' + esc(s.rotulo) + '</text></g>';
    }).join('');
    var descricao = 'Gráfico de barras: ' + serie.map(function (s) {
      return B.formatarData(s.data) + ' vendeu ' + B.formatarReais(s.valor);
    }).join('; ') + '.';
    return '<svg viewBox="0 0 ' + largura + ' ' + altura + '" role="img" aria-label="' + esc(descricao) +
      '" class="grafico-svg">' +
      '<line x1="0" y1="' + (altura - margemBaixo) + '" x2="' + largura + '" y2="' + (altura - margemBaixo) +
      '" class="grafico-eixo"></line>' + barras + '</svg>' +
      '<p class="nota">' + (agrupamento === 'semana'
        ? 'Cada barra é uma semana (começando na segunda-feira).'
        : 'Cada barra é um dia com venda.') + ' Passe o dedo ou o mouse para ver o valor exato.</p>';
  }

  function mostrarTabela(produtos) {
    var colunas = [
      { campo: 'item', titulo: 'Item' },
      { campo: 'quantidade', titulo: 'Quantidade' },
      { campo: 'vendas', titulo: 'Vendas' },
      { campo: 'valorMedio', titulo: 'Valor médio' },
      { campo: 'valor', titulo: 'Total' }
    ];
    var ordenados = B.ordenarProdutos(produtos, ordemTabela.campo, ordemTabela.crescente);
    var cabeca = '<thead><tr>' + colunas.map(function (c) {
      var seta = ordemTabela.campo === c.campo ? (ordemTabela.crescente ? ' ↑' : ' ↓') : '';
      var aria = ordemTabela.campo === c.campo
        ? ' aria-sort="' + (ordemTabela.crescente ? 'ascending' : 'descending') + '"' : '';
      return '<th' + aria + '><button type="button" class="ordenar" data-ordenar="' + c.campo + '">' +
        esc(c.titulo) + seta + '</button></th>';
    }).join('') + '</tr></thead>';
    var corpo = '<tbody>' + (ordenados.length ? ordenados.map(function (p) {
      return '<tr><td>' + esc(p.item) + '</td><td>' + p.quantidade + '</td><td>' + p.vendas +
        '</td><td>' + B.formatarReais(p.valorMedio) + '</td><td><strong>' +
        B.formatarReais(p.valor) + '</strong></td></tr>';
    }).join('') : '<tr><td colspan="5">Nenhum item neste período.</td></tr>') + '</tbody>';
    $('painel-tabela').innerHTML = cabeca + corpo;
    Array.prototype.forEach.call(document.querySelectorAll('[data-ordenar]'), function (botao) {
      botao.addEventListener('click', function () {
        var campo = botao.getAttribute('data-ordenar');
        if (ordemTabela.campo === campo) ordemTabela.crescente = !ordemTabela.crescente;
        else ordemTabela = { campo: campo, crescente: campo === 'item' };
        mostrarTabela(produtos);
      });
    });
  }

  function desenharPainel() {
    if (!vendasAtuais) return;
    var periodo = $('painel-periodo').value;
    var agrupamento = $('painel-agrupamento').value;
    var r = B.resumirVendas(vendasAtuais, periodo);
    resumoAtual = r;

    var rotulosPeriodo = {
      'mes': 'mês mais recente', 'mes-anterior': 'mês anterior',
      '30-dias': 'últimos 30 dias', 'tudo': 'toda a planilha'
    };
    $('painel-numeros').innerHTML =
      '<div class="numero"><p class="rotulo">Vendas (' + rotulosPeriodo[periodo] + ')</p><p class="grande">' +
      B.formatarReais(r.total) + '</p><p class="nota">' + r.quantidadeVendas + ' vendas contadas.</p></div>' +
      '<div class="numero"><p class="rotulo">Valor médio por venda</p><p class="grande">' +
      B.formatarReais(r.ticketMedio) + '</p><p class="nota">É o total dividido pela quantidade de vendas.</p></div>' +
      '<div class="numero"><p class="rotulo">Itens diferentes vendidos</p><p class="grande">' +
      r.produtos.length + '</p><p class="nota">Serviços e peças somados.</p></div>' +
      '<div class="numero"><p class="rotulo">Itens acabando</p><p class="grande">' + r.acabando.length +
      '</p><p class="nota">Com 5 ou menos em estoque.</p></div>';

    $('painel-comparacao').textContent = B.textoComparacao(r);
    $('painel-grafico').innerHTML = graficoSvg(B.serieDeVendas(vendasAtuais, periodo, agrupamento), agrupamento);

    var maior = r.maisVendidos.length ? r.maisVendidos[0].valor : 1;
    $('painel-mais-vendidos').innerHTML = r.maisVendidos.length ? r.maisVendidos.map(function (i) {
      var largura = Math.max(3, Math.round((i.valor / maior) * 100));
      return '<div class="barra-linha"><span>' + esc(i.item) + ' (' + i.quantidade + ' un.)</span><strong>' +
        B.formatarReais(i.valor) + '</strong><div class="barra-trilho"><div class="barra" style="width:' + largura + '%"></div></div></div>';
    }).join('') : '<p class="nota">Nenhuma venda neste período.</p>';

    $('painel-acabando').innerHTML = r.acabando.length ? r.acabando.map(function (e) {
      return '<li><strong>' + esc(e.item) + '</strong> — restam ' + e.estoque +
        (e.estoque <= 2 ? '. Está quase acabando.' : '.') +
        '<br><span class="nota">Vendeu ' + e.vendido + ' na planilha. Sugestão: encomendar ' +
        e.sugestaoCompra + ' para não faltar.</span></li>';
    }).join('') : '<li class="vazio">Nada acabando: todos os itens têm mais de 5 em estoque.</li>';

    mostrarTabela(r.produtos);
  }

  function mostrarPainel(textoPlanilha, origem) {
    var leitura = B.lerPlanilha(textoPlanilha);
    if (leitura.erro) {
      recado('painel-recado', leitura.erro, 'erro');
      $('painel-avisos').innerHTML = '';
      return;
    }
    vendasAtuais = leitura.vendas;
    var ignoradas = leitura.linhasIgnoradas
      ? ' ' + leitura.linhasIgnoradas + ' linha(s) foram ignoradas (veja os avisos).' : '';
    recado('painel-recado', origem + ' ' + leitura.vendas.length + ' vendas lidas.' + ignoradas, 'bom');
    $('painel-avisos').innerHTML = (leitura.avisos || []).map(function (a) {
      return '<li>' + esc(a) + '</li>';
    }).join('');
    desenharPainel();
  }

  $('painel-exemplo').addEventListener('click', function () {
    mostrarPainel(B.planilhaDeExemplo(), 'Planilha de exemplo carregada (demonstração).');
  });
  $('painel-arquivo').addEventListener('change', function () {
    var arquivo = $('painel-arquivo').files[0];
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onload = function () { mostrarPainel(String(leitor.result), 'Sua planilha foi lida aqui no aparelho.'); };
    leitor.onerror = function () {
      recado('painel-recado', 'Não consegui ler esse arquivo. Salve a planilha no formato de texto separado por vírgulas e tente de novo.', 'erro');
    };
    leitor.readAsText(arquivo);
  });
  $('painel-periodo').addEventListener('change', desenharPainel);
  $('painel-agrupamento').addEventListener('change', desenharPainel);
  $('painel-baixar').addEventListener('click', function () {
    if (!resumoAtual) { recado('painel-recado', 'Primeiro carregue uma planilha para gerar o resumo.', 'erro'); return; }
    var blob = new Blob([B.textoResumo(resumoAtual)], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'resumo-do-mes.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  /* ---------------- Atendimento ---------------- */
  var base = ler('balcao2.base', null) || JSON.parse(JSON.stringify(B.BASE_PADRAO));
  var historico = ler('balcao2.historico', []);
  var registro = ler('balcao2.registro', []);
  var chamados = ler('balcao2.chamados', []);
  var acontecimentos = ler('balcao2.acontecimentos', []);

  function salvarAtendimento() {
    guardar('balcao2.base', base);
    guardar('balcao2.historico', historico.slice(-40));
    guardar('balcao2.registro', registro.slice(0, 60));
    guardar('balcao2.chamados', chamados.slice(0, 30));
    guardar('balcao2.acontecimentos', acontecimentos.slice(-100));
  }

  function mostrarNumerosAtendimento() {
    var n = B.estatisticasAtendimento(acontecimentos);
    var esperando = chamados.filter(function (c) { return c.estado === 'esperando'; }).length;
    $('atendimento-numeros').innerHTML =
      '<div class="indicador"><span class="indicador-numero">' + n.total + '</span><span>perguntas nesta demonstração</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' +
      (n.percentualResolvido === null ? '—' : n.percentualResolvido + '%') +
      '</span><span>resolvidas só com a base aprovada</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + esperando + '</span><span>esperando o dono agora</span></div>' +
      '<p class="nota indicadores-nota">Números desta demonstração, contados das perguntas feitas aqui na página. ' +
      'O resto não é chute: vira chamado para o dono, com resumo.</p>';
  }

  function mostrarFila() {
    var esperando = chamados.filter(function (c) { return c.estado === 'esperando'; });
    $('fila-lista').innerHTML = esperando.length ? esperando.map(function (c) {
      return '<li><strong>' + esc(c.pergunta) + '</strong>' +
        (c.quando ? ' <span class="nota">(' + esc(c.quando) + ')</span>' : '') +
        '<br><span class="nota">' + esc(c.resumo) + '</span>' +
        '<br><button type="button" class="botao botao-claro botao-mini" data-resolver="' + c.id +
        '">Marcar como respondido</button></li>';
    }).join('') : '<li class="vazio">Fila vazia. Quando uma pergunta sair da base aprovada, ela aparece aqui.</li>';
    Array.prototype.forEach.call(document.querySelectorAll('[data-resolver]'), function (botao) {
      botao.addEventListener('click', function () {
        chamados = B.resolverChamado(chamados, botao.getAttribute('data-resolver'));
        registro.unshift('Dono respondeu um chamado da fila.');
        salvarAtendimento();
        mostrarFila(); mostrarRegistro(); mostrarNumerosAtendimento();
      });
    });
  }

  function mostrarBase() {
    var categorias = B.categoriasDaBase(base);
    var selecionada = $('base-categoria').value;
    $('base-categoria').innerHTML = '<option value="">Todas as categorias</option>' + categorias.map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === selecionada ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');
    $('base-lista').innerHTML = base.map(function (entrada, i) {
      if (selecionada && (entrada.categoria || 'Sem categoria') !== selecionada) return '';
      return '<div class="base-entrada"><h4>' + esc(entrada.assunto) +
        ' <span class="etiqueta">' + esc(entrada.categoria || 'Sem categoria') + '</span></h4>' +
        '<label>Palavras que chamam esta resposta (separadas por vírgula)' +
        '<input type="text" data-base-palavras="' + i + '" value="' + esc(entrada.palavras) + '"></label>' +
        '<label>Resposta aprovada<textarea rows="3" data-base-resposta="' + i + '">' + esc(entrada.resposta) + '</textarea></label></div>';
    }).join('') || '<p class="nota">Nenhuma resposta nesta categoria ainda.</p>';
  }

  function mostrarRegistro() {
    var linhas = B.filtrarRegistro(registro, $('registro-busca').value);
    $('registro-lista').innerHTML = linhas.length
      ? linhas.slice(0, 10).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('')
      : '<li class="vazio">' + (registro.length
          ? 'Nada no registro com essa busca.'
          : 'Nenhuma conversa registrada ainda.') + '</li>';
  }

  function bolha(classe, texto) {
    var div = document.createElement('div');
    div.className = 'mensagem ' + classe;
    div.textContent = texto;
    $('conversa').appendChild(div);
    $('conversa').scrollTop = $('conversa').scrollHeight;
  }

  function perguntar(pergunta) {
    bolha('cliente', pergunta);
    var resposta = B.responder(pergunta, base, historico);
    historico.push({ quem: 'cliente', texto: pergunta });
    historico.push({ quem: 'atendimento', texto: resposta.texto });
    bolha('atendimento', resposta.texto);
    if (resposta.respondido) {
      acontecimentos.push({ tipo: 'respondida' });
      registro.unshift('Respondido com a base aprovada (' + resposta.assunto + '): "' + pergunta + '"');
    } else {
      acontecimentos.push({ tipo: 'chamou-dono' });
      chamados.unshift(B.criarChamado(pergunta, resposta.resumoParaODono, 'hoje às ' + horaAgora()));
      bolha('chamado', 'Entrou na fila do dono com este resumo — ' + resposta.resumoParaODono);
      registro.unshift('Chamou o dono: ' + resposta.resumoParaODono);
    }
    salvarAtendimento();
    mostrarFila(); mostrarRegistro(); mostrarNumerosAtendimento();
  }

  function iniciarConversa() {
    if (!historico.length) {
      bolha('atendimento', 'Olá! Sou o atendimento da Oficina Exemplo (demonstração). Pergunte sobre horário, endereço, preços, pagamento ou agendamento.');
    } else {
      historico.slice(-10).forEach(function (m) { bolha(m.quem, m.texto); });
    }
    $('perguntas-rapidas').innerHTML = B.PERGUNTAS_RAPIDAS.map(function (p) {
      return '<button type="button" class="pergunta-rapida" data-pergunta="' + esc(p) + '">' + esc(p) + '</button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-pergunta]'), function (botao) {
      botao.addEventListener('click', function () {
        perguntar(botao.getAttribute('data-pergunta'));
      });
    });
  }

  $('base-categoria').addEventListener('change', mostrarBase);
  $('base-salvar').addEventListener('click', function () {
    base.forEach(function (entrada, i) {
      var palavras = document.querySelector('[data-base-palavras="' + i + '"]');
      var resposta = document.querySelector('[data-base-resposta="' + i + '"]');
      if (palavras) entrada.palavras = palavras.value;
      if (resposta) entrada.resposta = resposta.value;
    });
    salvarAtendimento();
    recado('base-recado', 'Respostas aprovadas salvas. O atendimento passa a usar só esta versão.', 'bom');
  });
  $('form-base-nova').addEventListener('submit', function (evento) {
    evento.preventDefault();
    base.push({
      assunto: $('base-nova-assunto').value.trim(),
      categoria: $('base-nova-categoria').value.trim(),
      palavras: $('base-nova-palavras').value.trim(),
      resposta: $('base-nova-resposta').value.trim()
    });
    salvarAtendimento();
    evento.target.reset();
    mostrarBase();
    recado('base-recado', 'Resposta adicionada à lista aprovada. Já pode testar na conversa.', 'bom');
  });
  $('registro-busca').addEventListener('input', mostrarRegistro);
  $('form-conversa').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var pergunta = $('conversa-texto').value.trim();
    if (!pergunta) return;
    $('conversa-texto').value = '';
    perguntar(pergunta);
  });

  montarAgenda();
  mostrarPainel(B.planilhaDeExemplo(), 'Planilha de exemplo carregada (demonstração).');
  mostrarBase();
  mostrarRegistro();
  mostrarFila();
  mostrarNumerosAtendimento();
  iniciarConversa();
})();
