## o-que-e-fastify
- O Fastify é um framework para criar servidores e APIs em Node.js.
- Você descreve o formato dos dados, e ele confere o que entra e monta o que sai.
- O código se organiza em plugins, peças que não atrapalham umas às outras.
- Validação, registro de eventos e testes já vêm no pacote.
- Esta trilha usa o Fastify 5 com TypeScript e módulos ES.

## primeiro-servidor-fastify
- O pacote se instala com npm install fastify.
- Fastify() cria a instância, o objeto que representa o seu servidor.
- app.get liga um endereço a uma função, e o que ela devolve vira a resposta.
- app.listen põe o servidor para escutar numa porta.
- Sem a opção host, ele só atende o próprio computador.

## fastify-ou-outro-framework
- O Express é pequeno e conhecido, e deixa quase todas as escolhas com você.
- O Fastify já traz validação, logs, plugins isolados e testes sem rede.
- O NestJS dá a arquitetura e pode usar o Fastify por baixo.
- O AdonisJS traz tudo pronto, do banco ao login.
- O Hono roda em muitos ambientes, inclusive nas bordas da rede.

## fastify-cli
- O fastify-cli é o programa oficial para criar e ligar projetos.
- O comando generate monta pastas para plugins, rotas e testes.
- Com ele, o arquivo principal exporta um plugin, e quem liga o servidor é o comando start.
- O print-routes mostra as rotas registradas, útil para achar uma rota perdida.
- Ele é opcional: um arquivo com listen também é um projeto Fastify.

## typescript-no-fastify
- Os tipos do Fastify já vêm no pacote, sem instalação extra.
- O Node roda arquivos .ts, mas não confere os tipos: isso é trabalho do tsc.
- O tipo da rota diz o que esperar de params, query e body.
- Tipo é promessa para o editor, e só o schema confere os dados de verdade.

## rotas-no-fastify
- Uma rota é a combinação de um método, um endereço e uma função.
- Os atalhos app.get, app.post e companhia fazem o mesmo que app.route.
- Entre o endereço e a função cabe um objeto de opções, como schema e hooks.
- Registrar a mesma rota duas vezes impede o servidor de ligar.
- A ordem em que você escreve as rotas não muda quem responde.

## parametros-de-rota-no-fastify
- Dois-pontos no endereço criam um parâmetro, lido em request.params.
- O que vem depois da interrogação chega em request.query.
- Tudo chega como texto, até um schema dizer que é número.
- O asterisco captura o resto do endereço, com barras e tudo.
- O valor já chega decodificado, então nunca o use direto como caminho de arquivo.

## prefixos-de-rota-no-fastify
- Um grupo de rotas é uma função que recebe a instância e registra as rotas nela.
- A opção prefix do register põe o começo do endereço em todas elas.
- O mesmo arquivo pode ser registrado duas vezes, com prefixos diferentes.
- Prefixos se somam quando um grupo registra outro.
- Com fastify-plugin em volta, o prefixo é ignorado.

## restricoes-de-rota-no-fastify
- A opção constraints acrescenta uma condição para a rota valer.
- Já vêm prontas a condição por versão e a condição por domínio.
- A versão é lida do cabeçalho Accept-Version, com faixas como 2.x.
- Quando a resposta depende de um cabeçalho, avise os caches com Vary.
- Na dúvida, versão no endereço é mais visível e mais fácil de testar.

## objeto-request-do-fastify
- O request reúne corpo, parâmetros, query, cabeçalhos e endereço.
- Os nomes de cabeçalho chegam sempre em minúsculas.
- Cada pedido tem um id e um logger próprios.
- Para saber qual rota combinou, use request.routeOptions.url, e não request.url.
- Tudo o que está nele veio de fora, então confira antes de confiar.

## objeto-reply-do-fastify
- O reply define o status, os cabeçalhos e o conteúdo da resposta.
- Sem você dizer nada, o status é 200.
- Objeto vira JSON, texto vai como texto puro, e buffer ou stream vai como arquivo binário.
- O redirect recebe primeiro o endereço e depois o status.
- Conteúdo grande vai em stream, sem passar inteiro pela memória.

