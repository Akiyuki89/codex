## o-que-e-adonisjs
- O AdonisJS é um framework de back-end completo, escrito em TypeScript para o Node.js.
- Rotas, banco, validação, login, e-mail e testes vêm da mesma equipe e seguem o mesmo estilo.
- Ele segue o padrão MVC: rota, controller, model e uma tela ou um JSON.
- A versão atual é a 7 e pede Node.js 24 ou mais novo.

## adonisjs-ou-outro-framework
- Express e Fastify são pequenos: você escolhe e liga as outras peças.
- NestJS e AdonisJS dão estrutura, mas só o Adonis traz banco, login e telas da mesma equipe.
- Laravel e Adonis têm ideias parecidas em linguagens diferentes: PHP e TypeScript.
- A equipe e o prazo pesam mais na escolha do que a velocidade medida em testes.

## criar-projeto-adonisjs
- O comando npm create adonisjs@latest cria a pasta, instala tudo e prepara o banco.
- São cinco kits oficiais: hypermedia, react, vue, api e api-monorepo.
- O banco inicial é o SQLite, um arquivo, então não há nada para instalar.
- O servidor de desenvolvimento liga com npm run dev e atende na porta 3333.
- Todos os kits já trazem cadastro e login funcionando.

## estrutura-de-pastas-do-adonis
- O seu código fica em app; as rotas ficam em start; o banco fica em database.
- O adonisrc.ts é a lista do que o framework carrega ao ligar.
- Os atalhos com cerquilha, como #models/quarto, evitam caminhos cheios de pontos.
- A pasta .adonisjs é gerada, mas deve ir para o Git.

## ace-do-adonis
- Todo comando começa com node ace, dentro da pasta do projeto.
- Os comandos make criam arquivos no lugar certo e com o nome certo.
- node ace add instala e configura um pacote de uma vez.
- node ace repl abre um console com a aplicação ligada, para experimentar.
- Cada comando explica as próprias opções com --help.

## rotas-no-adonis
- As rotas ficam em start/routes.ts e usam o serviço router.
- Cada rota junta um método HTTP, um endereço e quem responde.
- O que a função devolve vira a resposta: texto, HTML ou JSON.
- Sem rota para o método e o endereço, a resposta é 404.
- node ace list:routes mostra tudo o que está registrado.

## parametros-de-rota-no-adonis
- Dois-pontos antes do nome cria um parâmetro, lido em params.
- Todo parâmetro chega como texto, a menos que você converta com where.
- router.matchers.number, uuid e slug conferem e convertem os casos comuns.
- A interrogação deixa opcional; o asterisco pega o resto do endereço.
- As rotas são testadas na ordem do arquivo, então a fixa vem antes da dinâmica.

## grupos-de-rotas-no-adonis
- router.group junta rotas que têm algo em comum.
- prefix acrescenta o começo do endereço, use aplica middleware e as prefixa o nome.
- Um grupo pode ficar dentro de outro, e as regras se somam.
- O middleware do grupo roda antes do middleware da rota.

## rotas-nomeadas-no-adonis
- as dá um nome à rota; rotas com controller já ganham um nome sozinhas.
- urlFor monta o endereço a partir do nome e dos parâmetros.
- O TypeScript conhece os nomes, então um nome errado nem compila.
- signedUrlFor cria um link que ninguém consegue alterar, com prazo opcional.

## controllers-do-adonis
- O controller é uma classe que junta as ações de um mesmo assunto.
- Você liga a rota a ele com o par controllers.Quartos e o nome do método.
- Cada pedido ganha um objeto novo do controller, então nada vaza entre pessoas.
- router.resource cria até sete rotas com nomes combinados.
- apiOnly tira as duas rotas que só servem para mostrar formulários.

## contexto-http-no-adonis
- O contexto nasce quando o pedido chega e some quando a resposta sai.
- Ele junta request, response, params, logger, auth e o que os pacotes acrescentam.
- Cada pedido tem o seu: um não enxerga o do outro.
- Middleware, rota e controller recebem sempre o mesmo objeto.
- Você pode acrescentar propriedades suas e avisar o TypeScript.

