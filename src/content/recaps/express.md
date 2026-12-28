## o-que-e-express
- O Express é um framework para criar servidores e APIs em Node.js.
- Ele liga um endereço a uma função que responde.
- O caminho entre o pedido e a resposta passa por funções em fila, os middlewares.
- Banco, login e organização de pastas são escolhas suas.
- Esta trilha usa o Express 5, a versão atual.

## primeiro-servidor-express
- O npm init cria o package.json, e o npm install express baixa o framework.
- Com type module, você usa import em vez de require.
- O app.listen abre uma porta e espera pedidos.
- O node --watch reinicia o servidor quando você salva.

## express-ou-outro-framework
- O Express é pequeno, conhecido e deixa as decisões com você.
- O Fastify traz validação por esquema, log e plugins no núcleo.
- O NestJS organiza projetos grandes, e usa o Express por baixo por padrão.
- O AdonisJS vem com banco, login e páginas no mesmo pacote.
- O Hono é pequeno e roda também fora do Node.

## typescript-no-express
- Os tipos do Express vêm do pacote @types/express.
- O Node atual roda arquivos .ts direto, apagando os tipos.
- Quem confere os tipos é o comando tsc, à parte.
- Nas rotas, o tipo de req, res e dos parâmetros é deduzido sozinho.
- O corpo do pedido não é conferido pelo TypeScript: isso é validação.

## app-do-express
- O app reúne as rotas, os middlewares e as configurações.
- Com app.set você muda uma configuração, e com app.get de um só parâmetro você lê.
- O app.locals guarda dados válidos para o programa inteiro.
- Separe o arquivo que monta o app do arquivo que abre a porta.

## depuracao-no-express
- A variável DEBUG faz o Express narrar cada etapa do pedido.
- O app.router.listRoutes lista as rotas registradas.
- O node --inspect liga o depurador do navegador ou do editor.
- Comece sempre pelo pedido cru, com curl -i.

## rotas-no-express
- Uma rota é o par método e caminho ligado a uma função.
- O mesmo caminho pode ter um GET, um POST e um DELETE diferentes.
- GET lê, POST cria, PUT substitui, PATCH altera e DELETE apaga.
- Toda rota precisa terminar com uma resposta.

## parametros-de-rota-no-express
- Dois-pontos no caminho marcam um pedaço variável.
- O valor chega em req.params, sempre como texto.
- Converta e confira antes de usar.
- O parâmetro de rota identifica uma coisa; a query filtra várias.

## caminhos-do-express-5
- Dois-pontos capturam um pedaço, e o asterisco captura todo o resto.
- No Express 5, todo curinga precisa de nome.
- Chaves marcam a parte opcional do caminho.
- Uma lista de caminhos ou uma expressão regular cobre o resto.

## query-string-no-express
- A query string é a parte do endereço depois do ponto de interrogação.
- O Express entrega um objeto em req.query, com valores em texto.
- Uma chave repetida vira lista.
- No Express 5, o leitor padrão não monta objetos aninhados.
- O req.query é só de leitura.

## router-do-express
- O Router é um mini-app que guarda rotas e middlewares.
- Você cria um por assunto, cada um em seu arquivo.
- O app.use com um prefixo encaixa o grupo no endereço certo.
- Com mergeParams, o grupo enxerga os parâmetros do endereço de quem o encaixou.

## ordem-das-rotas-no-express
- O Express testa as rotas na ordem em que foram escritas.
- Rotas fixas vêm antes das rotas com parâmetro.
- Uma rota pode ter várias funções em fila.
- O app.route junta os métodos de um mesmo caminho.

## objeto-req-do-express
- O req representa o pedido que chegou.
- Os dados vêm de quatro lugares: caminho, query, corpo e cabeçalhos.
- O req.get lê um cabeçalho sem se importar com maiúsculas.
- Nada do que está no req é confiável antes de ser conferido.

## objeto-res-do-express
- O res monta e envia a resposta.
- O res.json envia dados, e o res.send envia texto ou bytes.
- Status e cabeçalhos vêm antes do conteúdo.
- Depois de enviada, a resposta não muda mais.
- O res.format escolhe o formato que o cliente prefere.