## async-ou-reply-send
- Em função async, o jeito mais limpo é devolver o valor com return.
- Se usar reply.send numa função async, escreva return reply.send.
- Mandar duas respostas gera um aviso no diário, e só a primeira vale.
- Uma função comum que esquece o reply.send deixa o visitante esperando.

## json-schema-no-fastify
- JSON Schema é um padrão para descrever o formato de dados.
- Um schema diz o tipo, os campos e quais deles são obrigatórios.
- No Fastify, a rota aceita um schema para body, params, querystring, headers e response.
- O mesmo schema serve para conferir, montar a resposta e gerar a documentação.
- Schema é código seu, e nunca deve vir de um visitante.

## validacao-no-fastify
- A conferência acontece antes da sua função, e o que não passa recebe 400.
- Na query e nos parâmetros, o texto vira número ou booleano conforme o schema.
- Limites de tamanho protegem o servidor de pedidos exagerados.
- O schema confere o formato, e as regras do negócio continuam no seu código.

## serializacao-no-fastify
- Serializar é transformar um objeto do programa em texto para enviar.
- Com um schema de resposta, só os campos descritos saem.
- O schema é separado por status, e 2xx vale para todos os de sucesso.
- Um campo obrigatório que falta na resposta vira erro 500.
- Se um campo sumiu da resposta, olhe o schema primeiro.

## ajv-no-fastify
- O Ajv é a biblioteca que transforma o schema em função de conferência.
- No Fastify, ele vem ajustado para converter tipos e preencher valores padrão.
- Campos extras são removidos só quando additionalProperties é false.
- A conversão tem surpresas, como null virando texto vazio.
- Ligar allErrors mostra todos os erros, mas dá mais trabalho por pedido.

## schemas-compartilhados-no-fastify
- addSchema guarda um schema com um nome, dado pelo campo $id.
- Com $ref, qualquer rota cita esse nome.
- O nome vale no lugar em que foi registrado e nos plugins de dentro.
- Em TypeScript, uma constante exportada resolve a maior parte dos casos.

## mensagens-de-validacao-no-fastify
- O erro de validação traz a lista de problemas em error.validation.
- Cada problema tem o caminho do campo, a regra quebrada e os limites dela.
- O setErrorHandler é o lugar de transformar isso em resposta.
- Mande o nome do campo e um código, e deixe a frase para a tela.
- Com attachValidation, a rota recebe o erro e decide sozinha.

## typebox-no-fastify
- Um type provider ensina o TypeScript a ler o schema da rota.
- O TypeBox escreve JSON Schema com funções, e o resultado é um objeto comum.
- Static tira o tipo do schema, sem repetir os campos.
- O Fastify confere o TypeBox com o mesmo Ajv de sempre, sem peça extra.
- O provider vale na variável em que foi criado, e cada plugin precisa do seu.

## zod-no-fastify
- O Zod descreve dados com código e não usa JSON Schema.
- O pacote oficial @fastify/type-provider-zod faz a ligação com o Fastify.
- É preciso trocar os dois compiladores, o da entrada e o da saída.
- Transformações do Zod, como trim, chegam prontas à sua função.
- Na resposta, o Zod confere e recusa, enquanto o padrão do Fastify converte.

## plugins-do-fastify
- Um plugin é uma função que recebe a instância e um objeto de opções.
- O register agenda o plugin, e ele roda quando o servidor está para ligar.
- Rotas, banco, login e documentação entram todos do mesmo jeito.
- O plugin pode esperar algo demorado antes de o servidor abrir a porta.
- Escolha um estilo por plugin, async ou callback, e nunca os dois.

## encapsulamento-no-fastify
- Cada register cria um espaço novo, filho do espaço em que foi chamado.
- O filho enxerga o que é do pai, e o pai não enxerga o que é do filho.
- Vizinhos não se enxergam.
- Isso vale para decorators, hooks, schemas e tratadores de erro.
- Assim, proteger um grupo de rotas é pôr a proteção dentro dele.

## decorators-do-fastify
- O decorate acrescenta algo à instância, como uma conexão ou uma função.
- O decorateRequest e o decorateReply reservam um espaço em cada pedido e resposta.
- Em pedido e resposta, objetos não podem ser o valor inicial, porque seriam divididos entre visitantes.
- O TypeScript só conhece a novidade depois de um declare module.