## request-do-adonis
- qs lê o que vem depois da interrogação; param lê o pedaço variável do endereço.
- input procura no corpo e no endereço, com valor padrão.
- only escolhe campos; all traz tudo, inclusive o que você não pediu.
- header, ip, method e url contam como o pedido foi feito.
- Atrás de um proxy, o IP só é verdadeiro se trustProxy estiver certo.

## response-do-adonis
- Devolver um valor na função já é responder, com status 200.
- Os atalhos created, notFound e outros mandam status e corpo juntos.
- redirect leva para um endereço, uma rota com nome ou a página anterior.
- download envia um arquivo sem carregar tudo na memória.
- A resposta só sai depois que os middlewares terminam.

## corpo-da-requisicao-no-adonis
- O cabeçalho content-type diz qual leitor vai abrir o corpo.
- JSON guarda números; formulário manda tudo como texto.
- Espaços nas pontas somem e campo vazio vira null.
- Corpo grande demais recebe 413; JSON quebrado recebe 400.
- Um formato desconhecido chega vazio, sem erro.

## middleware-do-adonis
- Middleware roda antes da rota e também depois dela.
- Há três pilhas: servidor, roteador e nomeados.
- A do servidor roda em todo pedido; a do roteador, só quando há rota.
- Os nomeados você liga rota por rota, com opções.
- Sem chamar next, a rota não roda.

## validacao-no-adonis
- O validador descreve como os dados devem ser.
- request.validateUsing confere, converte e devolve só o que foi declarado.
- Se algo estiver errado, a rota para e a resposta é 422 com a lista de erros.
- O TypeScript descobre os tipos a partir do validador.
- Dado de fora sem validação é a origem de muitos bugs e falhas.

## regras-do-vinejs
- Comece pelo tipo e encadeie as regras depois do ponto.
- Todo campo é obrigatório até você dizer optional ou nullable.
- unique e exists consultam o banco.
- Objetos e listas se combinam em qualquer profundidade.
- Infer dá o tipo TypeScript de graça.

## regras-proprias-no-vinejs
- vine.createRule transforma uma função em regra reutilizável.
- A regra avisa o erro com field.report e um código seu.
- Regras podem ser assíncronas e consultar o banco.
- Mensagens em português ficam em start/validator.ts.
- Uma mensagem boa diz o que fazer, e não só o que falhou.

## configuracao-no-adonis
- A pasta config guarda os ajustes; o .env guarda segredos e o que muda por ambiente.
- start/env.ts diz quais variáveis existem e de que tipo.
- Variável faltando ou errada impede a aplicação de ligar.
- Segredos usam Env.schema.secret e saem escondidos nos logs.
- O .env nunca vai para o Git; o .env.example vai.

## lucid-no-adonis
- Lucid é o ORM oficial do Adonis, feito em cima do Knex.
- Migration cria a tabela; model representa a linha; o banco segue sendo SQL.
- Funciona com SQLite, PostgreSQL, MySQL, MariaDB, SQL Server e libSQL.
- O serviço db faz consultas sem model, e rawQuery aceita SQL puro.
- Valor vindo de fora vai sempre separado do texto do SQL.

## migrations-no-adonis
- Migration é um arquivo que muda a estrutura do banco.
- up faz a mudança; down desfaz.
- migration:run aplica só as que faltam, em ordem.
- Depois de cada mudança, o Adonis gera de novo o database/schema.ts.
- Migration que já foi para produção não se edita: cria-se outra.

## models-do-lucid
- O model herda as colunas da classe gerada em database/schema.ts.
- Cada objeto do model é uma linha da tabela.
- Getters e métodos seus ficam ali, perto dos dados.
- Para mudar o tipo de uma coluna, declare de novo no model ou use schema_rules.
- O nome da tabela vem do nome da classe, no plural em inglês.

## crud-no-lucid
- create grava e devolve o objeto já com id.
- find devolve null; findOrFail lança um erro que vira 404.
- Editar é buscar, mudar com merge e chamar save.
- O save só envia ao banco o que mudou.
- Editar em massa pela query não roda os hooks do model.

## query-builder-do-lucid
- query começa a montar; await é o que envia ao banco.
- Vários where se somam com E; orWhere é OU.
- Agrupe um OU dentro de uma função para não furar os outros filtros.
- if aplica um filtro só quando ele foi informado.
- toQuery mostra o SQL para você conferir.