## status-no-express
- O status é um número de três dígitos que resume o resultado.
- Os 2 são sucesso, os 3 são mudança de endereço, os 4 são erro de quem pediu e os 5 são erro do servidor.
- Sem status, o Express envia 200.
- O res.redirect manda o cliente para outro endereço.
- Nunca redirecione para um endereço que veio do cliente sem conferir.

## middleware-do-express
- Um middleware é uma função que roda no meio do caminho do pedido.
- Ele pode ler, completar, responder ou passar adiante.
- O app.use liga um middleware para todos os endereços ou para um prefixo.
- A ordem em que você escreve é a ordem em que eles rodam.

## next-no-express
- O next sem nada chama a próxima função da fila.
- O next com um erro pula direto para o tratador de erros.
- O next com a palavra route pula o resto daquela rota.
- Quem não responde nem chama next deixa o pedido parado.
- Depois de responder, não chame next.

## escrever-middleware-no-express
- Um middleware simples é uma função de três parâmetros.
- Para aceitar opções, crie uma função que devolve o middleware.
- Prepare o que for caro fora da função que roda a cada pedido.
- Cada middleware deve fazer uma coisa só.

## middlewares-prontos-do-express
- Cinco middlewares vêm dentro do Express.
- O time do Express mantém outros, como cors, compression, multer e morgan.
- Helmet e express-rate-limit são de terceiros e muito usados.
- O body-parser já vem embutido: não instale à parte.
- Cada pacote a mais é um pacote a manter.

## dados-entre-middlewares-no-express
- O res.locals é um objeto vazio, criado para cada pedido.
- Uma etapa escreve ali, e as seguintes leem.
- Cada pedido tem o seu: nada vaza entre visitantes.
- No TypeScript, declare o tipo uma vez para o projeto inteiro.
- Uma variável fora da função seria compartilhada por todos.

## corpo-da-requisicao-no-express
- O corpo é o conteúdo que o cliente envia, em geral num POST, PUT ou PATCH.
- O express.json lê o texto e o transforma em req.body.
- Sem o leitor, ou com o Content-Type errado, o req.body é undefined.
- O limite padrão é de 100 KB.
- JSON quebrado vira um erro 400 automaticamente.

## formularios-no-express
- Um formulário HTML não envia JSON: envia pares de chave e valor.
- O express.urlencoded lê esse formato.
- Todos os valores chegam como texto.
- Caixa desmarcada não é enviada.
- Depois de gravar, redirecione com 303.

## webhooks-no-express
- Webhook é um pedido que outro sistema faz ao seu quando algo acontece.
- O endereço é público, então qualquer um pode mandar um aviso falso.
- A assinatura é calculada sobre os bytes exatos do corpo.
- Use express.raw nessa rota, antes do express.json.
- Responda logo e trabalhe depois.

## upload-com-multer
- O Multer lê o formato multipart, usado para enviar arquivos.
- Defina sempre o limite de tamanho e de quantidade.
- Nunca use o nome original do arquivo no disco.
- O tipo informado pelo cliente não é prova: confira o conteúdo.
- Guarde fora da pasta pública.

## arquivos-estaticos-no-express
- O express.static entrega os arquivos de uma pasta como estão.
- Tudo o que está na pasta fica público.
- Use um caminho absoluto, que não depende de onde o programa foi ligado.
- Arquivos que começam com ponto são ignorados por padrão.
- Com immutable e nomes com código, o navegador guarda por um ano.

## enviar-arquivos-no-express
- O res.sendFile mostra o arquivo, e o res.download faz o navegador salvar.
- Sempre defina a pasta raiz com a opção root.
- O nome do arquivo no disco vem do banco, e não do endereço.
- Para conteúdo gerado na hora, use pipeline.

## templates-no-express
- Um template é um HTML com espaços para os dados.
- O res.render preenche os espaços e envia a página.
- No EJS, o sinal de igual mostra o valor com proteção.
- O sinal de menos mostra sem proteção, e serve para incluir pedaços de página.
- Nunca entregue req.query ou req.body inteiros ao template.

