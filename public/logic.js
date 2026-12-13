// Balcão — regras do produto, sem dependências, em português e inglês.
// Funciona no navegador e nos testes (Node).
// Portuguese is the default; pass 'en' as the language for English.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Balcao = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SERVICOS = [
    { id: 'revisao', nome: 'Revisão completa', duracao: '1 hora', preco: 180 },
    { id: 'troca-oleo', nome: 'Troca de óleo', duracao: '40 minutos', preco: 120 },
    { id: 'alinhamento', nome: 'Alinhamento e balanceamento', duracao: '50 minutos', preco: 150 },
    { id: 'avaliacao', nome: 'Avaliação sem compromisso', duracao: '20 minutos', preco: 0 }
  ];

  var SERVICOS_EN = [
    { id: 'revisao', nome: 'Full service', duracao: '1 hour', preco: 180 },
    { id: 'troca-oleo', nome: 'Oil change', duracao: '40 minutes', preco: 120 },
    { id: 'alinhamento', nome: 'Wheel alignment and balancing', duracao: '50 minutes', preco: 150 },
    { id: 'avaliacao', nome: 'Free check, no obligation', duracao: '20 minutes', preco: 0 }
  ];

  function emIngles(idioma) { return idioma === 'en'; }
  function servicos(idioma) { return emIngles(idioma) ? SERVICOS_EN : SERVICOS; }

  var HORARIOS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  function normalizar(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatarReais(valor) {
    var n = Number(valor) || 0;
    var sinal = n < 0 ? '-' : '';
    return sinal + 'R$ ' + Math.abs(n).toFixed(2).replace('.', ',')
      .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function formatarDolares(valor) {
    var n = Number(valor) || 0;
    var sinal = n < 0 ? '-' : '';
    return sinal + '$' + Math.abs(n).toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function formatarDinheiro(valor, idioma) {
    return emIngles(idioma) ? formatarDolares(valor) : formatarReais(valor);
  }

  function formatarData(iso, idioma) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return String(iso || '');
    return emIngles(idioma)
      ? p[1] + '/' + p[2] + '/' + p[0]
      : p[2] + '/' + p[1] + '/' + p[0];
  }

  function isoDe(data) {
    return data.getFullYear() + '-' + ('0' + (data.getMonth() + 1)).slice(-2) +
      '-' + ('0' + data.getDate()).slice(-2);
  }

  function somarDias(iso, dias) {
    var p = String(iso).split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + dias);
    return isoDe(d);
  }

  // ---------- Agenda ----------

  function bloqueado(bloqueios, data, horario) {
    return (bloqueios || []).some(function (b) {
      return b.data === data && b.horario === horario;
    });
  }

  function horariosLivres(agendamentos, data, bloqueios) {
    var ocupados = {};
    (agendamentos || []).forEach(function (a) {
      if (a.data === data && a.estado !== 'cancelado') ocupados[a.horario] = true;
    });
    return HORARIOS.filter(function (h) {
      return !ocupados[h] && !bloqueado(bloqueios, data, h);
    });
  }

  // Linha do dia do dono: cada horário com seu estado.
  function linhaDoDia(agendamentos, data, bloqueios) {
    return HORARIOS.map(function (h) {
      var ag = (agendamentos || []).filter(function (a) {
        return a.data === data && a.horario === h && a.estado !== 'cancelado';
      })[0] || null;
      var cancelado = (agendamentos || []).filter(function (a) {
        return a.data === data && a.horario === h && a.estado === 'cancelado';
      })[0] || null;
      return {
        horario: h,
        estado: ag ? 'ocupado' : (bloqueado(bloqueios, data, h) ? 'bloqueado' : 'livre'),
        agendamento: ag,
        cancelado: cancelado
      };
    });
  }

  function criarAgendamento(agendamentos, dados, bloqueios, idioma) {
    var en = emIngles(idioma);
    var servico = servicos(idioma).filter(function (s) { return s.id === dados.servicoId; })[0];
    if (!servico) return { erro: en ? 'Please choose a service from the list.' : 'Escolha um serviço da lista.' };
    if (!dados.data) return { erro: en ? 'Please choose a day.' : 'Escolha um dia.' };
    if (!dados.horario) return { erro: en ? 'Please choose an open time.' : 'Escolha um horário livre.' };
    if (!String(dados.nome || '').trim()) {
      return { erro: en ? 'Please write the name of the person coming in.' : 'Escreva o nome de quem vai ser atendido.' };
    }
    if (bloqueado(bloqueios, dados.data, dados.horario)) {
      return { erro: en ? 'The owner has blocked that time. Please choose another one.' : 'Esse horário está bloqueado pelo dono. Escolha outro, por favor.' };
    }
    if (horariosLivres(agendamentos, dados.data, bloqueios).indexOf(dados.horario) === -1) {
      return { erro: en ? 'That time was just taken. Please choose another one.' : 'Esse horário acabou de ser ocupado. Escolha outro, por favor.' };
    }
    return {
      agendamento: {
        id: 'ag-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36),
        servicoId: servico.id,
        servicoNome: servico.nome,
        preco: servico.preco,
        data: dados.data,
        horario: dados.horario,
        nome: String(dados.nome).trim(),
        telefone: String(dados.telefone || '').trim(),
        estado: 'confirmado',
        lembrete: true,
        exemplo: false
      }
    };
  }

  function remarcarAgendamento(agendamentos, id, novoHorario, bloqueios, idioma) {
    var en = emIngles(idioma);
    var ag = (agendamentos || []).filter(function (a) { return a.id === id; })[0];
    if (!ag) return { erro: en ? 'I could not find that booking.' : 'Não achei esse horário na agenda.' };
    if (ag.estado === 'cancelado') {
      return { erro: en ? 'A cancelled booking cannot be moved.' : 'Horário cancelado não pode ser remarcado.' };
    }
    if (novoHorario === ag.horario) return { erro: en ? 'That is already the current time.' : 'Esse já é o horário atual.' };
    if (bloqueado(bloqueios, ag.data, novoHorario)) {
      return { erro: en ? 'The owner has blocked the new time.' : 'O novo horário está bloqueado pelo dono.' };
    }
    var livres = horariosLivres(agendamentos, ag.data, bloqueios);
    if (livres.indexOf(novoHorario) === -1) {
      return { erro: en ? 'The new time is not open. Please choose another one.' : 'O novo horário não está livre. Escolha outro.' };
    }
    var antigo = ag.horario;
    ag.horario = novoHorario;
    return { agendamento: ag, horarioAntigo: antigo };
  }

  function cancelarAgendamento(agendamentos, id, idioma) {
    var ag = (agendamentos || []).filter(function (a) { return a.id === id; })[0];
    if (!ag) return { erro: emIngles(idioma) ? 'I could not find that booking.' : 'Não achei esse horário na agenda.' };
    ag.estado = 'cancelado';
    return { agendamento: ag };
  }

  function alternarBloqueio(bloqueios, data, horario) {
    var lista = (bloqueios || []).slice();
    var idx = -1;
    lista.forEach(function (b, i) { if (b.data === data && b.horario === horario) idx = i; });
    if (idx !== -1) { lista.splice(idx, 1); return { bloqueios: lista, bloqueadoAgora: false }; }
    lista.push({ data: data, horario: horario });
    return { bloqueios: lista, bloqueadoAgora: true };
  }

  function filtrarAgendamentos(agendamentos, filtros) {
    var f = filtros || {};
    var busca = normalizar(f.busca);
    return (agendamentos || []).filter(function (a) {
      if (f.data && a.data !== f.data) return false;
      if (f.servicoId && a.servicoId !== f.servicoId) return false;
      if (busca) {
        var alvo = normalizar(a.nome + ' ' + (a.telefone || '') + ' ' + a.servicoNome);
        if (alvo.indexOf(busca) === -1) return false;
      }
      return true;
    }).sort(function (a, b) {
      if (a.data !== b.data) return a.data < b.data ? -1 : 1;
      return a.horario < b.horario ? -1 : 1;
    });
  }

  function historicoDoCliente(agendamentos, nome, excetoId) {
    var alvo = normalizar(nome);
    return (agendamentos || []).filter(function (a) {
      return normalizar(a.nome) === alvo && a.id !== excetoId;
    }).sort(function (a, b) { return a.data > b.data ? -1 : 1; });
  }

  // Números do dia para o dono. Sem inventar: lembrete programado é fato;
  // falta evitada, nesta demonstração, não é medida — só explicada.
  function indicadoresDoDia(agendamentos, data, bloqueios) {
    var doDia = (agendamentos || []).filter(function (a) { return a.data === data; });
    var confirmados = doDia.filter(function (a) { return a.estado === 'confirmado'; });
    var cancelados = doDia.filter(function (a) { return a.estado === 'cancelado'; });
    var bloqueados = HORARIOS.filter(function (h) { return bloqueado(bloqueios, data, h); }).length;
    var disponiveis = HORARIOS.length - bloqueados;
    var receita = confirmados.reduce(function (s, a) { return s + (Number(a.preco) || 0); }, 0);
    var lembretes = confirmados.filter(function (a) { return a.lembrete; }).length;
    return {
      atendimentos: confirmados.length,
      cancelados: cancelados.length,
      bloqueados: bloqueados,
      livres: Math.max(0, disponiveis - confirmados.length),
      ocupacaoPercentual: disponiveis ? Math.round((confirmados.length / disponiveis) * 100) : 0,
      receitaPrevista: receita,
      lembretesProgramados: lembretes
    };
  }

  function lembreteDoAgendamento(agendamento, idioma) {
    if (emIngles(idioma)) {
      return 'Hi, ' + agendamento.nome + '! A reminder from Example Auto Shop: ' +
        agendamento.servicoNome + ' on ' + formatarData(agendamento.data, idioma) +
        ' at ' + agendamento.horario + '. Need a different time? Just reply to this message.';
    }
    return 'Olá, ' + agendamento.nome + '! Lembrete da Oficina Exemplo: ' +
      agendamento.servicoNome + ' no dia ' + formatarData(agendamento.data) +
      ' às ' + agendamento.horario + '. Se precisar remarcar, é só responder esta mensagem.';
  }

  // Agenda de exemplo para a demonstração já abrir "viva".
  function agendamentosDeExemplo(hoje, idioma) {
    var en = emIngles(idioma);
    var base = hoje ? new Date(hoje) : new Date();
    function diaUtil(deslocamento) {
      var d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + deslocamento);
      while (d.getDay() === 0) d.setDate(d.getDate() + 1);
      return isoDe(d);
    }
    function ag(id, servicoId, deslocamento, horario, nome, estado) {
      var s = servicos(idioma).filter(function (x) { return x.id === servicoId; })[0];
      return {
        id: id, servicoId: s.id, servicoNome: s.nome, preco: s.preco,
        data: diaUtil(deslocamento), horario: horario, nome: nome,
        telefone: en ? '(555) 010-0000' : '(11) 99999-0000',
        estado: estado || 'confirmado',
        lembrete: true, exemplo: true
      };
    }
    var nomes = en
      ? ['Sarah Miller', 'James Parker', 'Emily Carter', 'Michael Reed', 'Sarah Miller',
        'Jessica Lane', 'Sarah Miller', 'Sarah Miller', 'Robert Brooks', 'Olivia Grant']
      : ['Maria Silva', 'João Pereira', 'Ana Costa', 'Carlos Mendes', 'Maria Silva',
        'Fernanda Lima', 'Maria Silva', 'Maria Silva', 'Roberto Alves', 'Juliana Rocha'];
    return [
      ag('ex-1', 'revisao', 0, '08:00', nomes[0]),
      ag('ex-2', 'troca-oleo', 0, '09:00', nomes[1]),
      ag('ex-3', 'alinhamento', 0, '10:00', nomes[2]),
      ag('ex-4', 'troca-oleo', 0, '13:00', nomes[3], 'cancelado'),
      ag('ex-5', 'revisao', 0, '14:00', nomes[4]),
      ag('ex-6', 'avaliacao', 0, '16:00', nomes[5]),
      ag('ex-7', 'troca-oleo', -6, '09:00', nomes[6]),
      ag('ex-8', 'alinhamento', -13, '10:00', nomes[7]),
      ag('ex-9', 'revisao', 1, '08:00', nomes[8]),
      ag('ex-10', 'troca-oleo', 1, '11:00', nomes[9])
    ];
  }

  function bloqueiosDeExemplo(hoje) {
    var base = hoje ? new Date(hoje) : new Date();
    var d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    while (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return [{ data: isoDe(d), horario: '17:00' }];
  }

  // ---------- Painel (planilha) ----------

  // Lê arquivo de planilha em texto (separado por vírgula ou ponto e vírgula).
  // Colunas esperadas: data, item, quantidade, valor, estoque
  // English headings work too: date, item, quantity, amount, stock.
  function lerPlanilha(texto, idioma) {
    var en = emIngles(idioma);
    var limpo = String(texto || '').replace(/^\uFEFF/, '');
    var linhas = limpo.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
      .split('\n').filter(function (l) { return l.trim() !== ''; });
    if (linhas.length < 2) {
      return { erro: en
        ? 'The sheet needs a heading row and at least one sale row.'
        : 'A planilha precisa de uma linha de títulos e pelo menos uma linha de venda.' };
    }
    var separador = linhas[0].indexOf(';') !== -1 ? ';' : ',';
    var titulos = dividirLinha(linhas[0], separador).map(function (t) { return normalizar(t); });
    function coluna(nomes) {
      for (var i = 0; i < nomes.length; i++) {
        var idx = titulos.indexOf(nomes[i]);
        if (idx !== -1) return idx;
      }
      return -1;
    }
    var cData = coluna(['data', 'dia', 'date', 'day']);
    var cItem = coluna(['item', 'produto', 'servico', 'descricao', 'product', 'service', 'description']);
    var cQtd = coluna(['quantidade', 'qtd', 'quant', 'quantity', 'qty']);
    var cValor = coluna(['valor', 'preco', 'total', 'venda', 'amount', 'price', 'value', 'sale']);
    var cEstoque = coluna(['estoque', 'estoque atual', 'restante', 'stock', 'in stock', 'remaining']);
    if (cItem === -1 || cValor === -1) {
      return { erro: en
        ? 'I could not find the "item" and "amount" columns. Please check the headings in the first row: date, item, quantity, amount, stock.'
        : 'Não achei as colunas "item" e "valor". Confira os títulos da primeira linha: data, item, quantidade, valor, estoque.' };
    }
    var vendas = [], avisos = [], ignoradas = 0;
    for (var i = 1; i < linhas.length; i++) {
      var celulas = dividirLinha(linhas[i], separador);
      var item = String(celulas[cItem] || '').trim();
      if (!item) { ignoradas++; continue; }
      var valor = numero(celulas[cValor], null, idioma);
      if (valor === null) {
        ignoradas++;
        if (avisos.length < 3) {
          avisos.push(en
            ? 'Row ' + (i + 1) + ' was skipped: the amount for "' + item + '" does not look like a number.'
            : 'Linha ' + (i + 1) + ' ignorada: o valor de "' + item + '" não parece um número.');
        }
        continue;
      }
      var dataTexto = cData === -1 ? '' : String(celulas[cData] || '').trim();
      var dataIso = normalizarData(dataTexto, idioma);
      if (dataTexto && !dataIso && avisos.length < 3) {
        avisos.push(en
          ? 'Row ' + (i + 1) + ': the date "' + dataTexto + '" was not understood. Use month/day/year, like 12/02/2026.'
          : 'Linha ' + (i + 1) + ': a data "' + dataTexto + '" não foi entendida. Use dia/mês/ano, como 02/12/2026.');
      }
      vendas.push({
        data: dataIso || dataTexto,
        item: item,
        quantidade: cQtd === -1 ? 1 : numero(celulas[cQtd], 1, idioma),
        valor: valor,
        estoque: cEstoque === -1 ? null : numero(celulas[cEstoque], null, idioma)
      });
    }
    if (!vendas.length) {
      return { erro: en
        ? 'No sales found in the sheet. Please check that the rows have an item and an amount.'
        : 'Nenhuma venda encontrada na planilha. Confira se as linhas têm item e valor preenchidos.' };
    }
    if (cData === -1) {
      avisos.push(en
        ? 'Without a "date" column, sales cannot be split by month or compared across periods.'
        : 'Sem a coluna "data", não dá para separar por mês nem comparar períodos.');
    }
    if (cEstoque === -1) {
      avisos.push(en
        ? 'Without a "stock" column, the running-low warning stays off.'
        : 'Sem a coluna "estoque", o aviso de itens acabando fica desligado.');
    }
    return { vendas: vendas, avisos: avisos, linhasIgnoradas: ignoradas };
  }

  function normalizarData(texto, idioma) {
    var t = String(texto || '').trim();
    var m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) {
      // Português: dia/mês/ano. English: month/day/year.
      var dia = emIngles(idioma) ? m[2] : m[1];
      var mes = emIngles(idioma) ? m[1] : m[2];
      if (Number(mes) < 1 || Number(mes) > 12 || Number(dia) < 1 || Number(dia) > 31) return '';
      return m[3] + '-' + ('0' + mes).slice(-2) + '-' + ('0' + dia).slice(-2);
    }
    return '';
  }

  function dividirLinha(linha, separador) {
    var celulas = [], atual = '', dentroAspas = false;
    for (var i = 0; i < linha.length; i++) {
      var c = linha[i];
      if (c === '"') {
        if (dentroAspas && linha[i + 1] === '"') { atual += '"'; i++; }
        else dentroAspas = !dentroAspas;
      } else if (c === separador && !dentroAspas) {
        celulas.push(atual); atual = '';
      } else atual += c;
    }
    celulas.push(atual);
    return celulas;
  }

  function numero(valor, padrao, idioma) {
    if (valor === null || valor === undefined || String(valor).trim() === '') return padrao;
    var texto = String(valor).replace(/[R$\s]/g, '');
    var temVirgula = texto.indexOf(',') !== -1;
    var temPonto = texto.indexOf('.') !== -1;
    if (temVirgula && temPonto) {
      // O último separador é o decimal: 1.234,56 ou 1,234.56.
      if (texto.lastIndexOf(',') > texto.lastIndexOf('.')) {
        texto = texto.replace(/\./g, '').replace(',', '.');
      } else {
        texto = texto.replace(/,/g, '');
      }
    } else if (temVirgula) {
      // Em inglês, 1,000 é mil; em português, 70,00 é setenta.
      texto = emIngles(idioma) && /^-?\d{1,3}(,\d{3})+$/.test(texto)
        ? texto.replace(/,/g, '')
        : texto.replace(',', '.');
    }
    var n = parseFloat(texto);
    return isNaN(n) ? padrao : n;
  }

  function mesDaData(data) {
    var iso = normalizarData(data);
    return iso ? iso.slice(0, 7) : '';
  }

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MESES_EN = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  function nomeDoMes(mesIso, idioma) {
    var p = String(mesIso || '').split('-');
    if (p.length !== 2) return String(mesIso || '');
    return emIngles(idioma)
      ? MESES_EN[Number(p[1]) - 1] + ' ' + p[0]
      : MESES[Number(p[1]) - 1] + ' de ' + p[0];
  }

  // Períodos: 'mes' (mês mais recente), 'mes-anterior', '30-dias', 'tudo'.
  function filtrarPeriodo(vendas, periodo) {
    var comData = vendas.filter(function (v) { return normalizarData(v.data); });
    if (!comData.length || periodo === 'tudo') return vendas.slice();
    var ultima = comData.map(function (v) { return normalizarData(v.data); }).sort().pop();
    var mesAtual = ultima.slice(0, 7);
    if (periodo === '30-dias') {
      var inicio = somarDias(ultima, -29);
      return vendas.filter(function (v) {
        var d = normalizarData(v.data);
        return d && d >= inicio && d <= ultima;
      });
    }
    var meses = {};
    comData.forEach(function (v) { meses[mesDaData(v.data)] = true; });
    var lista = Object.keys(meses).sort();
    var alvo = periodo === 'mes-anterior'
      ? (lista.length > 1 ? lista[lista.length - 2] : mesAtual)
      : mesAtual;
    return vendas.filter(function (v) { return mesDaData(v.data) === alvo; });
  }

  function resumirVendas(vendas, periodo) {
    var meses = {};
    vendas.forEach(function (v) {
      var mes = mesDaData(v.data);
      if (mes) meses[mes] = (meses[mes] || 0) + v.valor;
    });
    var listaMeses = Object.keys(meses).sort();
    var mesAtual = listaMeses[listaMeses.length - 1] || '';
    var mesAnterior = listaMeses.length > 1 ? listaMeses[listaMeses.length - 2] : '';
    var doPeriodo = filtrarPeriodo(vendas, periodo || 'mes');

    var total = doPeriodo.reduce(function (s, v) { return s + v.valor; }, 0);
    var totalAnterior = mesAnterior ? meses[mesAnterior] : null;
    var totalMesAtual = mesAtual ? meses[mesAtual] : null;
    var variacao = (totalAnterior && totalAnterior > 0 && totalMesAtual !== null)
      ? Math.round(((totalMesAtual - totalAnterior) / totalAnterior) * 100) : null;

    var porItem = {};
    doPeriodo.forEach(function (v) {
      if (!porItem[v.item]) porItem[v.item] = { item: v.item, quantidade: 0, valor: 0, vendas: 0 };
      porItem[v.item].quantidade += v.quantidade;
      porItem[v.item].valor += v.valor;
      porItem[v.item].vendas += 1;
    });
    var produtos = Object.keys(porItem).map(function (k) {
      var p = porItem[k];
      p.valorMedio = p.vendas ? p.valor / p.vendas : 0;
      return p;
    }).sort(function (a, b) { return b.valor - a.valor; });
    var maisVendidos = produtos.slice(0, 5);

    var estoquePorItem = {}, vendidoPorItem = {};
    vendas.forEach(function (v) {
      if (v.estoque !== null && v.estoque !== undefined) estoquePorItem[v.item] = v.estoque;
      vendidoPorItem[v.item] = (vendidoPorItem[v.item] || 0) + v.quantidade;
    });
    var acabando = Object.keys(estoquePorItem)
      .map(function (k) {
        var estoque = estoquePorItem[k];
        var vendido = vendidoPorItem[k] || 0;
        // Sugestão simples e explicada: repor o que vendeu, com um mínimo.
        var sugestao = Math.max(5, Math.ceil(vendido) - estoque);
        return { item: k, estoque: estoque, vendido: vendido, sugestaoCompra: sugestao };
      })
      .filter(function (e) { return e.estoque <= 5; })
      .sort(function (a, b) { return a.estoque - b.estoque; });

    return {
      periodo: periodo || 'mes',
      mesAtual: mesAtual,
      mesAnterior: mesAnterior,
      total: total,
      totalMesAtual: totalMesAtual,
      totalAnterior: totalAnterior,
      variacaoPercentual: variacao,
      quantidadeVendas: doPeriodo.length,
      ticketMedio: doPeriodo.length ? total / doPeriodo.length : 0,
      produtos: produtos,
      maisVendidos: maisVendidos,
      acabando: acabando
    };
  }

  function textoComparacao(resumo, idioma) {
    var en = emIngles(idioma);
    var dinheiro = function (v) { return formatarDinheiro(v, idioma); };
    if (resumo.variacaoPercentual === null) {
      return en
        ? 'There is no earlier month in the sheet to compare with. With two months of sales, the comparison shows up here.'
        : 'Sem mês anterior na planilha para comparar. Com dois meses de vendas, a comparação aparece aqui.';
    }
    var diferenca = resumo.totalMesAtual - resumo.totalAnterior;
    if (resumo.variacaoPercentual === 0) {
      return en
        ? 'In ' + nomeDoMes(resumo.mesAtual, idioma) + ', sales were the same as in ' +
          nomeDoMes(resumo.mesAnterior, idioma) + ': ' + dinheiro(resumo.totalMesAtual) + '.'
        : 'Em ' + nomeDoMes(resumo.mesAtual) + ', as vendas ficaram iguais às de ' +
          nomeDoMes(resumo.mesAnterior) + ': ' + dinheiro(resumo.totalMesAtual) + '.';
    }
    if (en) {
      var direcaoEn = resumo.variacaoPercentual > 0 ? 'went up' : 'went down';
      return 'In ' + nomeDoMes(resumo.mesAtual, idioma) + ', sales ' + direcaoEn + ' ' +
        Math.abs(resumo.variacaoPercentual) + '% compared with ' + nomeDoMes(resumo.mesAnterior, idioma) +
        ': ' + dinheiro(resumo.totalMesAtual) + ' against ' + dinheiro(resumo.totalAnterior) +
        ' — a difference of ' + dinheiro(Math.abs(diferenca)) + ' ' +
        (diferenca >= 0 ? 'more' : 'less') + '.';
    }
    var direcao = resumo.variacaoPercentual > 0 ? 'subiram' : 'caíram';
    return 'Em ' + nomeDoMes(resumo.mesAtual) + ', as vendas ' + direcao + ' ' +
      Math.abs(resumo.variacaoPercentual) + '% em relação a ' + nomeDoMes(resumo.mesAnterior) +
      ': foram ' + dinheiro(resumo.totalMesAtual) + ' contra ' +
      dinheiro(resumo.totalAnterior) + ' — diferença de ' +
      dinheiro(Math.abs(diferenca)) + ' ' + (diferenca >= 0 ? 'a mais' : 'a menos') + '.';
  }

  // Série para o gráfico: vendas somadas por dia ou por semana.
  function serieDeVendas(vendas, periodo, agrupamento, idioma) {
    var doPeriodo = filtrarPeriodo(vendas, periodo || 'mes');
    var grupos = {};
    doPeriodo.forEach(function (v) {
      var d = normalizarData(v.data);
      if (!d) return;
      var chave = d;
      if (agrupamento === 'semana') {
        var p = d.split('-').map(Number);
        var data = new Date(p[0], p[1] - 1, p[2]);
        var recuo = (data.getDay() + 6) % 7; // segunda-feira da semana
        chave = somarDias(d, -recuo);
      }
      grupos[chave] = (grupos[chave] || 0) + v.valor;
    });
    return Object.keys(grupos).sort().map(function (k) {
      return { rotulo: formatarData(k, idioma).slice(0, 5), data: k, valor: grupos[k] };
    });
  }

  function ordenarProdutos(produtos, campo, crescente, idioma) {
    var lista = (produtos || []).slice();
    lista.sort(function (a, b) {
      var va = a[campo], vb = b[campo];
      var cmp = typeof va === 'string'
        ? String(va).localeCompare(String(vb), emIngles(idioma) ? 'en-US' : 'pt-BR')
        : (Number(va) || 0) - (Number(vb) || 0);
      return crescente ? cmp : -cmp;
    });
    return lista;
  }

  function textoResumo(resumo, idioma) {
    var en = emIngles(idioma);
    var dinheiro = function (v) { return formatarDinheiro(v, idioma); };
    var linhas = en ? [
      'Month summary' + (resumo.mesAtual ? ' (' + nomeDoMes(resumo.mesAtual, idioma) + ')' : ''),
      'Sales: ' + dinheiro(resumo.total) + ' across ' + resumo.quantidadeVendas + ' sales',
      'Average sale: ' + dinheiro(resumo.ticketMedio),
      textoComparacao(resumo, idioma),
      '', 'Best-selling items:'
    ] : [
      'Resumo do mês' + (resumo.mesAtual ? ' (' + nomeDoMes(resumo.mesAtual) + ')' : ''),
      'Vendas: ' + dinheiro(resumo.total) + ' em ' + resumo.quantidadeVendas + ' vendas',
      'Valor médio por venda: ' + dinheiro(resumo.ticketMedio),
      textoComparacao(resumo),
      '', 'Itens que mais venderam:'
    ];
    resumo.maisVendidos.forEach(function (i) {
      linhas.push('- ' + i.item + ': ' + i.quantidade + (en ? ' sold (' : ' un. (') + dinheiro(i.valor) + ')');
    });
    if (resumo.acabando.length) {
      linhas.push('', en
        ? 'Running low (5 or fewer left), with a suggested order:'
        : 'Estoque acabando (5 ou menos), com sugestão de compra:');
      resumo.acabando.forEach(function (e) {
        linhas.push(en
          ? '- ' + e.item + ': ' + e.estoque + ' left. Suggested order: ' + e.sugestaoCompra +
            ' (sold ' + e.vendido + ' in the sheet period).'
          : '- ' + e.item + ': restam ' + e.estoque +
            '. Sugestão: encomendar ' + e.sugestaoCompra + ' (vendeu ' + e.vendido + ' no período da planilha).');
      });
    }
    return linhas.join('\n');
  }

  // Planilha de exemplo gerada com datas do mês atual e do anterior.
  function planilhaDeExemplo(hoje, idioma) {
    var en = emIngles(idioma);
    var base = hoje ? new Date(hoje) : new Date();
    function dataDoMes(deslocamento, dia) {
      var d = new Date(base.getFullYear(), base.getMonth() + deslocamento, dia);
      return isoDe(d);
    }
    var linhas = [en ? 'date,item,quantity,amount,stock' : 'data;item;quantidade;valor;estoque'];
    var separador = en ? ',' : ';';
    var item = function (pt, ingles) { return en ? ingles : pt; };
    var atual = [
      [2, item('Revisão completa', 'Full service'), 1, 180, ''],
      [2, item('Troca de óleo', 'Oil change'), 1, 120, ''],
      [3, item('Troca de óleo', 'Oil change'), 1, 120, ''],
      [4, item('Alinhamento e balanceamento', 'Wheel alignment and balancing'), 1, 150, ''],
      [5, item('Filtro de óleo', 'Oil filter'), 2, 70, 4],
      [5, item('Pastilha de freio', 'Brake pads'), 1, 190, 3],
      [6, item('Revisão completa', 'Full service'), 1, 180, ''],
      [7, item('Troca de óleo', 'Oil change'), 1, 120, ''],
      [8, item('Amortecedor', 'Shock absorber'), 2, 420, 2],
      [8, item('Filtro de ar', 'Air filter'), 1, 55, 9],
      [9, item('Alinhamento e balanceamento', 'Wheel alignment and balancing'), 1, 150, ''],
      [10, item('Pastilha de freio', 'Brake pads'), 1, 190, 3],
      [11, item('Revisão completa', 'Full service'), 1, 180, ''],
      [11, item('Bateria', 'Battery'), 1, 340, 5],
      [12, item('Troca de óleo', 'Oil change'), 1, 120, '']
    ];
    atual.forEach(function (v) {
      linhas.push([dataDoMes(0, v[0]), v[1], v[2], v[3], v[4]].join(separador));
    });
    var anterior = [
      [3, item('Revisão completa', 'Full service'), 1, 180, ''],
      [5, item('Troca de óleo', 'Oil change'), 1, 120, ''],
      [8, item('Alinhamento e balanceamento', 'Wheel alignment and balancing'), 1, 150, ''],
      [10, item('Filtro de óleo', 'Oil filter'), 1, 35, 6],
      [14, item('Pastilha de freio', 'Brake pads'), 1, 190, 5],
      [18, item('Troca de óleo', 'Oil change'), 1, 120, ''],
      [22, item('Revisão completa', 'Full service'), 1, 180, '']
    ];
    anterior.forEach(function (v) {
      linhas.push([dataDoMes(-1, v[0]), v[1], v[2], v[3], v[4]].join(separador));
    });
    return linhas.join('\n');
  }

  // ---------- Atendimento que não inventa ----------

  var BASE_PADRAO = [
    {
      assunto: 'Horário de funcionamento', categoria: 'A oficina',
      palavras: 'horario, abre, fecha, funcionamento, sabado, domingo, que horas',
      resposta: 'Abrimos de segunda a sexta, das 8h às 18h, e no sábado das 8h às 12h. Domingo fechamos.'
    },
    {
      assunto: 'Endereço', categoria: 'A oficina',
      palavras: 'endereco, onde fica, localizacao, rua, como chego',
      resposta: 'Estamos na Rua das Flores, 123, no centro (endereço de demonstração). Tem estacionamento na porta.'
    },
    {
      assunto: 'Preços', categoria: 'Preços e pagamento',
      palavras: 'preco, custa, valor, quanto, revisao, oleo, alinhamento',
      resposta: 'Preços de demonstração: revisão completa R$ 180, troca de óleo R$ 120, alinhamento e balanceamento R$ 150. A avaliação é sem compromisso.'
    },
    {
      assunto: 'Formas de pagamento', categoria: 'Preços e pagamento',
      palavras: 'pagamento, cartao, pix, parcela, dinheiro',
      resposta: 'Aceitamos Pix, cartão de crédito e débito. No cartão, parcelamos em até 3 vezes sem juros.'
    },
    {
      assunto: 'Agendamento', categoria: 'Agenda',
      palavras: 'agendar, marcar, horario livre, vaga, reserva',
      resposta: 'Para agendar, use a aba Agenda aqui nesta página: escolha o serviço, o dia e um horário livre. Você recebe a confirmação na hora.'
    },
    {
      assunto: 'Prazo do serviço', categoria: 'Agenda',
      palavras: 'prazo, demora, quanto tempo, fica pronto',
      resposta: 'Troca de óleo leva cerca de 40 minutos e a revisão completa, 1 hora. Se aparecer algo a mais, ligamos antes de fazer.'
    }
  ];

  var PERGUNTAS_RAPIDAS = [
    'Quanto custa a revisão?',
    'Que horas vocês abrem no sábado?',
    'Onde fica a oficina?',
    'Aceita Pix?',
    'Como faço para agendar?',
    'Vocês fazem funilaria?'
  ];

  var BASE_PADRAO_EN = [
    {
      assunto: 'Opening hours', categoria: 'The shop',
      palavras: 'hours, open, close, opening, saturday, sunday, what time',
      resposta: 'We are open Monday to Friday, 8 a.m. to 6 p.m., and Saturday, 8 a.m. to noon. We are closed on Sunday.'
    },
    {
      assunto: 'Address', categoria: 'The shop',
      palavras: 'address, where, located, street, directions, find you',
      resposta: 'We are at 123 Flower Street, downtown (demo address). Parking is right out front.'
    },
    {
      assunto: 'Prices', categoria: 'Prices and payment',
      palavras: 'price, prices, cost, how much, full service, oil, alignment',
      resposta: 'Demo prices: full service $180, oil change $120, wheel alignment and balancing $150. A check is free, with no obligation.'
    },
    {
      assunto: 'Ways to pay', categoria: 'Prices and payment',
      palavras: 'payment, pay, card, cards, cash, installments, split',
      resposta: 'We take cards and cash. Card payments can be split into up to 3 monthly payments with no interest.'
    },
    {
      assunto: 'Booking', categoria: 'Booking',
      palavras: 'book, booking, appointment, available, slot, reserve, schedule',
      resposta: 'To book, use the Booking section on this page: choose a service, a day, and an open time. You get your confirmation right away.'
    },
    {
      assunto: 'How long it takes', categoria: 'Booking',
      palavras: 'how long, ready, wait, duration, take',
      resposta: 'An oil change takes about 40 minutes and a full service about 1 hour. If we find anything extra, we call you before doing it.'
    }
  ];

  var PERGUNTAS_RAPIDAS_EN = [
    'How much is a full service?',
    'What time do you open on Saturday?',
    'Where is the shop?',
    'Do you take cards?',
    'How do I book an appointment?',
    'Do you do bodywork and paint?'
  ];

  function basePadrao(idioma) { return emIngles(idioma) ? BASE_PADRAO_EN : BASE_PADRAO; }
  function perguntasRapidas(idioma) {
    return emIngles(idioma) ? PERGUNTAS_RAPIDAS_EN : PERGUNTAS_RAPIDAS;
  }

  // Só responde se a pergunta combinar com algo da base aprovada.
  // Se não combinar, devolve chamado para o dono, com resumo. Nunca inventa.
  // Same rule in English: no match in the approved list, no made-up answer.
  function responder(pergunta, base, historico, idioma) {
    var en = emIngles(idioma);
    var texto = normalizar(pergunta);
    var palavrasDaPergunta = texto.split(' ');
    var melhor = null, melhorNota = 0;
    (base || []).forEach(function (entrada) {
      var nota = 0;
      String(entrada.palavras || '').split(',').forEach(function (palavra) {
        var p = normalizar(palavra);
        if (!p) return;
        if (p.indexOf(' ') === -1 && palavrasDaPergunta.indexOf(p) !== -1) nota += 2;
        else if (texto.indexOf(p) !== -1) nota += p.length >= 5 ? 2 : 1;
      });
      if (nota > melhorNota) { melhorNota = nota; melhor = entrada; }
    });
    if (melhor && melhorNota >= 2 && String(melhor.resposta || '').trim()) {
      return { respondido: true, assunto: melhor.assunto, categoria: melhor.categoria || '', texto: melhor.resposta };
    }
    var ultimas = (historico || []).slice(-4).map(function (m) {
      if (en) return (m.quem === 'cliente' ? 'Customer: ' : 'Support: ') + m.texto;
      return (m.quem === 'cliente' ? 'Cliente: ' : 'Atendimento: ') + m.texto;
    });
    if (en) {
      return {
        respondido: false,
        texto: 'I cannot answer that without making something up — and we do not make things up here. ' +
          'I have called the owner with a summary of our chat. They will reply soon.',
        resumoParaODono: 'Question with no answer in the approved list: "' +
          String(pergunta || '').trim() + '"' +
          (ultimas.length ? '\nLast messages:\n' + ultimas.join('\n') : '')
      };
    }
    return {
      respondido: false,
      texto: 'Essa eu não sei responder sem inventar — e aqui a gente não inventa. ' +
        'Já chamei o dono com o resumo da conversa. Ele responde em breve.',
      resumoParaODono: 'Pergunta sem resposta na base aprovada: "' + String(pergunta || '').trim() + '"' +
        (ultimas.length ? '\nÚltimas mensagens:\n' + ultimas.join('\n') : '')
    };
  }

  function categoriasDaBase(base, idioma) {
    var semCategoria = emIngles(idioma) ? 'No category' : 'Sem categoria';
    var vistas = {};
    (base || []).forEach(function (e) { vistas[e.categoria || semCategoria] = true; });
    return Object.keys(vistas).sort();
  }

  // Fila do dono: conversas que a base não resolveu.
  function criarChamado(pergunta, resumo, quando) {
    return {
      id: 'ch-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36),
      pergunta: String(pergunta || '').trim(),
      resumo: String(resumo || ''),
      quando: quando || '',
      estado: 'esperando'
    };
  }

  function resolverChamado(chamados, id) {
    var lista = (chamados || []).map(function (c) {
      return c.id === id ? Object.assign({}, c, { estado: 'resolvido' }) : c;
    });
    return lista;
  }

  // Quantas perguntas a base resolveu, a partir dos acontecimentos guardados.
  function estatisticasAtendimento(acontecimentos) {
    var lista = acontecimentos || [];
    var respondidas = lista.filter(function (a) { return a.tipo === 'respondida'; }).length;
    var chamaram = lista.filter(function (a) { return a.tipo === 'chamou-dono'; }).length;
    var total = respondidas + chamaram;
    return {
      total: total,
      respondidas: respondidas,
      chamaramODono: chamaram,
      percentualResolvido: total ? Math.round((respondidas / total) * 100) : null
    };
  }

  function filtrarRegistro(registro, busca) {
    var alvo = normalizar(busca);
    if (!alvo) return (registro || []).slice();
    return (registro || []).filter(function (linha) {
      return normalizar(linha).indexOf(alvo) !== -1;
    });
  }

  return {
    SERVICOS: SERVICOS,
    SERVICOS_EN: SERVICOS_EN,
    servicos: servicos,
    HORARIOS: HORARIOS,
    BASE_PADRAO: BASE_PADRAO,
    BASE_PADRAO_EN: BASE_PADRAO_EN,
    basePadrao: basePadrao,
    PERGUNTAS_RAPIDAS: PERGUNTAS_RAPIDAS,
    PERGUNTAS_RAPIDAS_EN: PERGUNTAS_RAPIDAS_EN,
    perguntasRapidas: perguntasRapidas,
    normalizar: normalizar,
    formatarReais: formatarReais,
    formatarDolares: formatarDolares,
    formatarDinheiro: formatarDinheiro,
    formatarData: formatarData,
    nomeDoMes: nomeDoMes,
    horariosLivres: horariosLivres,
    linhaDoDia: linhaDoDia,
    criarAgendamento: criarAgendamento,
    remarcarAgendamento: remarcarAgendamento,
    cancelarAgendamento: cancelarAgendamento,
    alternarBloqueio: alternarBloqueio,
    filtrarAgendamentos: filtrarAgendamentos,
    historicoDoCliente: historicoDoCliente,
    indicadoresDoDia: indicadoresDoDia,
    lembreteDoAgendamento: lembreteDoAgendamento,
    agendamentosDeExemplo: agendamentosDeExemplo,
    bloqueiosDeExemplo: bloqueiosDeExemplo,
    lerPlanilha: lerPlanilha,
    filtrarPeriodo: filtrarPeriodo,
    resumirVendas: resumirVendas,
    textoComparacao: textoComparacao,
    serieDeVendas: serieDeVendas,
    ordenarProdutos: ordenarProdutos,
    textoResumo: textoResumo,
    planilhaDeExemplo: planilhaDeExemplo,
    responder: responder,
    categoriasDaBase: categoriasDaBase,
    criarChamado: criarChamado,
    resolverChamado: resolverChamado,
    estatisticasAtendimento: estatisticasAtendimento,
    filtrarRegistro: filtrarRegistro
  };
});