## paginacao-no-lucid
- paginate recebe o número da página e o tamanho dela.
- Ele faz duas consultas: uma conta, outra traz as linhas.
- O resultado traz meta, com total e última página, e data.
- Sem orderBy, a mesma linha pode aparecer em duas páginas.
- Em listas muito longas, prefira continuar a partir do último id.

## relacoes-no-lucid
- A chave estrangeira mora na tabela do lado muitos.
- belongsTo é usado no model que guarda a chave; hasMany, no outro.
- related faz consultas e cria registros já ligados.
- Declarar a relação não traz nada do banco: é preciso pedir.
- hasOne é o hasMany de um só.

## muitos-para-muitos-no-lucid
- A relação muitos para muitos usa uma terceira tabela, a pivô.
- Cada linha da pivô é um par, e pode ter colunas próprias.
- attach liga, detach desliga, sync deixa igual à lista.
- attach não confere repetidos; sync confere.
- Os dados da pivô chegam em $extras, com o prefixo pivot_.

## preload-no-lucid
- Buscar a relação dentro de um laço faz uma consulta por item.
- preload busca todas de uma vez, com um único IN.
- Preloads se encaixam e aceitam filtros.
- withCount conta sem trazer as linhas.
- Para achar o problema, ligue o debug e conte as consultas.

## escopos-e-hooks-do-lucid
- Escopo é um pedaço de consulta com nome, chamado quando você quer.
- Hook roda sozinho antes ou depois de salvar, buscar ou apagar.
- Confira $dirty antes de mexer numa coluna dentro do hook.
- Operações em massa pela query não disparam hooks.
- Trabalho com o mundo de fora pede evento ou fila, e não hook.

## transacoes-no-lucid
- Dentro da transação, ou tudo é gravado, ou nada é.
- Um erro lançado lá dentro desfaz o que já foi feito.
- Toda consulta precisa usar o cliente da transação.
- Conferir e gravar no mesmo bloco, com trava, evita a reserva dupla.
- E-mail e cobrança ficam fora, depois do commit.

## factories-e-seeders-no-adonis
- Factory é uma receita que fabrica quantos registros você quiser.
- Seeder é um arquivo que põe dados no banco com db:seed.
- Estados dão nome às variações, como lotado ou desativado.
- Rodar o seeder duas vezes duplica, a menos que você use updateOrCreate.
- Limite cada seeder ao ambiente certo.

## transformers-no-adonis
- Um transformer lista os campos que podem sair.
- O mesmo serve para um objeto, uma lista ou uma página.
- Variantes dão formatos diferentes para a mesma coisa.
- Ele não consulta o banco: carregue as relações antes.
- Os tipos gerados vão prontos para o front-end.

## api-rest-no-adonis
- Uma API REST usa endereços para as coisas e métodos para as ações.
- Um controller com cinco métodos cobre o ciclo de um recurso.
- Cada método segue a mesma ordem: validar, agir, responder.
- Leitura é pública; escrita exige login e permissão.
- 201 ao criar, 204 ao apagar, 404 e 422 saem sozinhos.

## cliente-tipado-do-adonis
- Tuyau é o cliente HTTP oficial com tipos de ponta a ponta.
- O Adonis lê as rotas e gera um registro em .adonisjs/client.
- O corpo vem do validador; a resposta, do que o controller devolve.
- Mudou o servidor? O front-end deixa de compilar onde quebrou.
- Os tipos somem no navegador: a validação no servidor continua obrigatória.

## edge-no-adonis
- Edge é o motor de páginas oficial do Adonis.
- Chaves duplas mostram um valor já protegido contra código malicioso.
- Linhas com arroba são comandos: if, each, let, include.
- view.render escolhe a página e passa os dados.
- CSS e JavaScript entram pelo Vite, com a marca vite.

## componentes-do-edge
- Todo arquivo em resources/views/components vira um comando com arroba.
- Props são os valores que você passa.
- Slots são os espaços que quem usa preenche.
- Um layout é um componente que envolve a página inteira.
- Com exclamação, o componente não tem conteúdo nem precisa de end.