## erros-no-express
- Um erro lançado numa rota pula direto para o tratador de erros.
- O tratador é um middleware de quatro parâmetros, no fim do arquivo.
- O 404 não é um erro para o Express: é um pedido que ninguém pegou.
- Registre o detalhe no log e mostre pouco ao cliente.
- Se a resposta já começou, passe o erro adiante com next.

## erros-assincronos-no-express
- No Express 5, um erro em função async vai sozinho para o tratador.
- Pacotes como express-async-errors não são mais necessários.
- O erro só chega se a promessa for esperada ou devolvida.
- Promessa solta que falha derruba o processo inteiro.
- Callbacks e temporizadores precisam de cuidado à parte.

## formato-de-erro-no-express
- O cliente precisa receber erros sempre com a mesma forma.
- O Problem Details é o formato padrão, definido pela RFC 9457.
- Crie classes de erro para os casos que você já espera.
- O serviço lança o erro, e o tratador escolhe o status.
- Só mostre a mensagem dos erros que você criou.

## validacao-no-express
- Tudo o que chega do cliente precisa ser conferido no servidor.
- Um esquema do Zod descreve o formato esperado.
- O safeParse devolve o dado limpo ou a lista de problemas.
- O tipo do TypeScript sai do próprio esquema.
- Campos que não estão no esquema são descartados.

## middleware-de-validacao-no-express
- Repetir safeParse em cada rota cansa e deixa rotas de fora.
- Uma função recebe o esquema e a rota e devolve a rota protegida.
- A rota recebe os dados já com tipo.
- No Express 5, não dá para gravar o resultado em req.query.

## camadas-no-express
- A rota traduz o pedido e a resposta.
- O serviço guarda as regras do negócio.
- O repositório conversa com o banco.
- Cada camada só conhece a de baixo.
- Agrupe as pastas por assunto, e não por tipo de arquivo.

## dependencias-no-express
- Uma dependência é algo que o seu código usa, como o banco ou o relógio.
- Receba por parâmetro em vez de importar pronta.
- A função criarApp monta a aplicação com as peças que você der.
- O arquivo que liga o servidor usa as peças reais, e o teste usa as falsas.

## configuracao-no-express
- Endereço do banco, porta e segredos ficam em variáveis de ambiente.
- O Node lê um arquivo .env com a opção env-file, sem pacote.
- Confira todas as variáveis ao ligar e pare se faltar alguma.
- O arquivo .env nunca vai para o Git.
- NODE_ENV=production muda o comportamento do Express.

## banco-de-dados-no-express
- O Express não traz nada de banco: você escolhe a biblioteca.
- O Node já vem com o SQLite, um banco que mora em um arquivo.
- Passe os valores sempre como parâmetro, nunca colados no texto do SQL.
- Guarde as consultas em um arquivo só, o repositório.

## postgresql-no-express
- O pacote pg é a ligação entre o Node e o PostgreSQL.
- Crie um Pool só, ao ligar o servidor.
- Os parâmetros são escritos como $1, $2 e assim por diante.
- Traduza os códigos de erro do banco em respostas claras.
- Números grandes chegam como texto.

## drizzle-no-express
- No Drizzle, a tabela é descrita em TypeScript.
- O tipo de cada linha sai dessa descrição.
- As consultas lembram o SQL, com valores sempre protegidos.
- Uma migração é um arquivo SQL numerado que muda o banco.
- Rode as migrações antes de ligar a versão nova.

## transacoes-no-express
- Uma transação junta várias mudanças em uma só.
- Se qualquer passo falha, o banco volta ao que era.
- Todos os passos usam a mesma conexão, e não o pool.
- Ler e depois gravar abre espaço para dois pedidos ao mesmo tempo.
- Deixe a condição dentro do próprio UPDATE.

## senhas-no-express
- Nunca guarde a senha, nem criptografada.
- Guarde um hash feito com uma função própria para senhas.
- O Argon2id é a primeira escolha, e o Node já o traz.
- O sal deixa duas senhas iguais com hashes diferentes.
- Confira a senha mesmo quando o e-mail não existe.