## fastify-plugin
- O fastify-plugin faz o plugin rodar no espaço de quem o registrou.
- Use para o que é de todos, como banco, configuração e login.
- Não use em grupos de rotas, porque prefixo e isolamento deixam de valer.
- Ele também dá nome ao plugin e confere a versão do Fastify.

## ordem-de-carregamento-no-fastify
- Os plugins carregam na ordem em que foram registrados, um de cada vez.
- Os de dentro terminam antes de o próximo vizinho começar.
- ready espera tudo ficar pronto, e listen chama o ready por você.
- Depois de pronto, não dá para acrescentar rotas, plugins ou hooks.
- Um plugin que demora mais de dez segundos derruba a partida.

## dependencias-entre-plugins-no-fastify
- Um plugin declara de quais outros depende pelo nome.
- A conferência acontece na partida, com uma mensagem clara.
- Declarar não registra nada nem muda a ordem, só confere.
- Também dá para exigir decorators, sem amarrar a um plugin específico.
- Receber a dependência pelas opções é o caminho mais fácil de testar.

## autoload-no-fastify
- O autoload registra todos os plugins de uma pasta.
- O nome de cada subpasta vira parte do endereço.
- O costume é usar duas pastas, uma de plugins de todos e outra de rotas.
- Um arquivo de hooks na pasta vale para as rotas dela.
- Arquivos de teste precisam ficar fora ou ser ignorados.

## ciclo-de-vida-no-fastify
- Um pedido passa por etapas fixas, da chegada até depois da resposta.
- O corpo só existe depois da leitura, então no onRequest ele ainda está vazio.
- A validação acontece entre preValidation e preHandler.
- Se uma etapa falha, as próximas são puladas, e o pedido vai para o tratador de erros.

## hooks-do-fastify
- Um hook é uma função que roda em um momento marcado do pedido.
- Com addHook, ele vale para o plugin inteiro e os de dentro.
- Na opção da rota, vale só para ela.
- Lançar um erro ou devolver reply interrompe o caminho.
- Num hook async que responde, o return reply é obrigatório.

## hooks-de-resposta-no-fastify
- O preSerialization recebe o objeto e pode trocá-lo por outro.
- O onSend recebe o texto pronto e ainda pode mudar cabeçalhos.
- O onResponse roda depois do envio, bom para medir e avisar.
- O onError serve para anotar um erro, e não para mudá-lo.

## hooks-da-aplicacao-no-fastify
- O onReady roda antes de a porta abrir, e uma falha nele impede a partida.
- O onListen roda com a porta já aberta.
- O onClose devolve o que o plugin pegou, como conexões.
- O preClose serve para encerrar conexões longas, como WebSocket.
- O onRoute é avisado de cada rota registrada e pode mudá-la.

## erros-no-fastify
- Um erro lançado numa função async vira resposta sozinho.
- O statusCode do erro decide o status, e sem ele vale 500.
- O @fastify/sensible traz erros prontos com o nome de cada status.
- O @fastify/error cria erros seus, com código e mensagem.
- Um erro 500 mostra a sua mensagem ao visitante, e isso precisa ser trocado em produção.

## formato-de-erro-no-fastify
- O setErrorHandler recebe todo erro lançado e monta a resposta.
- O setNotFoundHandler cuida dos endereços que não existem.
- Erro 5xx vai completo para o diário e resumido para o visitante.
- Cada plugin pode ter o seu tratador, por causa do encapsulamento.
- Existe um formato padrão para erros em JSON, o Problem Details.

## logs-no-fastify
- O Fastify já traz o Pino, um logger que escreve uma linha de JSON por vez.
- Ele vem desligado, e a opção logger o liga.
- Dentro de uma rota, use request.log, que marca a linha com o número do pedido.
- Passe os dados em um objeto, e a frase depois.
- O pino-pretty deixa a leitura bonita, só no seu computador.

## logs-em-producao-no-fastify
- O redact apaga campos sensíveis antes de a linha ser escrita.
- O logController cala rotas barulhentas e muda as linhas automáticas.
- Um id de pedido que viaja entre serviços junta a história inteira.
- O request-context leva o id até funções que não recebem o request.
- Logs contam casos, métricas contam quantidades e traces mostram o caminho.