## sessao-no-adonis
- O HTTP não lembra de nada; a sessão resolve isso com um cookie.
- session.put guarda, get lê, forget apaga.
- Mensagem flash vive só até o próximo pedido.
- Os cookies do Adonis são assinados: se mexerem, ele ignora.
- No kit, os dados vão cifrados no próprio cookie, com limite de 4 KB.

## formularios-no-adonis
- Todo formulário que muda algo leva o csrfField.
- Se a validação falha, o Adonis volta à página com os erros e os valores.
- old recupera o que foi digitado; inputError mostra a mensagem.
- Depois de gravar, redirecione: assim o F5 não envia de novo.
- PUT e DELETE vão por POST, com _method no endereço.

## inertia-no-adonis
- O controller devolve uma página e os dados dela, e o Inertia faz a ponte.
- Não há API para escrever, nem rotas repetidas no navegador.
- A primeira visita traz HTML; as seguintes trazem só JSON.
- Link e Form usam o nome das rotas do Adonis, com tipos.
- Dados comuns a todas as telas ficam no middleware do Inertia.

## autenticacao-no-adonis
- Autenticação responde quem é você; autorização responde o que você pode.
- Um guard é a forma de reconhecer a pessoa em cada pedido.
- Site usa sessão; aplicativo e API de terceiros usam token.
- verifyCredentials confere e-mail e senha com segurança.
- O usuário logado fica em ctx.auth.user.

## login-com-sessao-no-adonis
- login grava o id do usuário na sessão e troca o número dela.
- O middleware auth barra quem não entrou; o guest barra quem já entrou.
- toIntended devolve a pessoa à página que ela queria.
- Lembrar de mim usa um segundo cookie, de vida longa.
- Limite as tentativas, ou alguém testa senhas a noite toda.

## tokens-de-acesso-no-adonis
- O token vai no cabeçalho Authorization de cada pedido.
- O banco guarda só o hash; o valor aparece uma única vez.
- Habilidades limitam o que cada token pode fazer.
- Apagar a linha cancela o token na hora.
- O Adonis usa tokens opacos, e não JWT.

## login-social-no-adonis
- Ally cuida da conversa com Google, GitHub, Discord e outros.
- São duas rotas: a que manda para lá e a que recebe de volta.
- Ele entrega os dados da pessoa; criar o usuário é com você.
- Só confie no e-mail se ele vier como verificado.
- O endereço de volta precisa ser igual ao cadastrado no provedor.

## bouncer-no-adonis
- Uma ability é uma função que responde pode ou não pode.
- bouncer.authorize barra com 403; allows e denies só respondem.
- O usuário logado entra sozinho como primeiro argumento.
- Sem login, a resposta é não, a menos que você diga o contrário.
- Esconder o botão não protege: a regra vale no servidor.

## policies-do-adonis
- Uma policy é uma classe com um método para cada ação.
- bouncer.with escolhe a policy; o resto é igual às abilities.
- before roda antes de todas e pode liberar a gerência.
- Só devolva undefined no before quando quiser seguir para a regra.
- Mande a resposta das regras para a tela, em vez de copiá-las lá.

## hash-e-criptografia-no-adonis
- Hash não tem volta: serve para senhas.
- Criptografia tem volta, para quem tem a chave.
- Assinatura não esconde: só mostra se alguém mexeu.
- O propósito impede que um código sirva em outro lugar.
- Trocar a APP_KEY sem guardar a antiga perde os dados.

## shield-no-adonis
- CSRF é um site alheio mandando um formulário no seu nome.
- O Shield exige um código que só a sua página conhece.
- CSP diz de onde a página pode carregar scripts.
- Os outros cabeçalhos evitam molduras, http e adivinhação de tipo.
- API que usa só token não precisa de CSRF.

## cors-no-adonis
- Quem bloqueia é o navegador, e não o servidor.
- O servidor só diz quais origens têm permissão.
- Origem é protocolo, domínio e porta, juntos.
- Libere os seus endereços, e não todos.
- CORS não protege a API de um programa.

