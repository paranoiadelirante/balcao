# Balcão

Agenda, painel e atendimento para pequenos negócios — oficina, clínica ou loja.
O nome é o lugar onde o dono atende todo dia: simples de falar, fácil de lembrar.

**Demonstração:** a oficina, os preços e os dados desta página são de exemplo.
Nenhum cliente real, nenhuma métrica inventada.

**Dois idiomas:** a página abre em português e tem botão **Português / English**
no topo. Em inglês, tudo muda junto: apresentação, os 3 módulos, preços de
referência internacionais, perguntas frequentes, recados e os dados de exemplo
(oficina, clientes, planilha e respostas aprovadas traduzidos). O link direto
para a versão em inglês é o endereço da página com `?lang=en` no final — é esse
link que vai para o portfólio em inglês (Fiverr, Freelancer.com, Contra).

## O que cada parte faz

1. **Agenda sem bagunça** — o cliente escolhe serviço (com duração e preço à vista),
   dia e um horário livre, e confirma na hora. O dono vê o dia inteiro em uma linha
   (livre, ocupado, bloqueado, cancelado), com indicadores honestos: atendimentos,
   ocupação do dia, receita prevista e lembretes programados — falta evitada não é
   inventada, é explicada. Dá para buscar cliente, filtrar por serviço, bloquear
   horário (almoço, folga), remarcar por toque com confirmação ou arrastando no
   computador, cancelar e ver o histórico do cliente. A demonstração já abre com
   uma agenda de exemplo marcada como exemplo.
2. **Seu mês em uma página** — lê a planilha que o dono já tem (colunas: data, item,
   quantidade, valor, estoque), com filtro por período (mês, mês anterior, últimos
   30 dias, tudo), comparação mês atual x anterior explicada em frase simples com a
   diferença em reais, gráfico de barras de vendas por dia ou por semana, tabela de
   itens que ordena ao tocar na coluna e estoque acabando com sugestão de quanto
   encomendar. Planilha bagunçada não quebra a página: linhas com problema são
   ignoradas com aviso humano. Dá para baixar o resumo em texto. O arquivo é lido
   no aparelho do dono; nada é enviado para fora.
3. **Atendimento que sabe a hora de chamar você** — responde só a partir das respostas
   que o dono aprovou, organizadas por categoria, editáveis e com formulário para
   adicionar resposta nova. Tem perguntas rápidas para testar. Pergunta fora da lista
   não recebe resposta inventada: entra na **fila do dono** com resumo automático da
   conversa, para ele responder e marcar como resolvido. Indicadores contam quantas
   perguntas a base resolveu nesta demonstração, e o registro de tudo tem busca.

Diferencial, visível na página: **não inventa resposta, demonstração antes, preço fechado.**

## Preços fechados (entrada, primeiros clientes)

| Pacote | Preço | Prazo |
| --- | --- | --- |
| Agenda sem bagunça | R$ 590 | 5 dias úteis |
| Seu mês em uma página | R$ 490 | 4 dias úteis |
| Atendimento que chama você | R$ 790 | 7 dias úteis |

Custos de terceiros, se um dia forem necessários (por exemplo, o canal oficial de
mensagens), ficam na conta do dono e são combinados antes, por escrito.

## Balcão in English

Booking, a sales page, and support for small businesses — a repair shop, clinic,
or store. The page opens in Portuguese; tap **English** at the top (or open the
page address with `?lang=en`) and everything switches together: the pitch, the
three parts, prices, common questions, messages, and the example data (shop,
customers, sheet, and approved answers, all translated).

1. **Booking without the mess** — customers pick a service (with time and price
   up front), a day, and an open time, and confirm right away. The owner sees
   the whole day, honest numbers, customer search and history, blocked times,
   and moving or cancelling with one tap.
2. **Your month on one page** — reads the sheet the owner already has (columns:
   date, item, quantity, amount, stock), compares with last month in plain
   words, charts sales by day or week, and warns what is running low with a
   suggested order. The file is read on the owner's device; nothing is sent out.
3. **Support that knows when to call you** — answers only from the owner's
   approved list. A question outside the list never gets a made-up answer: it
   joins the owner line with a summary of the chat.

The promise, visible on the page: **never makes up an answer, demo first,
fixed price.**

### Fixed prices (starting prices, first clients)

| Package | Price | Ready in |
| --- | --- | --- |
| Your month on one page | from US$75 | 4 business days |
| Booking without the mess | from US$90 | 5 business days |
| Support that calls you | from US$110 | 7 business days |

The fixed price is confirmed in writing before any work starts. Third-party
costs, if they are ever needed (for example, an official messaging channel),
stay in the owner account and are agreed in advance, in writing.

