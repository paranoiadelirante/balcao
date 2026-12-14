'use strict';
/* Balcão — comportamento da página de demonstração, em português e inglês.
   Tudo fica guardado neste aparelho (memória do navegador). Nada sai daqui.
   Portuguese is the default. Each language keeps its own demo data, so
   switching languages shows the translated example shop, prices and answers. */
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

  /* ---------------- Idioma / Language ---------------- */
  function idiomaInicial() {
    var daUrl = new URLSearchParams(window.location.search).get('lang');
    if (daUrl === 'en' || daUrl === 'pt') return daUrl;
    var guardado = ler('balcao.idioma', 'pt');
    return guardado === 'en' ? 'en' : 'pt';
  }
  var idioma = idiomaInicial();
  function dinheiro(valor) { return B.formatarDinheiro(valor, idioma); }
  function dataFmt(iso) { return B.formatarData(iso, idioma); }

  // Textos que a página monta na hora (listas, recados, números).
  var T = {
    pt: {
      titulo: 'Balcão — agenda, painel e atendimento para pequenos negócios',
      descricao: 'Agenda sem bagunça, seu mês em uma página e atendimento que não inventa resposta. Demonstração funcionando, preço fechado.',
      semCusto: 'sem custo', hoje: ' (hoje)', todosServicos: 'Todos os serviços',
      diasSemana: ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'],
      nenhumHorario: 'Nenhum horário livre neste dia. Tente outro dia.',
      atendimentosDia: 'atendimentos no dia', diaOcupado: 'do dia ocupado',
      receitaPrevista: 'receita prevista do dia', lembretesProgramados: 'lembretes programados',
      notaIndicadores: 'O lembrete ajuda o cliente a não faltar. Nesta demonstração, faltas evitadas não são medidas — só mostramos o que é fato: lembretes programados, ocupação e receita prevista.',
      remarcarTitulo: 'Remarcar {nome} ({servico}, hoje às {horario}). Escolha o novo horário:',
      semOutroHorario: 'Não há outro horário livre neste dia.',
      desistir: 'Desistir de remarcar',
      remarcacaoRegistrada: 'Remarcação registrada: {nome}, {servico}, {data}, de {antes} para {depois}. (demonstração)',
      remarcado: 'Remarcado com confirmação: {nome} agora é às {horario}. Lembrete atualizado.',
      historicoTitulo: 'Histórico de {nome} (demonstração)',
      historicoLinha: '{data} às {horario} — {servico} · {estado}',
      estadoConfirmado: 'confirmado', estadoCancelado: 'cancelado',
      primeiraVez: 'Primeira vez por aqui: nenhum atendimento anterior registrado.',
      exemplo: 'exemplo', confirmado: 'confirmado', remarcar: 'Remarcar', cancelar: 'Cancelar',
      bloqueadoDono: 'bloqueado pelo dono', desbloquear: 'Desbloquear', livre: 'livre',
      canceladoNota: '(cancelado: {nome})', bloquear: 'Bloquear',
      nadaBusca: 'Nada encontrado com essa busca neste dia. Limpe a busca para ver o dia inteiro.',
      nenhumLembrete: 'Nenhum lembrete ainda. Ao confirmar um horário, o lembrete aparece aqui.',
      canceladoRecado: 'Horário de {nome} cancelado. O horário voltou a ficar livre.',
      bloqueadoRecado: 'Horário das {horario} bloqueado. Ninguém marca nele.',
      liberadoRecado: 'Horário das {horario} liberado de novo.',
      confirmadoRecado: 'Confirmado! {servico} para {nome}, {data} às {horario}. Lembrete registrado ao lado.',
      lembreteSimulado: ' (lembrete simulado)',
      graficoVazio: 'Sem vendas com data neste período para desenhar o gráfico.',
      semanaDe: 'Semana de ', diaDe: 'Dia ', vendeu: ' vendeu ',
      graficoTitulo: 'Gráfico de barras: ',
      graficoNotaSemana: 'Cada barra é uma semana (começando na segunda-feira). Passe o dedo ou o mouse para ver o valor exato.',
      graficoNotaDia: 'Cada barra é um dia com venda. Passe o dedo ou o mouse para ver o valor exato.',
      colItem: 'Item', colQuantidade: 'Quantidade', colVendas: 'Vendas',
      colValorMedio: 'Valor médio', colTotal: 'Total',
      nenhumItem: 'Nenhum item neste período.',
      periodoMes: 'mês mais recente', periodoAnterior: 'mês anterior',
      periodo30: 'últimos 30 dias', periodoTudo: 'toda a planilha',
      vendasPeriodo: 'Vendas ({periodo})', vendasContadas: '{n} vendas contadas.',
      valorMedio: 'Valor médio por venda',
      valorMedioNota: 'É o total dividido pela quantidade de vendas.',
      itensDiferentes: 'Itens diferentes vendidos',
      itensDiferentesNota: 'Serviços e peças somados.',
      itensAcabando: 'Itens acabando', itensAcabandoNota: 'Com 5 ou menos em estoque.',
      un: 'un.', nadaPeriodo: 'Nenhuma venda neste período.',
      restam: 'restam {n}', quaseAcabando: '. Está quase acabando.',
      vendeuSugestao: 'Vendeu {vendido} na planilha. Sugestão: encomendar {sugestao} para não faltar.',
      nadaAcabando: 'Nada acabando: todos os itens têm mais de 5 em estoque.',
      exemploCarregado: 'Planilha de exemplo carregada (demonstração).',
      suaPlanilhaLida: 'Sua planilha foi lida aqui no aparelho.',
      vendasLidas: '{n} vendas lidas.',
      linhasIgnoradas: ' {n} linha(s) foram ignoradas (veja os avisos).',
      arquivoErro: 'Não consegui ler esse arquivo. Salve a planilha no formato de texto separado por vírgulas e tente de novo.',
      primeiroPlanilha: 'Primeiro carregue uma planilha para gerar o resumo.',
      arquivoResumo: 'resumo-do-mes.txt',
      perguntasDemo: 'perguntas nesta demonstração',
      resolvidasBase: 'resolvidas só com a base aprovada',
      esperandoDono: 'esperando o dono agora',
      notaNumeros: 'Números desta demonstração, contados das perguntas feitas aqui na página. O resto não é chute: vira chamado para o dono, com resumo.',
      filaVazia: 'Fila vazia. Quando uma pergunta sair da base aprovada, ela aparece aqui.',
      marcarRespondido: 'Marcar como respondido',
      donoRespondeu: 'Dono respondeu um chamado da fila.',
      todasCategorias: 'Todas as categorias', semCategoria: 'Sem categoria',
      palavrasChamam: 'Palavras que chamam esta resposta (separadas por vírgula)',
      respostaAprovada: 'Resposta aprovada',
      nenhumaCategoria: 'Nenhuma resposta nesta categoria ainda.',
      nadaRegistroBusca: 'Nada no registro com essa busca.',
      nenhumaConversa: 'Nenhuma conversa registrada ainda.',
      respondidoRegistro: 'Respondido com a base aprovada ({assunto}): "{pergunta}"',
      chamouDonoRegistro: 'Chamou o dono: {resumo}',
      entrouFila: 'Entrou na fila do dono com este resumo — {resumo}',
      hojeAs: 'hoje às {hora}',
      saudacao: 'Olá! Sou o atendimento da Oficina Exemplo (demonstração). Pergunte sobre horário, endereço, preços, pagamento ou agendamento.',
      baseSalva: 'Respostas aprovadas salvas. O atendimento passa a usar só esta versão.',
      baseAdicionada: 'Resposta adicionada à lista aprovada. Já pode testar na conversa.'
    },
    en: {
      titulo: 'Balcão — booking, sales page and support for small businesses',
      descricao: 'Booking without the mess, your month on one page, and support that never makes up an answer. Working demo, fixed price.',
      semCusto: 'free', hoje: ' (today)', todosServicos: 'All services',
      diasSemana: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      nenhumHorario: 'No open times on this day. Please try another day.',
      atendimentosDia: 'bookings today', diaOcupado: 'of the day booked',
      receitaPrevista: 'expected income today', lembretesProgramados: 'reminders set',
      notaIndicadores: 'Reminders help customers show up. In this demo, avoided no-shows are not measured — we only show facts: reminders set, how full the day is, and expected income.',
      remarcarTitulo: 'Move {nome} ({servico}, currently {horario}). Choose the new time:',
      semOutroHorario: 'There is no other open time on this day.',
      desistir: 'Keep the current time',
      remarcacaoRegistrada: 'Move recorded: {nome}, {servico}, {data}, from {antes} to {depois}. (demo)',
      remarcado: 'Moved and confirmed: {nome} is now at {horario}. Reminder updated.',
      historicoTitulo: 'History for {nome} (demo)',
      historicoLinha: '{data} at {horario} — {servico} · {estado}',
      estadoConfirmado: 'confirmed', estadoCancelado: 'cancelled',
      primeiraVez: 'First time here: no earlier visits on record.',
      exemplo: 'example', confirmado: 'confirmed', remarcar: 'Move', cancelar: 'Cancel',
      bloqueadoDono: 'blocked by the owner', desbloquear: 'Unblock', livre: 'open',
      canceladoNota: '(cancelled: {nome})', bloquear: 'Block',
      nadaBusca: 'Nothing found with that search on this day. Clear the search to see the whole day.',
      nenhumLembrete: 'No reminders yet. When a booking is confirmed, its reminder shows up here.',
      canceladoRecado: 'Booking for {nome} cancelled. That time is open again.',
      bloqueadoRecado: 'The {horario} time is blocked. Nobody can book it.',
      liberadoRecado: 'The {horario} time is open again.',
      confirmadoRecado: 'Confirmed! {servico} for {nome}, {data} at {horario}. Reminder saved beside this form.',
      lembreteSimulado: ' (simulated reminder)',
      graficoVazio: 'No dated sales in this period to draw the chart.',
      semanaDe: 'Week of ', diaDe: 'Day ', vendeu: ' sold ',
      graficoTitulo: 'Bar chart: ',
      graficoNotaSemana: 'Each bar is one week (starting Monday). Touch or hover to see the exact amount.',
      graficoNotaDia: 'Each bar is one day with sales. Touch or hover to see the exact amount.',
      colItem: 'Item', colQuantidade: 'Quantity', colVendas: 'Sales',
      colValorMedio: 'Average sale', colTotal: 'Total',
      nenhumItem: 'No items in this period.',
      periodoMes: 'most recent month', periodoAnterior: 'previous month',
      periodo30: 'last 30 days', periodoTudo: 'the whole sheet',
      vendasPeriodo: 'Sales ({periodo})', vendasContadas: '{n} sales counted.',
      valorMedio: 'Average sale',
      valorMedioNota: 'That is the total divided by the number of sales.',
      itensDiferentes: 'Different items sold',
      itensDiferentesNota: 'Services and parts together.',
      itensAcabando: 'Running low', itensAcabandoNota: 'With 5 or fewer left in stock.',
      un: 'sold', nadaPeriodo: 'No sales in this period.',
      restam: '{n} left', quaseAcabando: '. Almost out.',
      vendeuSugestao: 'Sold {vendido} in the sheet. Suggested order: {sugestao}, so it does not run out.',
      nadaAcabando: 'Nothing running low: every item has more than 5 in stock.',
      exemploCarregado: 'Example sheet loaded (demo).',
      suaPlanilhaLida: 'Your sheet was read here on your device.',
      vendasLidas: '{n} sales read.',
      linhasIgnoradas: ' {n} row(s) were skipped (see the notes).',
      arquivoErro: 'I could not read that file. Please save the sheet as comma-separated text and try again.',
      primeiroPlanilha: 'Load a sheet first to create the summary.',
      arquivoResumo: 'month-summary.txt',
      perguntasDemo: 'questions in this demo',
      resolvidasBase: 'answered from the approved list alone',
      esperandoDono: 'waiting for the owner now',
      notaNumeros: 'Numbers from this demo, counted from the questions asked on this page. The rest is never a guess: it becomes a note for the owner, with a summary.',
      filaVazia: 'The line is empty. When a question falls outside the approved list, it shows up here.',
      marcarRespondido: 'Mark as answered',
      donoRespondeu: 'The owner answered a question from the line.',
      todasCategorias: 'All categories', semCategoria: 'No category',
      palavrasChamam: 'Words that bring up this answer (separated by commas)',
      respostaAprovada: 'Approved answer',
      nenhumaCategoria: 'No answers in this category yet.',
      nadaRegistroBusca: 'Nothing in the record matches that search.',
      nenhumaConversa: 'No chats recorded yet.',
      respondidoRegistro: 'Answered from the approved list ({assunto}): "{pergunta}"',
      chamouDonoRegistro: 'Called the owner: {resumo}',
      entrouFila: 'Added to the owner line with this summary — {resumo}',
      hojeAs: 'today at {hora}',
      saudacao: 'Hi! I am the support helper for Example Auto Shop (demo). Ask about hours, address, prices, payment, or booking.',
      baseSalva: 'Approved answers saved. Support will use only this version.',
      baseAdicionada: 'Answer added to the approved list. You can test it in the chat now.'
    }
  };
  function t(chave, valores) {
    var texto = (T[idioma] && T[idioma][chave]) || T.pt[chave] || chave;
    if (valores) {
      Object.keys(valores).forEach(function (nome) {
        texto = texto.split('{' + nome + '}').join(String(valores[nome]));
      });
    }
    return texto;
  }

  // Textos fixos da página: português no HTML, inglês neste dicionário.
  var TEXTOS_EN = {
    'Como funciona': 'How it works',
    'Agenda': 'Booking',
    'Painel': 'Sales page',
    'Atendimento': 'Support',
    'Preços': 'Prices',
    'Perguntas': 'Questions',
    'Demonstração — dados de exemplo, nenhum cliente real': 'Demo — example data, no real customers',
    'Você não perdeu o cliente pro concorrente. Perdeu pra demora.': 'You did not lose the customer to a competitor. You lost them to a slow reply.',
    '21h47, o cliente pergunta o preço no WhatsApp. Você está jantando, trabalhando ou dormindo — e amanhã ele marca no outro. O Balcão responde na hora, só com o que você aprovou, marca o horário sozinho e mostra o seu mês em uma página. Oficina, clínica ou loja: quem responde primeiro, fica com o cliente.':
      '9:47 pm, a customer asks your price on WhatsApp. You are at dinner, at work, or asleep — and tomorrow they book with someone else. Balcão answers right away, only with what you approved, books the time on its own, and shows your month on one page. Repair shop, clinic, or store: whoever answers first keeps the customer.',
    'Não inventa resposta.': 'Never makes up an answer.',
    'Fora do que você aprovou, chama uma pessoa.': 'Outside what you approved, it calls a person.',
    'Demonstração antes.': 'Demo first.',
    'Você vê funcionando com os seus dados antes de fechar.': 'You see it working with your own data before you commit.',
    'Preço fechado.': 'Fixed price.',
    'Escopo, prazo e valor por escrito, sem surpresa.': 'Scope, deadline, and price in writing, with no surprises.',
    'Testar a demonstração': 'Try the demo',
    'Ver preços fechados': 'See fixed prices',
    'Nesta página, a oficina é de exemplo. Teste à vontade: nada aqui é de verdade, e nada sai do seu aparelho.':
      'The shop on this page is an example. Try everything: none of it is real, and nothing leaves your device.',
    'Onde o dinheiro vaza todo dia': 'Where the money leaks every day',
    'Não é falta de cliente. É cliente esperando resposta, horário e clareza — e desistindo no caminho:':
      'It is not a lack of customers. It is customers waiting for an answer, a time, and clarity — and giving up on the way:',
    '“Quanto custa?” sem resposta': '"How much?" with no answer',
    'Preço e horário perguntados o dia inteiro, inclusive à noite. Você para o serviço para responder — ou demora, e o cliente fecha com quem respondeu antes.':
      'Prices and times asked all day, nights included. You stop work to answer — or answer late, and the customer books with whoever replied first.',
    'Horário no caderno, falta na certa': 'Bookings in a notebook, no-shows for sure',
    'Marcação no papelzinho e na conversa: um esquece, outro marca por cima, quem falta nem avisa — e a cadeira vazia não volta.':
      'Bookings on scraps of paper and in chat threads: someone forgets, someone double-books, no-shows never warn you — and an empty chair never comes back.',
    'O mês fecha no escuro': 'The month ends in the dark',
    'A planilha existe, mas ninguém lê. Você descobre que o estoque acabou — ou que o mês foi fraco — quando já não dá para corrigir.':
      'The sheet exists, but nobody reads it. You find out stock ran out — or the month was weak — when it is too late to fix.',
    'Como funciona, em 3 passos': 'How it works, in 3 steps',
    'Você aprova o conteúdo': 'You approve the content',
    'Serviços, preços, horários e respostas: tudo sai do que você já usa hoje. Nada é inventado por nós.':
      'Services, prices, hours, and answers: everything comes from what you already use today. We invent nothing.',
    'Você vê funcionando': 'You see it working',
    'Montamos a demonstração com os seus dados e você testa no seu celular, sem compromisso.':
      'We build the demo with your data and you test it on your phone, with no obligation.',
    'Só então você decide': 'Only then do you decide',
    'Preço fechado por escrito, prazo combinado e o que fica de fora também escrito. Sem mensalidade escondida.':
      'Fixed price in writing, an agreed deadline, and what is left out also in writing. No hidden monthly fee.',
    '1. Agenda sem bagunça': '1. Booking without the mess',
    'O cliente escolhe serviço, dia e horário livre. Você vê o dia organizado, bloqueia o horário do almoço, remarca com um toque e o lembrete fica registrado para o cliente não faltar.':
      'The customer picks a service, a day, and an open time. You see the day organized, block your lunch hour, move bookings with one tap, and the reminder is saved so customers show up.',
    'Marcar um horário': 'Book a time',
    'Serviço': 'Service',
    'Dia': 'Day',
    'Horários livres': 'Open times',
    'Nome de quem vai ser atendido': 'Name of the person coming in',
    'Telefone para o lembrete (opcional)': 'Phone for the reminder (optional)',
    'Confirmar horário': 'Confirm booking',
    'Agenda do dono': 'Owner schedule',
    'Ver o dia': 'View day',
    'Todos os serviços': 'All services',
    'Buscar cliente': 'Find a customer',
    'Toque em': 'Tap',
    'Remarcar': 'Move',
    'e escolha o novo horário, ou arraste o atendimento para um horário livre. Horário livre pode ser bloqueado (almoço, compromisso, folga).':
      'and choose the new time, or drag the booking to an open time. Open times can be blocked (lunch, errands, a day off).',
    'Lembretes registrados': 'Saved reminders',
    '2. Seu mês em uma página': '2. Your month on one page',
    'Ele lê a planilha que você já tem e mostra, em linguagem simples, quanto vendeu, o que mais saiu, como está em relação ao mês anterior e o que está acabando — com sugestão de quanto encomendar.':
      'It reads the sheet you already have and shows, in plain words, how much you sold, what sold best, how it compares with last month, and what is running low — with a suggested order amount.',
    'Usar planilha de exemplo': 'Use the example sheet',
    'Enviar minha planilha': 'Upload my sheet',
    'Baixar resumo': 'Download summary',
    'A planilha precisa das colunas': 'The sheet needs these columns:',
    'data, item, quantidade, valor, estoque': 'date, item, quantity, amount, stock',
    '. O arquivo é lido aqui no seu aparelho; nada é enviado para fora.':
      '. The file is read here on your device; nothing is sent anywhere.',
    'Período': 'Period',
    'Mês mais recente': 'Most recent month',
    'Mês anterior': 'Previous month',
    'Últimos 30 dias da planilha': 'Last 30 days in the sheet',
    'Tudo o que está na planilha': 'Everything in the sheet',
    'Gráfico': 'Chart',
    'Vendas por dia': 'Sales by day',
    'Vendas por semana': 'Sales by week',
    'Vendas no período': 'Sales in the period',
    'Itens que mais venderam': 'Best-selling items',
    'Estoque acabando': 'Running low',
    'Todos os itens do período': 'Every item in the period',
    'Toque no título de uma coluna para ordenar a tabela.': 'Tap a column heading to sort the table.',
    '3. Atendimento que sabe a hora de chamar você': '3. Support that knows when to call you',
    'Ele responde só a partir do que você aprovou. Perguntou algo fora da lista? Ele não inventa: entra na sua fila com o resumo da conversa, para você responder quando puder.':
      'It answers only from what you approved. A question outside the list? It does not make anything up: it joins your line with a summary of the chat, for you to answer when you can.',
    'Conversa de exemplo': 'Example chat',
    'Perguntas rápidas para testar:': 'Quick questions to try:',
    'Sua pergunta': 'Your question',
    'Enviar': 'Send',
    'Esperando você (fila do dono)': 'Waiting for you (owner line)',
    'O que o dono aprovou': 'What the owner approved',
    'Edite as respostas e salve. O atendimento só pode usar o que estiver aqui.':
      'Edit the answers and save. Support may use only what is here.',
    'Mostrar categoria': 'Show category',
    'Todas as categorias': 'All categories',
    'Salvar respostas aprovadas': 'Save approved answers',
    'Adicionar uma resposta aprovada': 'Add an approved answer',
    'Assunto': 'Subject',
    'Categoria': 'Category',
    'Palavras que chamam esta resposta (separadas por vírgula)': 'Words that bring up this answer (separated by commas)',
    'Resposta aprovada': 'Approved answer',
    'Adicionar à lista aprovada': 'Add to the approved list',
    'Registro para o dono revisar': 'Record for the owner to review',
    'Buscar no registro': 'Search the record',
    'Preço fechado, por escrito': 'Fixed price, in writing',
    'Você vê a demonstração funcionando antes de fechar. Sem mensalidade escondida: o que ficar de fora, fica escrito.':
      'You see the demo working before you commit. No hidden monthly fee: whatever is left out stays in writing.',
    'Agenda sem bagunça': 'Booking without the mess',
    'R$ 590': 'from US$90',
    'Marcação de horário, agenda do dono, confirmação e lembrete. Pronto em 5 dias úteis.':
      'Online booking, owner schedule, confirmation, and reminders. Ready in 5 business days.',
    'Seu mês em uma página': 'Your month on one page',
    'R$ 490': 'from US$75',
    'Painel de vendas e estoque a partir da sua planilha, com resumo para baixar. Pronto em 4 dias úteis.':
      'Sales and stock page from your sheet, with a summary to download. Ready in 4 business days.',
    'Atendimento que chama você': 'Support that calls you',
    'R$ 790': 'from US$110',
    'Responde só o aprovado, chama o dono com resumo e guarda o registro. Pronto em 7 dias úteis.':
      'Answers only what you approved, calls the owner with a summary, and keeps the record. Ready in 7 business days.',
    'Preços de entrada para os primeiros clientes. Custos de terceiros, se um dia forem necessários (por exemplo, o canal oficial de mensagens), ficam na conta do dono e são combinados antes, por escrito.':
      'Starting prices for the first clients. The fixed price is confirmed in writing before any work starts. Third-party costs, if they are ever needed (for example, an official messaging channel), stay in the owner account and are agreed in advance, in writing.',
    'Voltar e testar a demonstração': 'Back to the demo',
    'Perguntas frequentes': 'Common questions',
    'Preciso trocar meu jeito de trabalhar?': 'Do I have to change how I work?',
    'Não. A agenda usa os seus serviços e horários, o painel lê a planilha que você já tem e o atendimento responde com as suas palavras aprovadas. A ideia é organizar o que já existe.':
      'No. Booking uses your services and hours, the sales page reads the sheet you already have, and support answers in your approved words. The idea is to organize what already exists.',
    'E se o atendimento responder errado?': 'What if support answers wrong?',
    'Ele só responde o que está na lista que você aprovou. Fora da lista, ele não inventa: chama você com o resumo da conversa. E tudo fica registrado para você revisar.':
      'It answers only what is on the list you approved. Outside the list, it makes nothing up: it calls you with a summary of the chat. And everything is recorded for you to review.',
    'Preciso pagar mensalidade?': 'Do I have to pay monthly?',
    'O preço é fechado, por escrito, sem mensalidade escondida. Se um dia algum custo de terceiro for necessário, ele fica na sua conta e é combinado antes — nunca aparece de surpresa.':
      'The price is fixed, in writing, with no hidden monthly fee. If a third-party cost is ever needed, it stays in your account and is agreed in advance — it never shows up as a surprise.',
    'Funciona no meu celular?': 'Does it work on my phone?',
    'Funciona. A página foi feita pensando primeiro no celular, que é onde o dono e o cliente estão.':
      'It does. The page was built phone-first, because that is where owners and customers are.',
    'Posso começar por um módulo só?': 'Can I start with just one part?',
    'Pode. Cada parte tem preço fechado próprio: agenda R$ 590, painel R$ 490 e atendimento R$ 790. Você começa pelo que mais dói hoje e amplia depois, se fizer sentido.':
      'Yes. Each part has its own fixed price, confirmed in writing: booking from US$90, sales page from US$75, and support from US$110. Start with what hurts most today and add more later, if it makes sense.',
    'Os dados desta página são de verdade?': 'Is the data on this page real?',
    'Não. É uma demonstração: oficina, clientes, preços e vendas são de exemplo, e tudo fica guardado só no seu aparelho. Na implantação, entram os seus dados de verdade.':
      'No. This is a demo: the shop, customers, prices, and sales are examples, and everything stays on your device. At setup, your real data goes in.',
    'Balcão — feito por Jessey, no Brasil. Página de demonstração: oficina, preços e dados são de exemplo.':
      'Balcão — made by Jessey, in Brazil. Demo page: the shop, prices, and data are examples.',
    // Atributos (exemplos dentro dos campos e nomes para leitor de tela)
    'Partes da página': 'Parts of this page',
    'Horários livres': 'Open times',
    'Ex.: Maria Silva': 'Example: Sarah Miller',
    'Ex.: (11) 99999-0000': 'Example: (555) 010-0000',
    'Nome ou telefone': 'Name or phone',
    'Pergunte: quanto custa a revisão?': 'Ask: how much is a full service?',
    'Ex.: Entrega': 'Example: Delivery',
    'Ex.: A oficina': 'Example: The shop',
    'Ex.: entrega, entregar, leva': 'Example: delivery, deliver, bring',
    'Escreva exatamente o que pode ser dito.': 'Write exactly what may be said.',
    'Ex.: preço, funilaria': 'Example: price, bodywork'
  };

  // Guarda os textos originais em português para poder voltar.
  var textosFixos = [];
  (function guardarTextosFixos() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (no) {
        var pai = no.parentNode;
        if (!pai || pai.tagName === 'SCRIPT' || pai.tagName === 'STYLE') return NodeFilter.FILTER_REJECT;
        return no.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var no;
    while ((no = walker.nextNode())) textosFixos.push({ no: no, original: no.nodeValue });
    Array.prototype.forEach.call(
      document.querySelectorAll('[placeholder], [aria-label]'),
      function (el) {
        ['placeholder', 'aria-label'].forEach(function (atributo) {
          if (el.hasAttribute(atributo)) {
            textosFixos.push({ el: el, atributo: atributo, original: el.getAttribute(atributo) });
          }
        });
      }
    );
  })();

  function aplicarTextosFixos() {
    document.documentElement.lang = idioma === 'en' ? 'en' : 'pt-BR';
    document.title = t('titulo');
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('descricao'));
    textosFixos.forEach(function (item) {
      var chave = item.original.trim().replace(/\s+/g, ' ');
      var traduzido = idioma === 'en' ? TEXTOS_EN[chave] : null;
      if (item.no) {
        if (!item.no.parentNode) return; // trecho já trocado pela página
        item.no.nodeValue = traduzido
          ? item.original.replace(item.original.trim(), traduzido)
          : item.original;
      } else {
        item.el.setAttribute(item.atributo, traduzido || item.original);
      }
    });
    $('idioma-pt').setAttribute('aria-pressed', String(idioma === 'pt'));
    $('idioma-en').setAttribute('aria-pressed', String(idioma === 'en'));
  }

  /* ---------------- Estado da demonstração (um por idioma) ---------------- */
  function chave(nome) { return 'balcao3.' + idioma + '.' + nome; }
  var agendamentos = [], bloqueios = [], lembretes = [];
  var base = [], historico = [], registro = [], chamados = [], acontecimentos = [];
  var horarioEscolhido = '';
  var remarcandoId = '';
  var vendasAtuais = null;
  var resumoAtual = null;
  var ordemTabela = { campo: 'valor', crescente: false };

  function carregarEstado() {
    agendamentos = ler(chave('agendamentos'), null);
    if (!agendamentos) {
      agendamentos = B.agendamentosDeExemplo(null, idioma);
      guardar(chave('agendamentos'), agendamentos);
    }
    bloqueios = ler(chave('bloqueios'), null);
    if (!bloqueios) {
      bloqueios = B.bloqueiosDeExemplo();
      guardar(chave('bloqueios'), bloqueios);
    }
    lembretes = ler(chave('lembretes'), []);
    base = ler(chave('base'), null) || JSON.parse(JSON.stringify(B.basePadrao(idioma)));
    historico = ler(chave('historico'), []);
    registro = ler(chave('registro'), []);
    chamados = ler(chave('chamados'), []);
    acontecimentos = ler(chave('acontecimentos'), []);
    horarioEscolhido = '';
    remarcandoId = '';
  }
  function salvarAgenda() {
    guardar(chave('agendamentos'), agendamentos);
    guardar(chave('bloqueios'), bloqueios);
    guardar(chave('lembretes'), lembretes);
  }
  function salvarAtendimento() {
    guardar(chave('base'), base);
    guardar(chave('historico'), historico.slice(-40));
    guardar(chave('registro'), registro.slice(0, 60));
    guardar(chave('chamados'), chamados.slice(0, 30));
    guardar(chave('acontecimentos'), acontecimentos.slice(-100));
  }

  /* ---------------- Agenda ---------------- */
  function proximosDias() {
    var dias = [], nomes = t('diasSemana');
    for (var i = 0; i < 10 && dias.length < 7; i++) {
      var d = new Date(); d.setDate(d.getDate() + i);
      if (d.getDay() === 0) continue; // domingo fechado / closed Sunday
      var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      dias.push({ iso: iso, rotulo: nomes[d.getDay()] + ', ' + dataFmt(iso) + (i === 0 ? t('hoje') : '') });
    }
    return dias;
  }

  function montarAgenda() {
    $('agenda-servico').innerHTML = B.servicos(idioma).map(function (s) {
      return '<option value="' + s.id + '">' + esc(s.nome) + ' — ' + esc(s.duracao) + ' — ' +
        (s.preco ? dinheiro(s.preco) : t('semCusto')) + '</option>';
    }).join('');
    $('dono-servico').innerHTML = '<option value="">' + esc(t('todosServicos')) + '</option>' +
      B.servicos(idioma).map(function (s) {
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
      : '<p class="nota">' + esc(t('nenhumHorario')) + '</p>';
    Array.prototype.forEach.call(document.querySelectorAll('.horario'), function (botao) {
      botao.addEventListener('click', function () {
        horarioEscolhido = botao.getAttribute('data-horario');
        mostrarHorarios();
      });
    });
  }

  function mostrarIndicadores(dia) {
    var n = B.indicadoresDoDia(agendamentos, dia, bloqueios);
    $('dono-indicadores').innerHTML =
      '<div class="indicador"><span class="indicador-numero">' + n.atendimentos + '</span><span>' + esc(t('atendimentosDia')) + '</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + n.ocupacaoPercentual + '%</span><span>' + esc(t('diaOcupado')) + '</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + dinheiro(n.receitaPrevista) + '</span><span>' + esc(t('receitaPrevista')) + '</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + n.lembretesProgramados + '</span><span>' + esc(t('lembretesProgramados')) + '</span></div>' +
      '<p class="nota indicadores-nota">' + esc(t('notaIndicadores')) + '</p>';
  }

  function mostrarRemarcar() {
    var caixa = $('remarcar-caixa');
    if (!remarcandoId) { caixa.hidden = true; caixa.innerHTML = ''; return; }
    var ag = agendamentos.filter(function (a) { return a.id === remarcandoId; })[0];
    if (!ag) { remarcandoId = ''; caixa.hidden = true; return; }
    var livres = B.horariosLivres(agendamentos, ag.data, bloqueios);
    caixa.hidden = false;
    caixa.innerHTML = '<p><strong>' + esc(t('remarcarTitulo', {
        nome: ag.nome, servico: ag.servicoNome, horario: ag.horario
      })) + '</strong></p>' +
      (livres.length
        ? '<div class="horarios">' + livres.map(function (h) {
            return '<button type="button" class="horario" data-novo-horario="' + h + '">' + h + '</button>';
          }).join('') + '</div>'
        : '<p class="nota">' + esc(t('semOutroHorario')) + '</p>') +
      '<button type="button" class="botao botao-claro botao-mini" id="remarcar-desistir">' + esc(t('desistir')) + '</button>';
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
    var r = B.remarcarAgendamento(agendamentos, id, novoHorario, bloqueios, idioma);
    if (r.erro) { recado('agenda-recado', r.erro, 'erro'); return; }
    lembretes.unshift(t('remarcacaoRegistrada', {
      nome: r.agendamento.nome, servico: r.agendamento.servicoNome,
      data: dataFmt(r.agendamento.data), antes: r.horarioAntigo, depois: r.agendamento.horario
    }));
    remarcandoId = '';
    salvarAgenda();
    recado('agenda-recado', t('remarcado', {
      nome: r.agendamento.nome, horario: r.agendamento.horario
    }), 'bom');
    mostrarHorarios(); mostrarAgendaDoDono();
  }

  function mostrarHistorico(nome, excetoId) {
    var historicoCliente = B.historicoDoCliente(agendamentos, nome, excetoId);
    $('cliente-historico').innerHTML = '<h4>' + esc(t('historicoTitulo', { nome: nome })) + '</h4>' +
      (historicoCliente.length
        ? '<ul class="lista lista-miuda">' + historicoCliente.map(function (a) {
            return '<li>' + esc(t('historicoLinha', {
              data: dataFmt(a.data), horario: a.horario, servico: a.servicoNome,
              estado: a.estado === 'cancelado' ? t('estadoCancelado') : t('estadoConfirmado')
            })) + '</li>';
          }).join('') + '</ul>'
        : '<p class="nota">' + esc(t('primeiraVez')) + '</p>');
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
          esc(ag.nome) + '</button>' + (ag.exemplo ? ' <span class="etiqueta">' + esc(t('exemplo')) + '</span>' : '') + '</span>' +
          '<span class="etiqueta confirmado">' + esc(t('confirmado')) + '</span>' +
          '<span><button type="button" class="botao botao-claro botao-mini" data-remarcar="' + ag.id + '">' + esc(t('remarcar')) + '</button> ' +
          '<button type="button" class="botao botao-claro botao-mini" data-cancelar="' + ag.id + '">' + esc(t('cancelar')) + '</button></span>' +
          '</div></li>';
      }
      if (slot.estado === 'bloqueado') {
        return '<li class="slot bloqueado" data-slot="' + slot.horario + '">' +
          '<div class="agendamento-linha"><span><strong>' + esc(slot.horario) + '</strong> — ' + esc(t('bloqueadoDono')) + '</span>' +
          '<button type="button" class="botao botao-claro botao-mini" data-desbloquear="' + slot.horario + '">' + esc(t('desbloquear')) + '</button>' +
          '</div></li>';
      }
      var canceladoNota = slot.cancelado
        ? ' <span class="nota">' + esc(t('canceladoNota', { nome: slot.cancelado.nome })) + '</span>' : '';
      return '<li class="slot livre" data-slot="' + slot.horario + '">' +
        '<div class="agendamento-linha"><span><strong>' + esc(slot.horario) + '</strong> — ' + esc(t('livre')) + canceladoNota + '</span>' +
        '<button type="button" class="botao botao-claro botao-mini" data-bloquear="' + slot.horario + '">' + esc(t('bloquear')) + '</button>' +
        '</div></li>';
    }).join('');

    $('dono-lista').innerHTML = itens ||
      '<li class="vazio">' + esc(t('nadaBusca')) + '</li>';

    ligarAcoesDaAgenda(dia);

    $('lembretes-lista').innerHTML = lembretes.length
      ? lembretes.slice(0, 5).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('')
      : '<li class="vazio">' + esc(t('nenhumLembrete')) + '</li>';
  }

  function ligarAcoesDaAgenda(dia) {
    function todos(seletor, fn) {
      Array.prototype.forEach.call(document.querySelectorAll(seletor), fn);
    }
    todos('[data-cancelar]', function (botao) {
      botao.addEventListener('click', function () {
        var r = B.cancelarAgendamento(agendamentos, botao.getAttribute('data-cancelar'), idioma);
        if (r.erro) { recado('agenda-recado', r.erro, 'erro'); return; }
        salvarAgenda();
        recado('agenda-recado', t('canceladoRecado', { nome: r.agendamento.nome }), 'bom');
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
        recado('agenda-recado', t('bloqueadoRecado', { horario: botao.getAttribute('data-bloquear') }), 'bom');
        mostrarHorarios(); mostrarAgendaDoDono();
      });
    });
    todos('[data-desbloquear]', function (botao) {
      botao.addEventListener('click', function () {
        var r = B.alternarBloqueio(bloqueios, dia, botao.getAttribute('data-desbloquear'));
        bloqueios = r.bloqueios;
        salvarAgenda();
        recado('agenda-recado', t('liberadoRecado', { horario: botao.getAttribute('data-desbloquear') }), 'bom');
        mostrarHorarios(); mostrarAgendaDoDono();
      });
    });
    // Arrastar e soltar (computador). No celular, o toque em Remarcar faz o mesmo.
    // Drag and drop on a computer; on a phone, tapping Move does the same.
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
    }, bloqueios, idioma);
    if (resultado.erro) { recado('agenda-recado', resultado.erro, 'erro'); return; }
    agendamentos.push(resultado.agendamento);
    lembretes.unshift(B.lembreteDoAgendamento(resultado.agendamento, idioma) + t('lembreteSimulado'));
    salvarAgenda();
    $('dono-dia').value = resultado.agendamento.data;
    $('agenda-dia').value = resultado.agendamento.data;
    recado('agenda-recado', t('confirmadoRecado', {
      servico: resultado.agendamento.servicoNome,
      nome: resultado.agendamento.nome,
      data: dataFmt(resultado.agendamento.data),
      horario: resultado.agendamento.horario
    }), 'bom');
    horarioEscolhido = '';
    mostrarHorarios(); mostrarAgendaDoDono();
  });

  /* ---------------- Painel / Sales page ---------------- */
  function graficoSvg(serie, agrupamento) {
    if (!serie.length) {
      return '<p class="nota">' + esc(t('graficoVazio')) + '</p>';
    }
    var largura = 720, altura = 240, margemBaixo = 34, margemTopo = 26;
    var maior = Math.max.apply(null, serie.map(function (s) { return s.valor; }).concat([1]));
    var passo = largura / serie.length;
    var larguraBarra = Math.min(64, passo * 0.62);
    var barras = serie.map(function (s, i) {
      var h = Math.max(3, (s.valor / maior) * (altura - margemBaixo - margemTopo));
      var x = i * passo + (passo - larguraBarra) / 2;
      var y = altura - margemBaixo - h;
      var rotuloValor;
      if (s.valor >= 1000) {
        rotuloValor = idioma === 'en'
          ? '$' + (s.valor / 1000).toFixed(1) + 'k'
          : 'R$ ' + (s.valor / 1000).toFixed(1).replace('.', ',') + ' mil';
      } else {
        rotuloValor = dinheiro(s.valor).replace(/\.00$/, '').replace(/,00$/, '');
      }
      return '<g><rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + larguraBarra.toFixed(1) +
        '" height="' + h.toFixed(1) + '" rx="3" class="barra-grafico"><title>' +
        (agrupamento === 'semana' ? t('semanaDe') : t('diaDe')) + dataFmt(s.data) + ': ' +
        dinheiro(s.valor) + '</title></rect>' +
        '<text x="' + (x + larguraBarra / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) +
        '" text-anchor="middle" class="grafico-valor">' + esc(rotuloValor) + '</text>' +
        '<text x="' + (x + larguraBarra / 2).toFixed(1) + '" y="' + (altura - 12) +
        '" text-anchor="middle" class="grafico-rotulo">' + esc(s.rotulo) + '</text></g>';
    }).join('');
    var descricao = t('graficoTitulo') + serie.map(function (s) {
      return dataFmt(s.data) + t('vendeu') + dinheiro(s.valor);
    }).join('; ') + '.';
    return '<svg viewBox="0 0 ' + largura + ' ' + altura + '" role="img" aria-label="' + esc(descricao) +
      '" class="grafico-svg">' +
      '<line x1="0" y1="' + (altura - margemBaixo) + '" x2="' + largura + '" y2="' + (altura - margemBaixo) +
      '" class="grafico-eixo"></line>' + barras + '</svg>' +
      '<p class="nota">' + esc(agrupamento === 'semana' ? t('graficoNotaSemana') : t('graficoNotaDia')) + '</p>';
  }

  function mostrarTabela(produtos) {
    var colunas = [
      { campo: 'item', titulo: t('colItem') },
      { campo: 'quantidade', titulo: t('colQuantidade') },
      { campo: 'vendas', titulo: t('colVendas') },
      { campo: 'valorMedio', titulo: t('colValorMedio') },
      { campo: 'valor', titulo: t('colTotal') }
    ];
    var ordenados = B.ordenarProdutos(produtos, ordemTabela.campo, ordemTabela.crescente, idioma);
    var cabeca = '<thead><tr>' + colunas.map(function (c) {
      var seta = ordemTabela.campo === c.campo ? (ordemTabela.crescente ? ' ↑' : ' ↓') : '';
      var aria = ordemTabela.campo === c.campo
        ? ' aria-sort="' + (ordemTabela.crescente ? 'ascending' : 'descending') + '"' : '';
      return '<th' + aria + '><button type="button" class="ordenar" data-ordenar="' + c.campo + '">' +
        esc(c.titulo) + seta + '</button></th>';
    }).join('') + '</tr></thead>';
    var corpo = '<tbody>' + (ordenados.length ? ordenados.map(function (p) {
      return '<tr><td>' + esc(p.item) + '</td><td>' + p.quantidade + '</td><td>' + p.vendas +
        '</td><td>' + dinheiro(p.valorMedio) + '</td><td><strong>' +
        dinheiro(p.valor) + '</strong></td></tr>';
    }).join('') : '<tr><td colspan="5">' + esc(t('nenhumItem')) + '</td></tr>') + '</tbody>';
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
      'mes': t('periodoMes'), 'mes-anterior': t('periodoAnterior'),
      '30-dias': t('periodo30'), 'tudo': t('periodoTudo')
    };
    $('painel-numeros').innerHTML =
      '<div class="numero"><p class="rotulo">' + esc(t('vendasPeriodo', { periodo: rotulosPeriodo[periodo] })) + '</p><p class="grande">' +
      dinheiro(r.total) + '</p><p class="nota">' + esc(t('vendasContadas', { n: r.quantidadeVendas })) + '</p></div>' +
      '<div class="numero"><p class="rotulo">' + esc(t('valorMedio')) + '</p><p class="grande">' +
      dinheiro(r.ticketMedio) + '</p><p class="nota">' + esc(t('valorMedioNota')) + '</p></div>' +
      '<div class="numero"><p class="rotulo">' + esc(t('itensDiferentes')) + '</p><p class="grande">' +
      r.produtos.length + '</p><p class="nota">' + esc(t('itensDiferentesNota')) + '</p></div>' +
      '<div class="numero"><p class="rotulo">' + esc(t('itensAcabando')) + '</p><p class="grande">' + r.acabando.length +
      '</p><p class="nota">' + esc(t('itensAcabandoNota')) + '</p></div>';

    $('painel-comparacao').textContent = B.textoComparacao(r, idioma);
    $('painel-grafico').innerHTML = graficoSvg(B.serieDeVendas(vendasAtuais, periodo, agrupamento, idioma), agrupamento);

    var maior = r.maisVendidos.length ? r.maisVendidos[0].valor : 1;
    $('painel-mais-vendidos').innerHTML = r.maisVendidos.length ? r.maisVendidos.map(function (i) {
      var largura = Math.max(3, Math.round((i.valor / maior) * 100));
      return '<div class="barra-linha"><span>' + esc(i.item) + ' (' + i.quantidade + ' ' + esc(t('un')) + ')</span><strong>' +
        dinheiro(i.valor) + '</strong><div class="barra-trilho"><div class="barra" style="width:' + largura + '%"></div></div></div>';
    }).join('') : '<p class="nota">' + esc(t('nadaPeriodo')) + '</p>';

    $('painel-acabando').innerHTML = r.acabando.length ? r.acabando.map(function (e) {
      return '<li><strong>' + esc(e.item) + '</strong> — ' + esc(t('restam', { n: e.estoque })) +
        (e.estoque <= 2 ? esc(t('quaseAcabando')) : '.') +
        '<br><span class="nota">' + esc(t('vendeuSugestao', {
          vendido: e.vendido, sugestao: e.sugestaoCompra
        })) + '</span></li>';
    }).join('') : '<li class="vazio">' + esc(t('nadaAcabando')) + '</li>';

    mostrarTabela(r.produtos);
  }

  function mostrarPainel(textoPlanilha, origemChave) {
    var leitura = B.lerPlanilha(textoPlanilha, idioma);
    if (leitura.erro) {
      recado('painel-recado', leitura.erro, 'erro');
      $('painel-avisos').innerHTML = '';
      return;
    }
    vendasAtuais = leitura.vendas;
    var ignoradas = leitura.linhasIgnoradas
      ? t('linhasIgnoradas', { n: leitura.linhasIgnoradas }) : '';
    recado('painel-recado',
      t(origemChave) + ' ' + t('vendasLidas', { n: leitura.vendas.length }) + ignoradas, 'bom');
    $('painel-avisos').innerHTML = (leitura.avisos || []).map(function (a) {
      return '<li>' + esc(a) + '</li>';
    }).join('');
    desenharPainel();
  }

  $('painel-exemplo').addEventListener('click', function () {
    mostrarPainel(B.planilhaDeExemplo(null, idioma), 'exemploCarregado');
  });
  $('painel-arquivo').addEventListener('change', function () {
    var arquivo = $('painel-arquivo').files[0];
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onload = function () { mostrarPainel(String(leitor.result), 'suaPlanilhaLida'); };
    leitor.onerror = function () { recado('painel-recado', t('arquivoErro'), 'erro'); };
    leitor.readAsText(arquivo);
  });
  $('painel-periodo').addEventListener('change', desenharPainel);
  $('painel-agrupamento').addEventListener('change', desenharPainel);
  $('painel-baixar').addEventListener('click', function () {
    if (!resumoAtual) { recado('painel-recado', t('primeiroPlanilha'), 'erro'); return; }
    var blob = new Blob([B.textoResumo(resumoAtual, idioma)], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = t('arquivoResumo');
    a.click();
    URL.revokeObjectURL(a.href);
  });

  /* ---------------- Atendimento / Support ---------------- */
  function mostrarNumerosAtendimento() {
    var n = B.estatisticasAtendimento(acontecimentos);
    var esperando = chamados.filter(function (c) { return c.estado === 'esperando'; }).length;
    $('atendimento-numeros').innerHTML =
      '<div class="indicador"><span class="indicador-numero">' + n.total + '</span><span>' + esc(t('perguntasDemo')) + '</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' +
      (n.percentualResolvido === null ? '—' : n.percentualResolvido + '%') +
      '</span><span>' + esc(t('resolvidasBase')) + '</span></div>' +
      '<div class="indicador"><span class="indicador-numero">' + esperando + '</span><span>' + esc(t('esperandoDono')) + '</span></div>' +
      '<p class="nota indicadores-nota">' + esc(t('notaNumeros')) + '</p>';
  }

  function mostrarFila() {
    var esperando = chamados.filter(function (c) { return c.estado === 'esperando'; });
    $('fila-lista').innerHTML = esperando.length ? esperando.map(function (c) {
      return '<li><strong>' + esc(c.pergunta) + '</strong>' +
        (c.quando ? ' <span class="nota">(' + esc(c.quando) + ')</span>' : '') +
        '<br><span class="nota">' + esc(c.resumo) + '</span>' +
        '<br><button type="button" class="botao botao-claro botao-mini" data-resolver="' + c.id +
        '">' + esc(t('marcarRespondido')) + '</button></li>';
    }).join('') : '<li class="vazio">' + esc(t('filaVazia')) + '</li>';
    Array.prototype.forEach.call(document.querySelectorAll('[data-resolver]'), function (botao) {
      botao.addEventListener('click', function () {
        chamados = B.resolverChamado(chamados, botao.getAttribute('data-resolver'));
        registro.unshift(t('donoRespondeu'));
        salvarAtendimento();
        mostrarFila(); mostrarRegistro(); mostrarNumerosAtendimento();
      });
    });
  }

  function mostrarBase() {
    var categorias = B.categoriasDaBase(base, idioma);
    var selecionada = $('base-categoria').value;
    $('base-categoria').innerHTML = '<option value="">' + esc(t('todasCategorias')) + '</option>' +
      categorias.map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === selecionada ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('');
    $('base-lista').innerHTML = base.map(function (entrada, i) {
      if (selecionada && (entrada.categoria || t('semCategoria')) !== selecionada) return '';
      return '<div class="base-entrada"><h4>' + esc(entrada.assunto) +
        ' <span class="etiqueta">' + esc(entrada.categoria || t('semCategoria')) + '</span></h4>' +
        '<label>' + esc(t('palavrasChamam')) +
        '<input type="text" data-base-palavras="' + i + '" value="' + esc(entrada.palavras) + '"></label>' +
        '<label>' + esc(t('respostaAprovada')) + '<textarea rows="3" data-base-resposta="' + i + '">' + esc(entrada.resposta) + '</textarea></label></div>';
    }).join('') || '<p class="nota">' + esc(t('nenhumaCategoria')) + '</p>';
  }

  function mostrarRegistro() {
    var linhas = B.filtrarRegistro(registro, $('registro-busca').value);
    $('registro-lista').innerHTML = linhas.length
      ? linhas.slice(0, 10).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('')
      : '<li class="vazio">' + esc(registro.length ? t('nadaRegistroBusca') : t('nenhumaConversa')) + '</li>';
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
    var resposta = B.responder(pergunta, base, historico, idioma);
    historico.push({ quem: 'cliente', texto: pergunta });
    historico.push({ quem: 'atendimento', texto: resposta.texto });
    bolha('atendimento', resposta.texto);
    if (resposta.respondido) {
      acontecimentos.push({ tipo: 'respondida' });
      registro.unshift(t('respondidoRegistro', { assunto: resposta.assunto, pergunta: pergunta }));
    } else {
      acontecimentos.push({ tipo: 'chamou-dono' });
      chamados.unshift(B.criarChamado(
        pergunta, resposta.resumoParaODono, t('hojeAs', { hora: horaAgora() })
      ));
      bolha('chamado', t('entrouFila', { resumo: resposta.resumoParaODono }));
      registro.unshift(t('chamouDonoRegistro', { resumo: resposta.resumoParaODono }));
    }
    salvarAtendimento();
    mostrarFila(); mostrarRegistro(); mostrarNumerosAtendimento();
  }

  function iniciarConversa() {
    $('conversa').innerHTML = '';
    if (!historico.length) {
      bolha('atendimento', t('saudacao'));
    } else {
      historico.slice(-10).forEach(function (m) { bolha(m.quem, m.texto); });
    }
    $('perguntas-rapidas').innerHTML = B.perguntasRapidas(idioma).map(function (p) {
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
    recado('base-recado', t('baseSalva'), 'bom');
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
    recado('base-recado', t('baseAdicionada'), 'bom');
  });
  $('registro-busca').addEventListener('input', mostrarRegistro);
  $('form-conversa').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var pergunta = $('conversa-texto').value.trim();
    if (!pergunta) return;
    $('conversa-texto').value = '';
    perguntar(pergunta);
  });

  /* ---------------- Trocar de idioma / Switch language ---------------- */
  function desenharTudo() {
    aplicarTextosFixos();
    montarAgenda();
    mostrarPainel(B.planilhaDeExemplo(null, idioma), 'exemploCarregado');
    $('base-categoria').value = '';
    mostrarBase();
    mostrarRegistro();
    mostrarFila();
    mostrarNumerosAtendimento();
    iniciarConversa();
  }
  function trocarIdioma(novo) {
    if (novo === idioma) return;
    idioma = novo;
    guardar('balcao.idioma', idioma);
    try {
      var url = new URL(window.location.href);
      if (idioma === 'en') url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      window.history.replaceState(null, '', url);
    } catch (e) {}
    carregarEstado();
    ['agenda-recado', 'base-recado'].forEach(function (id) { recado(id, ''); });
    $('cliente-historico').innerHTML = '';
    $('dono-busca').value = '';
    $('registro-busca').value = '';
    desenharTudo();
  }
  $('idioma-pt').addEventListener('click', function () { trocarIdioma('pt'); });
  $('idioma-en').addEventListener('click', function () { trocarIdioma('en'); });

  carregarEstado();
  desenharTudo();
})();