## limite-de-requisicoes-no-adonis
- O pacote oficial é o adonisjs/limiter.
- Um limite tem quantidade, tempo e chave de quem conta.
- Quem passa recebe 429 e o tempo de espera.
- No login, conte só os erros, com penalize.
- Com mais de um processo, o contador precisa ser compartilhado.

## erros-no-adonis
- Lance o erro onde ele acontece; o handler responde.
- O handler tem duas tarefas: handle responde, report anota.
- Exceção própria dá nome, status e código ao problema.
- Em desenvolvimento, o Youch mostra tudo; em produção, nada disso.
- Na API, a mensagem do erro 500 chega ao cliente, se você não mudar.

## logs-no-adonis
- Use ctx.logger dentro de um pedido: ele anota o número do pedido.
- Dados vão em um objeto; a frase vem depois.
- O nível diz a gravidade e filtra o que aparece.
- Em produção, cada linha é um JSON na saída padrão.
- Senha e token nunca entram no log.

## health-checks-no-adonis
- Vivo e pronto são perguntas diferentes, com rotas diferentes.
- Se não está vivo, a hospedagem reinicia.
- Se não está pronto, ela só para de mandar gente.
- A rota de vivo não consulta o banco.
- Dá para criar a sua própria verificação.

## upload-no-adonis
- O arquivo chega em uma pasta temporária, e não na memória.
- Valide tamanho e extensão com vine.file.
- O Adonis lê o começo do arquivo para saber o tipo real.
- Nunca use o nome que veio do usuário.
- moveToDisk leva o arquivo para o lugar definitivo.

## drive-no-adonis
- O código fala com um disco, sem saber onde ele fica.
- Local em desenvolvimento, S3 ou parecido em produção.
- Arquivo público tem endereço fixo.
- Arquivo privado sai por endereço assinado, com prazo.
- Disco de servidor em contêiner some a cada publicação.

## email-no-adonis
- O pacote oficial é o adonisjs/mail.
- O mailer é o serviço que leva: SMTP, Resend, SES, Mailgun.
- Uma classe guarda o assunto, o destino e o texto de cada e-mail.
- sendLater não faz o usuário esperar, mas vive na memória.
- Em produção, ligue o envio a uma fila.

## eventos-no-adonis
- Quem anuncia não sabe quem escuta.
- Um evento é um fato no passado: reserva criada.
- Listeners são as classes que reagem.
- Tudo roda na memória do mesmo processo.
- O que não pode se perder vai para uma fila.

## filas-no-adonis
- Um job é um trabalho anotado para depois.
- O worker é outro processo, que pega os jobs e faz.
- Se falhar, ele tenta de novo, com um intervalo.
- O pacote oficial é novo e ainda muda.
- O job pode rodar duas vezes: prepare-se para isso.

## tarefas-agendadas-no-adonis
- O agendador oficial vem junto com o pacote de filas.
- Você declara os horários em start/scheduler.ts.
- Quem dispara é o worker: sem ele, nada roda.
- Diga sempre o fuso horário.
- Com cron do sistema, chame um comando Ace.

## cache-no-adonis
- getOrSet busca no cache e só calcula se faltar.
- Todo item tem um prazo, o ttl.
- Etiquetas apagam vários itens de uma vez.
- O grace serve o dado velho quando o banco falha.
- Guarde dados simples, e não models.

## redis-no-adonis
- O pacote de Redis é uma camada fina sobre o ioredis.
- Sessão, cache, fila e limite podem usar a mesma conexão.
- Uma trava garante um de cada vez, entre vários processos.
- Toda trava tem prazo, para não ficar presa.
- Sem Redis, a trava funciona no banco que você já tem.

## tempo-real-no-adonis
- O Transmit usa SSE: um fio aberto do servidor para a tela.
- O fio só vai em uma direção.
- A tela assina canais; o servidor fala neles.
- Sem authorize, qualquer um escuta o canal.
- Com vários servidores, é preciso um transporte, como o Redis.

## i18n-no-adonis
- Os textos ficam em arquivos, um por idioma.
- O código usa a chave, e não a frase.
- O idioma vem do cabeçalho que o navegador manda.
- O ICU cuida do plural.
- As mensagens de validação também podem ser traduzidas.