## configuracao-no-fastify
- O que muda de um ambiente para outro fica em variáveis, fora do código.
- O @fastify/env confere as variáveis com um schema antes de o servidor abrir.
- Faltou um valor obrigatório, o servidor nem sobe e diz o que falta.
- O resultado fica em app.config, já convertido e com tipo.
- O arquivo .env não vai para o git, e o .env.example vai.

## corpo-da-requisicao-no-fastify
- O cabeçalho content-type diz em que língua o corpo está escrito.
- De fábrica, o Fastify entende JSON e texto puro.
- Formulário pede o @fastify/formbody, e arquivo pede o @fastify/multipart.
- Com addContentTypeParser, você ensina um formato novo.
- O corpo para de ser lido em 1 MiB, e esse limite muda por rota.

## upload-no-fastify
- O @fastify/multipart lê formulários com arquivo.
- O arquivo chega como stream, e vai para o disco sem encher a memória.
- Sem limites definidos, o plugin já corta cada arquivo no bodyLimit.
- O nome e o tipo vêm do cliente, e por isso não merecem confiança.
- Em produção, o destino costuma ser um serviço de armazenamento.

## arquivos-e-paginas-no-fastify
- O @fastify/static entrega arquivos de uma pasta escolhida.
- Só o que está nessa pasta fica à vista.
- O @fastify/view junta um modelo de HTML com os dados.
- O modelo escapa os dados, para texto de visitante não virar código.
- Num site em React, endereço desconhecido devolve o index.html.

## banco-de-dados-no-fastify
- O Fastify não traz banco, e você escolhe o seu.
- A conexão nasce num plugin, uma vez só, e fica em app.db.
- O hook onClose fecha o banco quando o servidor para.
- Valor de fora entra como parâmetro, e nunca colado no SQL.
- O node:sqlite já vem no Node e serve para aprender e para projetos pequenos.

## postgresql-no-fastify
- O @fastify/postgres cria um pool e o oferece em app.pg.
- O app.pg.query pega uma conexão, consulta e devolve sozinho.
- Quem pega conexão com connect precisa devolver no finally.
- Sem connectionTimeoutMillis, um pool vazio faz o pedido esperar sem fim.
- Os códigos de erro do banco viram status, como 23505 virando 409.

## transacoes-no-fastify
- Uma transação junta vários comandos num tudo ou nada.
- O app.pg.transact abre, confirma e desfaz sozinho.
- Lançar um erro dentro dele desfaz tudo o que foi feito.
- As consultas de dentro usam o cliente recebido, e não o app.pg.
- Reservar estoque num só UPDATE evita vender duas vezes a mesma unidade.

## drizzle-no-fastify
- As tabelas são descritas em TypeScript, e os tipos saem daí.
- O Drizzle pode usar o mesmo pool do @fastify/postgres.
- As consultas parecem SQL, e os valores já vão como parâmetros.
- O drizzle-kit compara o código com o banco e gera a migração.
- O erro do banco chega embrulhado, com o original em cause.

## camadas-no-fastify
- A rota entende de HTTP: status, schema e cabeçalho.
- O serviço decide, e não sabe que existe uma requisição.
- O repositório é o único que escreve SQL.
- As peças são ligadas num plugin, com decorate.
- Num projeto de três rotas, essa divisão ainda não se paga.

## cookies-e-sessoes-no-fastify
- O HTTP não lembra quem fez o pedido anterior.
- O cookie é um texto que o navegador guarda e devolve sozinho.
- Na sessão, os dados ficam no servidor, e o cookie leva só um número.
- httpOnly, secure e sameSite protegem o cookie.
- A loja padrão é a memória do processo e não serve para produção.

## login-no-fastify
- Nunca guarde a senha: guarde o hash dela.
- O hash de senha é lento de propósito, e leva um sal diferente para cada um.
- A mensagem de erro é a mesma para e-mail e para senha.
- Ao entrar, regenere a sessão. Ao sair, destrua.
- Limite as tentativas, porque adivinhar é barato para um robô.

## jwt-no-fastify
- O JWT é um texto assinado com dados sobre a pessoa.
- Assinado não é secreto: qualquer um lê o que está dentro.
- O reply.jwtSign cria o token, e o request.jwtVerify confere.
- Não dá para cancelar um token antes da validade sem guardar algo.
- Por isso ele dura pouco, e um segundo token renova.