Run it the same way: `npm start`, then open the page and tap **English**
(or add `?lang=en`). No dependencies to install, nothing to pay.

## Como rodar

Requer Node 18 ou mais novo. Sem nenhuma dependência para instalar.

```bash
npm start        # abre em http://localhost:3000
npm test         # roda os testes
```

Para publicar depois (quando o Jessey aprovar): a pasta `public/` é a página pronta
e `api/health.js` é a verificação de que está no ar — formato aceito pela Vercel
no plano gratuito, sem cartão.

## Padrões adotados (e por quê)

Aprendemos com os sistemas mais conhecidos de cada área, sem copiar marca nem visual:

- **Agenda** (padrão tipo Calendly/Google Agenda): horários livres claros em botões,
  duração e preço do serviço antes de confirmar, confirmação imediata, lembrete
  registrado, visão do dia do dono com ocupação, bloqueio de horário, busca de
  cliente, histórico e remarcar por toque ou arrastando. Porque o cliente não pode
  ficar na dúvida se marcou ou não, e o dono precisa enxergar o dia de relance.
- **Painel** (padrão tipo Looker Studio/Metabase): resumo primeiro, detalhe depois;
  filtro por período; comparação com o mês anterior em frase simples; gráfico de
  barras por dia/semana desenhado na própria página (sem biblioteca); tabela
  ordenável; alerta de estoque com sugestão de compra; avisos humanos para planilha
  bagunçada; botão de baixar o resumo. Porque o dono decide em segundos, não em relatório.
- **Atendimento** (padrão tipo Intercom/Zendesk): base aprovada por categorias,
  perguntas rápidas, fila do dono com resumo automático, indicador do que a base
  resolveu e registro com busca. Porque confiança vale mais que resposta rápida inventada.

Boas práticas em tudo: funciona bem no celular primeiro; teclado e foco visível;
recados lidos por leitor de tela; estados vazios e de erro em linguagem humana;
validação do que a pessoa digita; nenhum dado pessoal real nesta demonstração
(tudo fica guardado só no aparelho de quem testa).

## Testes

`npm test` — 37 testes cobrindo: agenda (ocupado/cancelado/bloqueado, linha do dia,
indicadores, busca, filtro, histórico, remarcar), painel (leitura de planilha com
vírgula, ponto e vírgula, valor em reais e linhas bagunçadas com avisos; filtro por
período; comparação explicada; série do gráfico somando o período; tabela ordenável;
sugestão de compra), atendimento (categorias, fila do dono, estatísticas, perguntas
rápidas e a regra de **não inventar resposta**), guarda contra jargão na tela
principal (português e inglês) e acessibilidade básica. A versão em inglês tem
testes próprios: serviços, dinheiro e datas no formato de lá, agenda e lembrete
traduzidos, planilha com títulos em inglês e valores em dólar, comparação e
resumo em inglês, perguntas rápidas em inglês e a mesma regra de não inventar.

## Limitações honestas desta demonstração

- Os dados ficam guardados **só no aparelho de quem testa** (memória do navegador).
  Não há conta, senha nem sincronização entre aparelhos ainda.
- O lembrete é **simulado e registrado na tela**; enviar de verdade pelo canal de
  mensagens do dono é etapa da implantação, combinada e precificada à parte.
- O atendimento entende **palavras-chave da base aprovada**, não conversa livre.
  Isso é de propósito: é o que garante que ele nunca inventa.
- A planilha precisa das colunas combinadas (data, item, quantidade, valor, estoque).
  Linhas com problema são ignoradas com aviso, mas planilhas muito diferentes
  precisam de ajuste na implantação.
- A sugestão de compra é uma conta simples e explicada (repor o que vendeu, com um
  mínimo), não uma previsão. Quem decide a encomenda é o dono.
- Horários são fixos de demonstração (segunda a sábado, grade de 1 hora).
  Na implantação, a grade vira a do negócio do cliente.
- Cada idioma guarda a sua própria demonstração no aparelho: o que você testar
  em português não aparece na versão em inglês, e vice-versa. É de propósito —
  assim cada versão mostra a oficina de exemplo traduzida por inteiro. A escolha
  de idioma fica guardada no aparelho; o link com `?lang=en` abre direto em inglês.

## Estrutura

```
public/          página, visual e regras (logic.js roda no navegador e nos testes)
server.js        servidor local simples, sem dependências
api/health.js    verificação de que está no ar (publicação futura)
test/            testes automatizados
screenshots/     fotos do produto rodando, para portfólio (inclui balcao-english.png)
```

Feito por Jessey, no Brasil.