## testes-no-adonis
- O Japa é o corredor de testes oficial, e já vem no kit.
- Um teste prepara, faz e confere.
- As suítes separam os rápidos dos lentos.
- O modo watch repete a cada vez que você salva.
- Teste as regras, e não o framework.

## testes-http-no-adonis
- O cliente do Japa faz pedidos reais ao seu servidor.
- Chame a rota pelo nome ou pelo endereço.
- loginAs entra como alguém, sem passar pelo login.
- Teste também quem não pode.
- Confira a resposta e o efeito.

## testes-com-banco-no-adonis
- Os testes usam um banco só deles.
- A transação global desfaz tudo no fim de cada teste.
- Factories criam só os dados que o teste precisa.
- dbAssertions confere o que ficou na tabela.
- Use o mesmo tipo de banco da produção.

## fakes-no-adonis
- Um fake toma o lugar do serviço real durante o teste.
- E-mail, eventos, arquivos e filas já têm o seu.
- A palavra using desfaz o fake sozinha no fim.
- Para as suas classes, use o swap.
- Não troque por fake o que você quer testar.

## testes-de-navegador-no-adonis
- O teste abre um navegador real, com o Playwright.
- Ache os elementos pelo que a pessoa lê na tela.
- O teste espera sozinho a página responder.
- São lentos: poucos, e nos caminhos mais importantes.
- Quando falha, um rastro mostra cada passo.

## injecao-de-dependencia-no-adonis
- Dependência é o que uma classe precisa para trabalhar.
- Com inject, você declara no construtor e recebe pronto.
- O contêiner monta a cadeia inteira de dependências.
- import type apaga a classe, e a injeção falha.
- Os serviços que você importa também saem do contêiner.

## providers-do-adonis
- Um provider prepara algo para o sistema inteiro usar.
- Todo pacote oficial chega por um provider.
- register só registra; boot já pode usar os outros.
- singleton cria um só; bind cria um a cada pedido.
- A maioria dos projetos precisa de um ou nenhum.

## ciclo-de-vida-do-adonis
- São quatro fases: boot, warmup, start e término.
- Os arquivos de start/ são lidos no aquecimento.
- O servidor só abre a porta depois de tudo pronto.
- Ao receber SIGTERM, ele termina os pedidos e sai.
- O que você abriu, você fecha no shutdown.

## comandos-ace-proprios
- Um comando é uma classe em commands/.
- startApp true dá acesso ao banco e aos serviços.
- args são posicionais; flags têm nome e são opcionais.
- Ele aparece sozinho no node ace, com ajuda.
- O código de saída diz às máquinas se deu certo.

## deploy-do-adonis
- node ace build cria uma pasta que roda sozinha.
- O build usa todas as dependências; a produção, só as necessárias.
- O .env não vai junto: a hospedagem fornece as variáveis.
- Rode as migrations antes de ligar a versão nova.
- Atrás de um proxy, ajuste trustProxy e keepAliveTimeout.

## desempenho-no-adonis
- Meça antes de mudar qualquer coisa.
- Quase sempre a demora está no banco.
- Conte as consultas: N+1 é o suspeito número um.
- Conta pesada no processo para todo mundo.
- Trocar de framework raramente resolve.

## migrar-do-adonis-6
- A versão 7 pede Node 24 ou mais novo.
- As rotas, os controllers e os models continuam como estavam.
- Sem o driver legacy, os dados criptografados não abrem.
- O código gerado em .adonisjs é a grande novidade.
- Da 5, passe antes pela 6.

## erros-comuns-no-adonis
- Leia a primeira linha do erro e o primeiro arquivo seu.
- Resposta vazia quase sempre é um await que faltou.
- Cannot GET é rota; Row not found é dado.
- Erro no contêiner costuma ser um import type.
- Mudou algo e nada mudou? Reinicie e rode o codegen.

## projeto-reservas-da-pousada-com-adonis
- Quatro rotas: ver quartos livres, reservar, listar e cancelar.
- O cadastro e o login já vêm no kit de API.
- A regra da reserva mora em um serviço, e não no controller.
- A conferência e a gravação acontecem na mesma transação.
- Cada pessoa só vê e cancela o que é dela.