## fastify-auth
- O plugin não autentica ninguém: ele combina as funções que você escreve.
- Por padrão, basta uma função aceitar.
- Com relation and, todas precisam aceitar.
- Uma lista dentro da lista inverte a regra.
- Prefira onRequest, para recusar antes de ler o corpo.

## autorizacao-no-fastify
- Autenticação diz quem é. Autorização diz o que pode.
- 401 é "não sei quem você é", e 403 é "sei, e não pode".
- O papel exigido fica na config da rota, e um hook confere.
- O onRoute faz o servidor recusar rota sem papel declarado.
- O papel não basta: confira se o dado é da pessoa.

## helmet-no-fastify
- O Helmet acrescenta cabeçalhos que ligam proteções do navegador.
- Ele ajuda quem abre páginas, e pouco muda numa API pura.
- A CSP diz de onde a página pode carregar scripts e imagens.
- O HSTS manda o navegador usar só HTTPS por um ano.
- Cabeçalho não conserta código: escape e valide do mesmo jeito.

## cors-no-fastify
- O navegador impede um site de ler a resposta de outro, por padrão.
- O CORS é a lista de sites que o seu servidor libera.
- Por padrão, o plugin libera só GET, HEAD e POST.
- Com cookie, use credentials e a origem exata, sem asterisco.
- CORS não é proteção do servidor: o curl passa direto.

## limite-de-requisicoes-no-fastify
- O plugin conta pedidos por cliente dentro de uma janela de tempo.
- Passou da conta, a resposta é 429, com o tempo de espera.
- Registre com await antes das rotas, ou elas ficam sem limite.
- Login e buscas pesadas merecem um limite próprio.
- Com mais de um servidor, a contagem precisa ficar num Redis.

## csrf-no-fastify
- O navegador envia o cookie sozinho, mesmo se o pedido partiu de outro site.
- No CSRF, um site malicioso aproveita isso para agir por você.
- O SameSite barra a maior parte dos casos.
- O token é uma segunda prova, que o outro site não tem como ler.
- Quem usa token no cabeçalho Authorization não precisa disso.

## openapi-no-fastify
- OpenAPI é um formato padrão para descrever uma API HTTP.
- O @fastify/swagger monta essa descrição a partir dos seus schemas.
- O @fastify/swagger-ui mostra tudo numa página em que se testa a rota.
- Ele só enxerga as rotas declaradas depois dele.
- Do mesmo arquivo dá para gerar um cliente com tipos.

## cache-e-compressao-no-fastify
- O Cache-Control diz por quanto tempo a resposta vale.
- Com o etag, o cliente pergunta se mudou, e o 304 economiza o envio.
- Cache no servidor evita repetir uma consulta cara.
- Resposta com dado pessoal leva private ou no-store.
- A compressão troca processamento por menos bytes na rede.

## tempo-limite-no-fastify
- Por padrão, uma rota do Fastify pode demorar para sempre.
- O handlerTimeout responde 503 quando o prazo acaba.
- Ele não mata a sua função: avisa pelo request.signal.
- Passe o signal adiante, e o fetch e o banco param junto.
- Toda chamada para outro sistema merece o próprio prazo.

## sse-no-fastify
- No SSE, o servidor fala e o navegador só escuta.
- A conexão é HTTP comum e fica aberta.
- O navegador reconecta sozinho quando cai.
- O id de cada evento permite retomar de onde parou.
- No encerramento, as conexões abertas precisam ser fechadas.

## websocket-no-fastify
- A conexão fica aberta, e os dois lados falam quando quiserem.
- A rota é um GET com a opção websocket ligada.
- Os hooks de antes da conexão rodam, e servem para autenticar.
- Depois de aberta, validar cada mensagem é trabalho seu.
- Registre os ouvintes antes de qualquer await.

## testes-no-fastify
- O app.inject faz um pedido sem rede e sem porta.
- Uma função que cria o app permite um servidor novo por teste.
- O pedido passa por tudo: hooks, schema, rota e tratamento de erro.
- Troque o que é externo por uma versão de mentira, passada de fora.
- O node:test já vem no Node e roda os testes.