## cookies-no-express
- O servidor cria um cookie com res.cookie.
- O navegador o devolve sozinho em todo pedido àquele site.
- O httpOnly esconde o cookie do JavaScript da página.
- O secure só o envia por HTTPS, e o sameSite limita outros sites.
- O maxAge do Express é em milissegundos.

## sessoes-no-express
- A sessão mora no servidor, e o cookie leva apenas o identificador.
- O express-session cria o req.session e cuida do cookie.
- A memória padrão serve só para desenvolvimento.
- Em produção, guarde as sessões no PostgreSQL ou no Redis.
- Apagar a sessão desloga a pessoa na hora.

## login-no-express
- O login confere a senha e guarda o número da pessoa na sessão.
- Troque o identificador da sessão no momento do login.
- Um middleware barra quem não entrou, com status 401.
- O logout destrói a sessão no servidor.
- A mensagem de erro não diz se foi o e-mail ou a senha.

## jwt-no-express
- O JWT é um token assinado que carrega dados e um prazo.
- Ele chega no cabeçalho Authorization, com a palavra Bearer.
- O servidor confere a assinatura, o prazo, quem emitiu e para quem.
- O conteúdo pode ser lido por qualquer um.
- Um token não pode ser cancelado antes do prazo, então faça-o curto.

## refresh-token-no-express
- O token de acesso dura minutos, e o de renovação dura semanas.
- O de renovação é um texto sorteado, guardado no servidor como hash.
- Cada uso troca o antigo por um novo.
- Se um já trocado aparece de novo, houve cópia: derrube a família inteira.
- Ele viaja em cookie httpOnly, só para o endereço de renovação.

## passport-no-express
- O Passport separa a forma de entrar do resto da aplicação.
- Cada forma de login é um pacote chamado estratégia.
- Ele usa a sessão que você já configurou.
- Depois do login, a pessoa fica em req.user.
- Para uma forma só de login, você pode não precisar dele.

## autorizacao-no-express
- Autenticação diz quem é, e autorização diz o que pode.
- Um papel libera grupos de ações, como os da bibliotecária.
- Além do papel, confira se aquela coisa é daquela pessoa.
- Ponha o dono dentro da própria consulta ao banco.
- Negue por padrão e libere por escrito.

## helmet-no-express
- O Helmet acrescenta cabeçalhos de segurança a cada resposta.
- Quem obedece a eles é o navegador, e não o servidor.
- A CSP diz de onde a página pode carregar scripts.
- Os padrões servem para quase todo projeto.
- Script embutido na página precisa de um nonce.

## cors-no-express
- O navegador não deixa um site ler a resposta de outro.
- O CORS é a autorização que o servidor dá para isso.
- Quem bloqueia é o navegador, então o curl nunca reclama.
- Escreva a lista de sites, sem liberar para todos.
- CORS não é proteção contra pedidos nem substitui o login.

## limite-de-requisicoes-no-express
- O limite conta pedidos por visitante em uma janela de tempo.
- Quem passa recebe 429 e o tempo de espera.
- O login merece um limite próprio, bem menor.
- Atrás de um proxy, configure o trust proxy antes.
- Com mais de um processo, a contagem precisa ser compartilhada.

## csrf-no-express
- O navegador envia o cookie mesmo quando o pedido nasce em outro site.
- O CSRF aproveita isso para agir em nome da pessoa.
- O sameSite do cookie é a primeira barreira.
- A segunda é recusar o que o navegador marca como vindo de fora.
- O pacote csurf foi arquivado e não deve ser usado.

## trust-proxy-no-express
- Atrás de um proxy, a conexão que chega é a do proxy.
- Ele anota quem era o visitante em cabeçalhos X-Forwarded.
- Qualquer pessoa pode escrever esses cabeçalhos.
- O trust proxy diz em quantos, ou em quais, você acredita.
- O valor true acredita em todos, e quase sempre está errado.