## projeto-reservas-da-pousada-testes-e-deploy
- Os testes contam as regras da pousada, uma por uma.
- Um deles manda dois pedidos ao mesmo tempo.
- O banco do teste é separado e esvaziado a cada caso.
- A integração contínua roda tudo a cada envio.
- Antes de publicar, uma lista curta de conferência.

## cheat-sheet-do-adonis
- Tudo aqui vale para o AdonisJS 7.
- Cada título leva para a página que explica o assunto.
- As tabelas servem para consulta rápida.
- O banco de dados tem a sua própria cola, a do Lucid.

## cheat-sheet-do-lucid
- Tudo aqui vale para o Lucid 22, o que vem com o AdonisJS 7.
- A migration cria a tabela, e o schema gerado cria as colunas do model.
- No model, os nomes são em camelCase. No banco, em snake_case.
- Cada título leva para a página que explica o assunto.

## clinicas-com-adonis
- Muitas clínicas usam o mesmo programa e o mesmo banco, e cada uma só enxerga o que é seu.
- Cinco perigos guiam o desenho: vazamento, choque de horário, lembrete perdido, vizinho barulhento e servidor travado.
- As regras ficam no centro, sem conhecer o Adonis nem o banco.
- O relatório de um ano inteiro roda ao lado, enquanto a recepção continua trabalhando.

## clinicas-com-adonis-arquitetura
- Uma porta é uma classe abstrata que diz o que precisa existir, sem dizer como.
- O provider é o único lugar que sabe qual peça atende cada porta.
- Um erro de regra não conhece HTTP. O tratador de erros traduz motivo em código de resposta.
- Um teste lê os arquivos e acusa quem importou o que não devia.

## clinicas-com-adonis-isolamento
- A clínica vem do token de quem entrou, e nunca de um campo enviado pelo navegador.
- O model filtra toda busca pela clínica do contexto. Sem contexto, ele dá erro.
- Um “ou” solto escapa do filtro. Nós vimos vazar, e agora ele é proibido.
- A chave estrangeira de duas colunas impede ligar uma consulta ao pet do vizinho.
- Um teste percorre as rotas com o token de outra clínica e espera 404 em todas.

## clinicas-com-adonis-agenda
- Uma consulta de 45 minutos às 14:30 ocupa os quartos 58, 59 e 60 do dia.
- A chave primária por clínica, veterinário, dia e quarto torna o choque impossível.
- Consulta, horários, lembrete e auditoria são gravados juntos, ou nada é.
- Gatilhos do banco impedem mudar ou apagar uma anotação da auditoria.

## clinicas-com-adonis-lembretes
- O lembrete é uma linha gravada na mesma transação da consulta. Cancelou uma, cancelou o outro.
- Pegar um lote e marcá-lo como “em viagem” é um comando só, então dois carteiros não se atrapalham.
- Se o carteiro morre no caminho, o lembrete volta para a fila em dois minutos.
- A fila serve até cinco de cada clínica por volta, e a pequena não espera a grande.

## clinicas-com-adonis-relatorio
- O Node atende todos em uma linha de trabalho só. Uma conta longa ali para todo mundo.
- O pedido vira uma linha no banco, e a resposta sai com o número para acompanhar.
- O ajudante lê uma consulta por vez e grava o arquivo aos pedaços.
- Há no máximo dois relatórios por vez, e um por clínica.
- Se o ajudante quebra, só aquele relatório falha.

## clinicas-com-adonis-desempenho
- Direto na rota, o relatório parou o servidor por 651 ms. Na oficina, a maior parada foi de 19 ms.
- O relatório em si demorou mais: 2,8 segundos, contra 0,7.
- Para uma clínica pequena, a oficina quase não ajuda, e o relatório também demora mais.
- Uma parada rara de 200 ms veio de onde ninguém olhava: o registro de último uso do token.

## clinicas-com-adonis-testes-e-entrega
- O teste de isolamento pergunta ao roteador quais rotas existem. Rota nova entra na lista sozinha.
- Quarenta pedidos ao mesmo tempo, uma consulta marcada.
- Um teste guarda o jeito errado, para lembrar por que a trava existe.
- Cada teste cria a própria clínica, então o banco não precisa ser limpo.