## testes-com-banco-no-fastify
- Um banco de mentira não pega SQL errado nem regra do banco.
- O PGlite é o PostgreSQL rodando dentro do Node, sem instalar nada.
- O app recebe o banco de fora, e o teste entrega o dele.
- Cada teste começa com as tabelas vazias.
- Os testes não podem depender da ordem em que rodam.

## desempenho-no-fastify
- Meça antes de mudar, e uma mudança de cada vez.
- A média esconde os pedidos lentos: olhe o p99.
- Repita a medição, porque ela varia sozinha.
- Uma conta pesada trava todos os pedidos, e não só o dela.
- Quase sempre o gargalo é o banco, e não o framework.

## health-check-no-fastify
- Um programa externo pergunta de tempos em tempos se o servidor está bem.
- Vivo quer dizer que o processo responde. Se não, reinicie.
- Pronto quer dizer que pode receber pedidos. Se não, espere.
- Consultar o banco na resposta de "vivo" derruba tudo à toa.
- O under-pressure recusa pedidos quando o processo está no limite.

## encerramento-limpo-no-fastify
- A hospedagem avisa que vai parar o processo com o sinal SIGTERM.
- Sem tratar o sinal, os pedidos em andamento caem no meio.
- O app.close para de receber, espera os que estão em curso e fecha tudo.
- O close-with-grace liga o sinal ao close, com prazo.
- WebSocket e SSE precisam ser fechados à parte.

## proxy-reverso-no-fastify
- O proxy reverso recebe o visitante e repassa o pedido ao Node.
- Ele cuida de HTTPS, compressão, arquivos e vários processos.
- Para o Fastify, todos os pedidos passam a vir do proxy.
- O trustProxy manda acreditar no recado do proxy sobre quem visita.
- Confie só no endereço do proxy, e nunca em qualquer um.

## deploy-do-fastify
- Dentro de um contêiner, o Fastify precisa ouvir em 0.0.0.0.
- A porta e os segredos vêm do ambiente.
- Instale com npm ci, para ter as mesmas versões dos testes.
- Rode com um usuário comum, e não como root.
- Suba a versão nova antes de derrubar a antiga.

## fastify-serverless
- No serverless, a plataforma liga o código quando chega um pedido.
- Você paga pelo uso, e não pela máquina parada.
- O @fastify/aws-lambda traduz o evento da AWS para o Fastify.
- A primeira chamada demora mais, porque o app precisa ligar.
- Tempo real, tarefas de fundo e memória entre pedidos não combinam.

## como-o-fastify-funciona
- O Fastify é uma cola fina entre bibliotecas pequenas.
- Na partida, ele prepara tudo o que dá para preparar.
- As rotas ficam numa árvore, e a busca não olha uma por uma.
- Os schemas viram funções prontas antes do primeiro pedido.
- O encapsulamento é herança de protótipos do JavaScript.

## fastify-no-nestjs
- O NestJS não fala HTTP sozinho: usa Express ou Fastify por baixo.
- O FastifyAdapter troca o motor em poucas linhas.
- Controladores, serviços e módulos continuam iguais.
- O que usa req e res do Express precisa ser revisto.
- Os plugins @fastify entram com app.register, antes do listen.

## migrar-do-express-para-fastify
- Não é preciso reescrever tudo de uma vez.
- O @fastify/express roda o app antigo dentro do novo.
- Cada middleware vira um hook ou um plugin oficial.
- A rota devolve o valor, em vez de chamar res.json.
- O @fastify/express é um andaime: tire no fim.

## migrar-do-fastify-4
- A versão 4 deixou de receber correções em 30 de junho de 2025.
- O Fastify 5 exige o Node 20 ou mais novo.
- Primeiro limpe os avisos de obsoleto na 4, e só depois suba.
- O schema precisa ser completo, com type e properties.
- Os plugins @fastify sobem de versão junto.

## erros-comuns-no-fastify
- Resposta vazia com status 200 é um return esquecido.
- Decorator que não existe é um plugin sem fp.
- Hook que não roda foi criado em outro contexto.
- Plugin que não termina esqueceu o done ou uma promessa.
- O código FST_ERR no começo da mensagem é a melhor pista.

## projeto-api-da-padaria-com-fastify
- O cardápio é público, e só a equipe cadastra produtos.
- A encomenda baixa o estoque e grava o pedido numa transação.
- O preço vem do banco, e nunca do cliente.
- Uma chave da equipe protege as rotas internas.
- O arquivo app.ts só liga as peças.