## injecoes-no-express
- Injeção é quando um dado do visitante passa a ser lido como comando.
- A defesa é mandar o dado separado da ordem.
- Em SQL, use os parâmetros da consulta.
- Em HTML, use o escape do motor de templates.
- Caminhos, comandos e endereços pedem uma lista do que é permitido.

## api-rest-no-express
- O endereço dá nome a uma coisa, e o método diz o que fazer com ela.
- Use plural e letras minúsculas nos caminhos.
- O PATCH muda uma parte, e o PUT troca a coisa inteira.
- Responda sempre com o mesmo formato de sucesso e de erro.
- Não devolva a linha do banco do jeito que ela é.

## paginacao-no-express
- Nunca devolva uma lista sem limite.
- Por página, com OFFSET, é simples e fica lento no fim da lista.
- Por cursor, a busca continua de onde parou e é sempre rápida.
- O servidor decide o máximo por página, e não o cliente.
- O nome da coluna para ordenar sai de uma lista fixa.

## versionamento-no-express
- Acrescentar um campo não quebra ninguém, e tirar quebra.
- Só crie uma versão quando a mudança quebra quem já usa.
- O jeito mais simples é o número no caminho.
- As versões dividem os serviços e mudam só a borda.
- Avise a data do fim nos cabeçalhos e meça quem ainda usa.

## idempotencia-no-express
- Quando a rede cai, o cliente não sabe se o pedido foi feito.
- GET, PUT e DELETE podem ser repetidos, e o POST não.
- O cliente manda uma chave única para cada intenção.
- O servidor guarda a resposta junto com a chave.
- Chave e operação são gravadas na mesma transação.

## openapi-no-express
- OpenAPI é um formato de arquivo que descreve uma API.
- O Swagger UI é a página que mostra esse arquivo.
- Gere o arquivo dos mesmos esquemas que validam a entrada.
- O arquivo também gera clientes com tipos.
- Um teste impede a documentação de envelhecer.

## sse-no-express
- O SSE é uma resposta HTTP comum que fica aberta.
- Só o servidor fala, e o navegador escuta.
- Cada evento é um texto que termina em linha em branco.
- O navegador reconecta sozinho quando a conexão cai.
- Pare de enviar quando o cliente vai embora.

## websocket-no-express
- O WebSocket mantém uma conexão em que os dois lados falam.
- O Express não cuida dele, quem cuida é o pacote ws.
- Os dois dividem o mesmo servidor e a mesma porta.
- Os middlewares do Express não rodam na conexão.
- Confira a origem e o login antes de aceitar.

## tarefas-em-segundo-plano-no-express
- Trabalho demorado não deve prender a resposta.
- Guarde a tarefa em um lugar que sobrevive a um reinício.
- Responda 202 com um endereço para acompanhar.
- Outro programa, o worker, pega as tarefas e executa.
- Toda tarefa pode rodar duas vezes, então prepare-se.

## testes-no-express
- O teste de rota faz um pedido e confere a resposta.
- O Supertest recebe o app, sem você ligar o servidor.
- Por isso o app fica em um arquivo e o listen em outro.
- O Node já traz o executor de testes.
- Teste também o que deve dar errado.

## testes-com-banco-no-express
- Um banco falso aceita consultas que o de verdade recusa.
- Cada teste começa com o banco limpo.
- O app recebe o banco pronto, e o teste entrega o dele.
- O PGlite é um PostgreSQL dentro do Node, sem instalar nada.
- Nunca aponte os testes para o banco de produção.

## testes-de-login-no-express
- O agent do Supertest guarda os cookies entre pedidos.
- Com JWT, basta emitir um token no próprio teste.
- O mais importante é provar quem não entra.
- Cookie com secure não volta em HTTP, então ajuste no teste.
- Percorra todas as rotas protegidas em um laço.

## logs-no-express
- O log conta o que aconteceu quando você não estava olhando.
- Escreva em JSON, para dar para procurar por campo.
- O pino-http registra cada pedido com um ID.
- Senhas, tokens e cookies nunca vão para o log.
- O AsyncLocalStorage leva o ID até as camadas de dentro.