## projeto-api-da-padaria-testes-e-deploy
- O teste usa o app inteiro, com um PostgreSQL de memória.
- Cada teste começa com as tabelas vazias.
- Um teste faz pedidos ao mesmo tempo, para provar a transação.
- A conferência automática roda tipos e testes a cada envio.
- As tabelas são criadas antes de a versão nova subir.

## cheat-sheet-de-fastify
- Tudo aqui vale para o Fastify 5.
- Cada bloco tem o link para a página que explica.
- O exemplo de cima é um servidor completo.
- As tabelas servem para consulta rápida.
- Os códigos de erro estão no fim.

## cheat-sheet-de-plugins-do-fastify
- Os plugins oficiais começam com @fastify.
- As versões da tabela foram conferidas em 27 de dezembro de 2026.
- Cada plugin diz no README que versão do Fastify aceita.
- A ordem de registro muda o resultado em alguns.
- Antes de escrever um plugin, procure aqui.

## onibus-com-fastify
- O projeto recebe posições de GPS, grava a história de cada ônibus e transmite o mapa de cada linha.
- Cinco perigos guiam o desenho: volume, dado torto, disco lento, consulta enorme e plateia lenta.
- Posição de GPS pode se perder sem drama, porque outra chega em segundos. Essa escolha muda o projeto inteiro.
- Na medição final, a coleta foi de até 10 mil para cerca de 34 mil posições por segundo na mesma máquina.

## onibus-com-fastify-arquitetura
- O domínio sabe geografia e bom senso: distância, velocidade possível e hora possível.
- A frota guarda só a última posição de cada ônibus, então cabe na memória.
- Posição atrasada entra na história e não mexe no mapa.
- Só há três portas para o mundo: gravar a história, avisar a plateia e ler o relógio.

## onibus-com-fastify-porta-de-entrada
- O Fastify transforma cada schema numa função pronta, uma vez só, quando o servidor liga.
- O mesmo schema confere o dado, dá o tipo ao TypeScript e filtra a resposta.
- O gancho que pede a chave vale só dentro do plugin da coleta, e o mapa continua público.
- Erros viram status em um lugar só, e a recusa por lotação leva um prazo para voltar.

## onibus-com-fastify-contrapressao
- O coletor responde assim que a posição entra na memória, e a gravação segue atrás.
- A leva cresce sozinha: enquanto uma é gravada, a próxima se enche.
- A sala de espera tem limite. Cheia, ela recusa com 503 e um prazo sorteado.
- Se o disco falhar, a mesma leva é tentada de novo, e nada é pulado.

## onibus-com-fastify-gravacao
- A gravação acontece em outra thread, e a que atende os pedidos fica livre.
- As posições viajam entre as threads num bloco de números, entregue sem cópia.
- A chave ônibus e hora deixa os pontos de cada veículo vizinhos no disco e impede repetição.
- A resposta sai em páginas, com uma pausa entre elas para os outros pedidos passarem.

## onibus-com-fastify-ao-vivo
- Quem entra recebe uma foto da linha e, depois, um quadro por segundo só com o que mudou.
- O texto do quadro é montado uma vez e enviado igual para todos.
- Várias posições do mesmo ônibus no mesmo segundo viram uma.
- Quem lê devagar perde quadros e depois recebe uma foto nova, sem acumular memória no servidor.

## onibus-com-fastify-desempenho
- A gravação em levas triplicou a coleta, ou mais, conforme o humor do disco.
- Os quadros por segundo derrubaram o gasto com a plateia de cerca de 75% para cerca de 8% de um núcleo.
- Dados compactos ocupam menos de um terço do disco.
- A thread separada quase não aumentou a vazão. O que ela reduz são as paradas do servidor.

## onibus-com-fastify-testes-e-entrega
- O disco quebrado é um objeto de três linhas, porque a gravação é uma porta.
- O app.inject manda pedidos sem abrir rede, e dois mil ônibus simultâneos levam milissegundos.
- Fechar e abrir o sistema prova que nada fica preso na memória.
- Antes de ir ao ar, há uma lista com chave, retenção, privacidade e alertas.