## metricas-no-express
- A métrica é um número que você acompanha no tempo.
- O contador só sobe, e o histograma conta por faixas.
- O Prometheus visita um endereço seu e copia os números.
- Use o caminho da rota como etiqueta, e nunca o endereço real.
- Olhe os pedidos mais lentos, e não a média.

## desempenho-no-express
- Meça antes de mudar, porque o palpite costuma errar.
- Um cálculo longo para todos os outros pedidos.
- Quase sempre o lento é o banco, e não o Express.
- O NODE_ENV production liga o cache de templates.
- Vários processos usam os outros núcleos da máquina.

## cache-no-express
- O cache guarda uma resposta para não refazer o trabalho.
- O ETag deixa o navegador perguntar se algo mudou.
- O Cache-Control diz quem pode guardar e por quanto tempo.
- Dados de uma pessoa nunca vão para um cache compartilhado.
- Todo cache precisa de uma resposta para quando o dado muda.

## compressao-no-express
- Texto repetitivo, como JSON e HTML, encolhe muito.
- O navegador diz o que sabe abrir, e o servidor escolhe.
- Imagens e vídeos já vêm comprimidos.
- Se há um proxy na frente, deixe a compressão com ele.
- Respostas ao vivo precisam ficar de fora.

## tempo-limite-no-express
- O Express não limita quanto uma rota pode demorar.
- Ponha um prazo em cada espera: serviços, banco e fila.
- O AbortSignal.timeout cancela um fetch que passou da hora.
- O req.signal avisa quando o cliente desistiu.
- O prazo de dentro precisa ser menor que o de fora.

## encerramento-limpo-no-express
- Ao publicar uma versão, o sistema manda o SIGTERM à antiga.
- Sem cuidado, os pedidos em andamento morrem no meio.
- O server.close para de aceitar e espera os que estão dentro.
- Feche o banco só depois do servidor.
- O health check diz se este processo pode receber gente.

## deploy-do-express
- Um proxy na frente cuida do HTTPS e dos arquivos.
- O Express escuta só na rede interna.
- Alguém precisa levantar o processo quando ele cai.
- Os segredos vêm do ambiente, e nunca da imagem.
- Uma lista curta evita os esquecimentos mais caros.

## como-o-express-funciona
- O app é uma função que recebe o pedido e a resposta.
- Por dentro há uma lista de camadas, na ordem em que você escreveu.
- O next anda para a próxima camada que combina.
- Com um erro, só as funções de quatro parâmetros são chamadas.
- O listRoutes mostra as rotas que existem.

## migrar-do-express-4
- O Express 5 pede o Node 18 ou mais novo.
- Atualize para o último 4 e siga os avisos que ele mostra.
- Os caminhos com asterisco e interrogação mudaram de escrita.
- Erros em funções async agora vão sozinhos ao tratador.
- Duas mudanças não dão erro nenhum, e são as perigosas.

## erros-comuns-no-express
- Cabeçalhos já enviados quer dizer que você respondeu duas vezes.
- O req.body undefined é leitor faltando ou Content-Type errado.
- Um pedido que nunca termina é um next ou uma resposta esquecida.
- Handler must be a function costuma ser um import errado.
- Leia a primeira linha do erro e a primeira linha que é sua.

## projeto-encurtador-de-links-com-express
- O projeto cabe em cinco arquivos pequenos.
- Um POST cria o código curto, e um GET redireciona.
- O banco é o SQLite que vem no Node.
- O endereço é conferido para aceitar só http e https.
- No fim, você tem ideias para continuar sozinho.

## projeto-api-da-biblioteca-com-express
- O projeto junta as peças da trilha em uma API pequena.
- Cada camada fica em um arquivo e faz uma coisa.
- Emprestar mexe em duas tabelas, dentro de uma transação.
- Os erros de regra são classes, e um tratador só os traduz.
- A segunda parte acrescenta testes, encerramento e imagem.

## projeto-api-da-biblioteca-testes-e-deploy
- Os testes provam a regra que mais importa: a do último exemplar.
- Cada teste usa um banco em memória.
- O servidor confere a saúde e termina os pedidos antes de sair.
- A cada envio, o GitHub roda os tipos e os testes.
- O banco fica em um volume, fora da imagem.

## cheat-sheet-de-express
- As rotas são testadas de cima para baixo, e a primeira que responde encerra.
- Um middleware responde ou chama o next.
- O req.body só existe depois de um leitor de corpo.
- O tratador de erros tem quatro parâmetros e fica por último.

## cheat-sheet-de-express-em-producao
- A ordem dos middlewares é parte da segurança.
- Cada item da lista tem um artigo que explica.
- Prefira pacotes mantidos e confira a data da última versão.
- Revise a lista a cada publicação grande.

## cobrancas-com-express
- O projeto recebe cobranças de várias lojas, fala com uma operadora de cartão e avisa a loja do resultado.
- Cinco perigos guiam o desenho: pedido repetido, queda no meio, aviso falso, conta que não fecha e aviso perdido.
- O pedido da loja só grava uma intenção. Quem fala com o mundo de fora é um entregador, em segundo plano.
- Na medição final, a API passou de cerca de 2 mil para cerca de 17 mil cobranças por segundo na mesma máquina.

## cobrancas-com-express-arquitetura
- O domínio só tem funções puras: recebe uma cobrança e devolve outra, ou um erro com motivo.
- A porta Cofre promete que tudo o que acontece dentro dela é gravado junto, ou nada é.
- O caso de uso deixa recados na caixa de saída, sem saber quem vai entregar.
- O Express aparece em um arquivo só, e a regra continua igual sem ele.

## cobrancas-com-express-idempotencia
- A loja manda uma chave por intenção de compra e repete a mesma chave quando insiste.
- A chave, a cobrança e o recado entram na mesma transação, então nunca existe um sem os outros.
- Vários pedidos dividem um COMMIT, e cada um tem o seu SAVEPOINT para falhar sozinho.
- A mesma chave com outro valor recebe 422, porque é um defeito da loja.

## cobrancas-com-express-caixa-de-saida
- O recado é gravado na mesma transação da cobrança, então a queda do servidor não o perde.
- O entregador pega recados emprestados: se morrer no caminho, o empréstimo vence e outro assume.
- Cada destino tem no máximo dezesseis entregas ao mesmo tempo, e uma loja lenta só atrasa a si mesma.
- Um recado pode ser entregue duas vezes, e quem recebe precisa saber ignorar a repetição.

## cobrancas-com-express-webhooks
- A assinatura cobre o corpo e a hora, então um aviso antigo não pode ser reenviado por outra pessoa.
- A conferência usa os bytes que chegaram, antes de o JSON virar objeto.
- No banco fica só o resumo da chave de acesso da loja, e não a chave.
- O arquivo montar.ts é o único que conhece todas as peças.

## cobrancas-com-express-livro-razao
- Cada movimento soma zero, então dinheiro que some ou aparece vira erro na hora.
- O livro só cresce: um engano se corrige com o lançamento contrário, e nunca apagando.
- A conciliação compara duas listas ordenadas andando pelas duas ao mesmo tempo, com pouca memória.
- O aviso perdido é corrigido sozinho. As outras diferenças vão para uma pessoa.

## cobrancas-com-express-desempenho
- O COMMIT em grupo rende muito com cem lojas pedindo juntas e nada com uma só.
- Entregar em paralelo multiplica os avisos por segundo, porque o tempo era quase todo de espera.
- O saldo pronto troca a leitura do livro inteiro por uma linha.
- A conciliação linha a linha ganhou um pouco em tempo e muito em memória.

## cobrancas-com-express-testes-e-entrega
- Cada perigo do primeiro artigo tem um teste que o provoca.
- Um dos testes mata o programa de verdade, com SIGKILL, e confere que nenhuma cobrança sumiu.
- O relógio é uma porta, então dois minutos de empréstimo passam sem esperar.
- Antes de ir ao ar, há uma lista de verificação com segredos, cópias e alertas.
