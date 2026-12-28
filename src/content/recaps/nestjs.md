## introducao-ao-nestjs
- É um framework de Node.js com arquitetura pronta: modules, controllers, providers, injeção de dependência e decorators.
- Brilha em APIs médias e grandes, com times que precisam de padrão. Para algo minúsculo, pode ser demais.
- CJS é o formato antigo de módulos, e ESM, o atual. Os pacotes do Nest 12 são ESM e funcionam nos dois.

## modulos-do-nestjs
- O controller recebe, o service decide, o repository guarda, e o module junta tudo.
- Um módulo só enxerga o que o outro coloca em `exports`. Exporte contrato, não detalhes.
- Controller magro: sem regra de negócio nem acesso ao banco.

## injecao-de-dependencia
- Você declara o que precisa, e o Nest cria e entrega.
- O Nest procura por token. Interface some na execução, então use uma classe, `symbol` ou `string`.
- O escopo padrão é uma instância para todos. `REQUEST` cria uma por requisição e contagia quem depende dela.

## lifecycle-das-requisicoes
- A ordem é: middlewares, guards, interceptors, pipes, controller, service, interceptors de novo e resposta.
- Os exception filters só entram se algo der errado no caminho.
- Cada etapa tem uma função. Saber a ordem diz onde pôr cada código.

## controladores-do-nestjs
- `@Param()` lê a URL, `@Query()` lê filtros e paginação, e `@Body()` lê os dados enviados.
- Parâmetros de rota chegam como texto. Converta com `ParseIntPipe`.
- `PUT` substitui o recurso inteiro, e `PATCH` muda só alguns campos.

## pipes-do-nestjs
- Transformam ou validam os argumentos antes de o método rodar.
- Se um pipe lança erro, o controller nem é chamado, e o cliente recebe 400.
- Com `whitelist: true`, campos que não estão no DTO são descartados.

## guards-do-nestjs
- Decidem se a requisição passa, pelo `canActivate`: `true` segue, `false` responde 403.
- 401 é “não sei quem é você”. 403 é “sei quem é, mas não pode”.
- Um decorator marca as roles, e o guard as lê com o `Reflector`.

## interceptors-do-nestjs
- Embrulham a rota: rodam antes e depois do método.
- Servem para padronizar a resposta, medir o tempo, limitar a espera e usar cache.
- O timeout libera o cliente, mas não interrompe a consulta que já começou.

## filters-do-nestjs
- Transformam exceções em respostas de erro com um formato só.
- O Nest procura o filtro da rota, depois o do controller e, por último, o global. Só um trata o erro.
- Não deixe o erro interno chegar ao cliente: registre no log e responda com uma mensagem segura.

## middlewares-do-nestjs
- Rodam antes de tudo, com acesso a `req`, `res` e `next()`.
- Sem chamar `next()` nem responder, a requisição fica pendurada.
- São ligados no módulo, e não por decorator.

## lifecycle-hooks-do-nestjs
- `onModuleInit` prepara o próprio módulo. `onApplicationBootstrap` roda com todos os módulos prontos.
- No desligamento, feche as conexões com calma. Para isso, ligue `enableShutdownHooks()`.
- Os hooks não funcionam em providers `REQUEST`.

## validacao-com-dto
- O DTO é o contrato: diz o que a rota aceita, com quais regras.
- `class-validator` valida, `class-transformer` converte, e o `ValidationPipe` junta os dois.
- Use `whitelist`, `forbidNonWhitelisted` e `transform`. Converter não é validar: `abc` vira `NaN`.

## versionamento-no-nestjs
- Serve para mudar o contrato sem quebrar clientes antigos.
- A versão pode ir na URL, em um header ou no `Accept`. Na dúvida, use a URL.
- Dá para versionar o controller, uma rota só ou atender várias versões com o mesmo código.

## swagger-no-nestjs
- Gera a documentação OpenAPI a partir dos controllers e DTOs.
- Sem `@ApiProperty()` ou o plugin da CLI, o schema aparece vazio.
- Dê exemplos realistas e proteja `/docs` em produção: os guards não valem para ela.

## serialization-no-nestjs
- Decide quais campos saem na resposta, com `@Exclude()` e `@Expose()`.
- Prefira a lista de permitidos: uma coluna nova não vaza sozinha.
- Não devolva a entity direto, e lembre que grupo de campos não é permissão.

## paginacao-ordenacao-e-filtros-no-nestjs
- Offset pula N itens e é simples. Cursor continua do último item e aguenta listas enormes.
- Limite sempre o `limit`, e inclua o `id` no fim da ordenação para desempatar.
- Nome de coluna vem de uma lista permitida, nunca direto do cliente.

## tratamento-de-erros-no-nestjs
- O domínio diz o que deu errado. Só a borda HTTP escolhe o status.
- Use o formato `application/problem+json`, com um `code` que o front-end possa conferir.
- Não responda 200 com `success: false` nem mostre o erro do banco.

## upload-de-arquivos-no-nestjs
- O Multer lê o arquivo. Use `limits` para cortar no meio o que passar do tamanho.
- Confira o conteúdo, e não a extensão nem o `mimetype`. E gere o seu próprio nome.
- Arquivo grande vai direto ao storage, com uma URL pré-assinada.

## cors-helmet-rate-limit-e-compression
- CORS diz quais sites podem ler a resposta. Não é autenticação: só o navegador respeita.
- Os cabeçalhos do Helmet protegem o navegador, e o rate limit segura robôs e força bruta.
- Deixe a compressão no proxy, se houver um, e configure o `trust proxy`.

## cookies-sessions-e-csrf
- O navegador devolve o cookie sozinho. A sessão guarda os dados no servidor.
- Use `httpOnly`, `secure` e `sameSite`, e um `store` de verdade em produção.
- A proteção contra CSRF é para quem autentica por cookie. Nunca mude dados em um `GET`.

## typeorm-no-nestjs
- Liga classes a tabelas. `forRootAsync` abre a conexão, e `forFeature` libera os repositórios em cada módulo.
- Em produção, o banco muda por migrations, e não por `synchronize`. Dentro da transação, use só o `manager` dela.
- Relação `eager` e lazy geram consultas demais. `@VersionColumn` sozinha não impede uma gravação de apagar a outra.

## prisma-no-nestjs
- O `schema.prisma` descreve as tabelas e gera um client tipado.
- `migrate dev` é só na sua máquina. Em produção, use `migrate deploy`. Depois de mudar o schema, rode `generate`.
- Na transação interativa, use o `tx`, e não `this.prisma`. O erro `P2002` é valor repetido: responda 409.

## mongoose-no-nestjs
- Dá forma e validação aos documentos do MongoDB.
- `lean()` devolve um objeto comum e é mais leve. Use em leituras.
- Prefira `$inc` e `$push` a ler, mudar e salvar. E `unique` cria um índice: não é validação.

## performance-de-consultas-no-nestjs
- Rápida é a consulta que lê pouco. Meça primeiro, com o log de consultas lentas e o `EXPLAIN`.
- Crie índice para `WHERE`, `JOIN` e ordenação, e traga só as colunas necessárias.
- Consulta dentro de laço é N+1. Em listas grandes, pagine por cursor.

## validacao-no-dominio
- O DTO confere a entrada da API. O domínio garante a regra, venha o dado de onde vier.
- Um value object se valida ao nascer e não muda depois.
- A entidade muda por ações com nome, como `pay()`, e não por setters. O que é único, o banco garante.

## multi-tenancy-no-nestjs
- Header e subdomínio só dizem qual tenant foi pedido. Confira se o usuário pertence a ele.
- O `AsyncLocalStorage` leva o tenant pela requisição. Filtre em um lugar só, com o RLS como segunda tranca.
- Cache, fila e `UNIQUE` também precisam do tenant.

## cache-no-nestjs
- Cache-aside: procura no cache e, se não achar, busca no banco e guarda.
- Defina sempre um `ttl`, em milissegundos, e apague a chave depois do commit.
- Nunca use o cache de rota inteira onde há dados do usuário. E a API precisa funcionar com o Redis fora do ar.

## armazenamento-de-arquivos-no-nestjs
- O banco guarda a chave do arquivo, e o storage guarda o arquivo.
- A URL pré-assinada libera um arquivo por poucos minutos. Não a grave no banco, porque ela expira.
- Separe o público do privado em buckets diferentes.

## autenticacao-no-nestjs
- Responde “quem é você?”. O access token é curto, e o refresh token o renova.
- O refresh serve uma vez só. Se um já usado voltar, cancele a família inteira.
- JWT é assinado, não é secreto, e vale até expirar. Para um site comum, a session costuma ser mais simples.

## autorizacao-no-nestjs
- Responde “você pode fazer isto, neste recurso?”. RBAC olha o cargo, e ABAC olha também o contexto.
- O erro mais comum é conferir o login e não o dono: basta trocar o id na URL.
- Negue por padrão, deixe a regra perto do recurso e teste o acesso do vizinho.

## gestao-de-segredos-no-nestjs
- Segredo não fica no código, no Git, na imagem nem no log. Use um cofre, com a identidade da aplicação.
- Carregue tudo na partida. Se faltar algum, a aplicação não sobe.
- Vazou? Troque primeiro e investigue depois. Apagar o commit não resolve.

## owasp-para-apis
- Tudo o que vem de fora é suspeito, até a resposta de outra API.
- Consulta sempre com parâmetros, URL de usuário só de uma lista permitida e template sem texto cru.
- Os riscos do topo da lista são de acesso: ver o dado de outro, login fraco e campo que não devia sair.

## auditoria-no-nestjs
- Registra quem fez o quê, quando, em qual recurso e com qual resultado.
- Grave na mesma transação da ação, e tire da aplicação a permissão de alterar a trilha.
- Nunca registre senha, token ou cartão.

## rate-limiting-e-protecao-contra-bots
- Conte por IP nas rotas públicas e por usuário nas demais. No login, junte conta e IP.
- Com várias réplicas, a contagem fica no Redis.
- Contra robôs pacientes, use camadas e só peça o desafio quando desconfiar. Responda 429 com o tempo de espera.

## observabilidade-de-seguranca
- Log em JSON, com mensagem fixa e dados em campos, dá para contar e alertar.
- Um id por requisição liga todas as linhas da mesma história.
- Alerta bom é raro e diz o que fazer. Segredo e dado pessoal não entram no log.

## eventos-de-dominio-no-nestjs
- Um evento avisa que algo já aconteceu, como `order.paid`, e quem se interessa escuta.
- O EventEmitter vive na memória: se o processo cai, o aviso some.
- O que não pode se perder vai para o outbox, na mesma transação do dado. Emita só depois do commit.

## agendamento-no-nestjs
- `@Cron()` roda um método em um horário. Informe o `timeZone`.
- Cada réplica tem o seu agendador. Para rodar uma vez só, use trava, eleição de líder, fila ou um agendador externo.
- Escreva a tarefa para resolver tudo o que está pendente, e não “o de ontem”.

## webhooks-no-nestjs
- Outro sistema avisa a sua API. Como a URL é pública, confira a assinatura HMAC sobre o corpo original.
- Recuse avisos antigos e guarde o id na mesma transação, porque o mesmo aviso pode chegar de novo.
- Não confie na ordem, e responda 2xx só quando estiver tudo certo.

## clientes-http-no-nestjs
- Toda chamada externa precisa de timeout. Por padrão, não há nenhum.
- Repita só falha passageira, como 503, com espera crescente e jitter, e em uma camada só.
- O circuit breaker para de insistir em quem caiu. Use um por dependência.

## sse-no-nestjs
- É uma resposta HTTP que não termina: o servidor envia avisos ao navegador, em mão única.
- Guarde a notificação no banco e use o Redis só para avisar que há novidade. Assim, nada se perde na reconexão.
- Filtre por usuário, não ponha o token na URL e feche as conexões no deploy.

## clean-architecture-no-nestjs
- As regras não dependem do banco, do HTTP nem do Nest. São eles que dependem das regras.
- O que vale é a direção dos imports, e não o nome das pastas.
- Um módulo não lê a tabela do outro. Em um cadastro simples, service com repositório basta.

## cqrs-no-nestjs
- O command muda dados e aplica regras. A query só lê.
- É uma escala: pare no primeiro degrau que resolve o problema.
- O bus é uma chamada dentro do processo, e não uma fila. O `EventBus` também vive na memória.

## transaction-boundary-e-consistencia
- Pergunte: se isto valer e aquilo não, o dado está errado ou só atrasado?
- Errado vai na mesma transação. Atrasado pode ser depois.
- A linha pertence ao caso de uso. Mantenha-a curta e sem chamada externa dentro.

## outbox-e-inbox
- O outbox grava a mensagem junto com o dado, para não perder. O inbox grava o id recebido junto com o efeito, para não repetir.
- Vários publicadores dividem as linhas com `FOR UPDATE SKIP LOCKED`.
- Alerte pela idade da linha pendente mais velha, e separe a mensagem com defeito.

## idempotencia-end-to-end
- Repetir a operação não muda o resultado, do clique até o último sistema.
- A chave nasce uma vez, no início, e viaja até o fim. Nunca a crie dentro do retry.
- Quem decide é a chave única no banco, e não um `if`.

## sagas
- Uma operação passa por vários serviços, e uma falha é compensada com outra ação, como um reembolso.
- Na orchestration, um coordenador conduz. Na choreography, cada serviço reage a eventos.
- Guarde o progresso no banco e deixe para o fim o que não tem volta. Se cabe em um banco só, use uma transação.

## anti-corruption-layer
- Uma camada traduz o formato do outro sistema para o seu.
- O contrato nasce da sua necessidade: `charge(orderId, amountCents)`, e não uma cópia da API deles.
- Status desconhecido precisa falhar, e a resposta original fica guardada.

## profiling-no-nestjs
- Meça antes de mudar, com volume e carga parecidos com os reais.
- O Node roda o seu código em uma thread: uma função pesada para todas as requisições.
- No flame graph, a largura é o tempo. Primeiro tente não fazer, depois fazer melhor, depois mandar para uma fila.

## memory-leaks
- É memória que ninguém usa e que alguém ainda segura. Ela sobe e não volta quando a carga passa.
- Suspeitos comuns: `Map` sem limite, listener esquecido e promise que nunca responde.
- Compare dois heap snapshots e siga os retainers. Aumentar a memória só adia.

## backpressure
- É o recado “mais devagar”. Sem ele, o excesso se acumula até transbordar.
- Em exportações, leia aos poucos e no ritmo do cliente. Em filas, limite a concorrência.
- Com a API cheia, recuse cedo com 503 para salvar quem já entrou.

## connection-pooling
- O pool reaproveita conexões. A conta é (pods no pico + pods do deploy) × pool + reserva, abaixo do `max_connections`.
- Mais conexões não é mais velocidade. Comece com 10 e defina um tempo máximo de espera.
- O problema costuma ser quem segura a conexão: consulta lenta ou API externa dentro da transação.

## hot-paths
- Hot path é o que roda em toda requisição. Um milissegundo ali vale muito.
- Em listas, a CPU costuma ir embora preparando a resposta. Primeiro, devolva menos.
- Só mexa no que o profile mostrou, e limite o tamanho do corpo e das listas.

## caching-estrategico
- L1 na memória, com prazo de segundos, e L2 no Redis, com prazo maior.
- Quando um item muito acessado vence, só uma requisição deve buscar. As outras esperam por ela.
- Não guarde falhas, meça a taxa de acerto e teste o sistema com o cache vazio.

## multi-region-e-resiliencia
- Cada falha tem a sua proteção: timeout, retry, circuit breaker, bulkhead, fallback e flag.
- Quem é chamado desiste antes de quem chamou. O bulkhead impede que uma parte consuma tudo.
- RTO é quanto tempo dá para ficar fora, e RPO, quanto dado dá para perder. Antes de outra região, use outra zona.

## feature-flags-e-rollout
- A flag separa publicar de lançar: liga aos poucos e desliga em segundos.
- A decisão é uma conta com o id do usuário, para ele ver sempre a mesma versão.
- Combine antes o que faz voltar, teste os dois caminhos e apague a flag depois. Ela não desfaz o que foi gravado.

## logs-estruturados
- Cada linha é um objeto com campos, que a máquina filtra.
- Um correlation id acompanha a requisição e segue para os outros serviços.
- Registre o erro uma vez, na saída padrão e sem dado pessoal. Contagem é papel da métrica.

## metricas-no-nestjs
- Counter só sobe, gauge sobe e desce, e histograma mostra a distribuição. Prefira percentis à média.
- O id do usuário nunca vira label. Meça também o negócio, como pedidos criados.
- SLI é o que você mede, e SLO é a meta. O que sobra é o error budget.

## tracing-no-nestjs
- Mostra o caminho da requisição, trecho por trecho. Cada trecho é um span.
- Carregue a instrumentação antes de tudo. No Nest 12, controllers e services ainda precisam de spans seus.
- Leve o `traceparent` na mensagem da fila, e envie o último lote ao desligar.

## health-checks
- Liveness pergunta se o processo está vivo e reinicia. Readiness pergunta se ele pode receber tráfego.
- O banco entra no readiness, nunca no liveness.
- A verificação precisa ser leve, sem login e fora da internet.

## alerting
- Alerte pelo sintoma: “3% das compras falham”, e não “CPU em 80%”.
- O burn rate mostra a velocidade com que o error budget está sendo gasto.
- Vigie também o silêncio e o que não rodou. Alerta sem ação deve ser removido.

## runbooks
- É a receita para um problema conhecido, com comandos prontos e o resultado esperado.
- Primeiro pare o estrago: desligue a flag ou volte a versão. Entender vem depois.
- Pergunte o que mudou, anote a linha do tempo e não procure culpados.

## configuracao-por-ambiente
- O código e a imagem são os mesmos. Só a configuração muda.
- Valide ao iniciar, e lembre que o texto `"false"` é verdadeiro.
- Pergunte pelo comportamento, como `cacheEnabled`, e não pelo ambiente. O que é obrigatório não tem valor padrão.

## estrategias-de-deploy
- Rolling troca as réplicas uma a uma, blue/green vira a chave, e canary manda uma parte pequena primeiro.
- O canary precisa comparar as métricas das duas versões.
- O banco não volta: acrescente primeiro, remova dias depois. Migration roda em um passo separado.

## testes-unitarios-no-nestjs
- Provam uma regra em milissegundos, sem banco, rede nem relógio de verdade.
- Use mock só na fronteira, como pagamento e e-mail, e verifique o resultado.
- Teste as bordas: zero, vazio, o último dia e um a mais que o limite.

## testes-de-integracao
- Provam que o código funciona com o banco de verdade, na mesma versão da produção.
- O Testcontainers sobe um banco por suíte. Limpe com `TRUNCATE` entre os testes.
- Conte as consultas para pegar um N+1, e não use `sleep` para esperar.

## testes-e2e
- Entram pela porta da frente e provam que as peças estão ligadas, como um guard esquecido.
- Escreva poucos, para os caminhos que dariam mais prejuízo.
- Monte a mesma aplicação da produção, sem trocar o guard, e feche-a no fim.

## testes-de-contrato
- Verificam se dois sistemas ainda se entendem, sem ligar os dois.
- OpenAPI serve quando você não conhece todos os consumidores. Pact serve entre times que conversam.
- Peça só os campos que você lê. Para mudar, acrescente, espere todos migrarem e só então remova.

## estrategia-de-testes
- Comece pelo que você tem medo de quebrar e use o teste mais barato que prove aquilo.
- Cobertura mostra o que não foi testado. Ela não prova que o resto foi bem testado.
- Teste que às vezes falha perde a confiança. No CI, vá do rápido ao lento, em menos de dez minutos.

## linters-e-formatters
- O Prettier cuida da aparência. O ESLint encontra erros prováveis, como a Promise esquecida.
- O gancho do commit pode ser pulado. Quem garante é o CI.
- Regra que só avisa vira paisagem: ou é erro, ou desligue. Cuidado com `import type` na injeção.

## analise-estatica-e-seguranca
- Olhe cinco lugares: o seu código, as dependências, os segredos, a imagem e a aplicação rodando.
- “O scan passou” quer dizer que ele não achou o que sabe procurar. Plante uma falha e confira.
- Nenhum scan percebe que a rota devolve o pedido de outra empresa. Isso é papel do teste e da revisão.

## decorators-e-metadata
- O decorator só escreve uma etiqueta. Sem um guard ou interceptor que a leia, nada acontece.
- Há os que anotam, os que extraem da requisição e os que compõem vários em um.
- Leia o método e a classe com o `Reflector`, e não ponha regra de negócio no decorator.

## enhancers-avancados
- Guards, interceptors, pipes e filters podem receber opções e usar a injeção.
- Uma mixin é uma função que devolve uma classe configurada.
- Passe a classe, e não `new`. E não guarde estado: a instância é a mesma para todos.

## dynamic-modules
- É um módulo que recebe configuração de quem o importa.
- `forRoot` configura uma vez, `forFeature` acrescenta em cada módulo, e as versões `Async` usam a injeção.
- O `ConfigurableModuleBuilder` escreve a parte repetitiva. Não leia `process.env` lá dentro.

## custom-providers
- Dizem ao container: “quando pedirem isto, entregue aquilo”.
- São quatro formas: `useClass`, `useValue`, `useFactory` e `useExisting`.
- Em “can't resolve dependencies”, o `?` é o que falta. Confira `providers`, `exports` e `imports`.

## discovery-service
- Percorre o container e encontra sozinho tudo o que tem uma etiqueta. É assim que o `@Cron()` funciona.
- Procure uma vez, ao iniciar, em `onModuleInit` ou depois.
- O preço é esconder o caminho: registre no log o que foi achado.

## escopo-de-providers
- O singleton é o padrão e quase sempre o certo. Ele nunca guarda dado do usuário.
- `REQUEST` recria toda a cadeia a cada chamada, e não combina com `@Cron()` nem com `onModuleInit`.
- Para saber quem está pedindo, use um parâmetro ou o `AsyncLocalStorage`.

## testando-modulos-do-nestjs
- `Test.createTestingModule()` monta o container de verdade e deixa trocar peças.
- O teste mais barato só compila o `AppModule` e já pega dependência faltando.
- Troque com `overrideProvider`: registrar de novo não substitui.

## internals-do-nestjs
- O Nest é um container de injeção e um montador de rotas. Quem fala HTTP é o adapter.
- Ao iniciar: monta o grafo, cria as instâncias, registra as rotas, roda os hooks e abre a porta.
- `@Res()` prende você à plataforma e desliga o `return`. O `ExecutionContext` diz se veio de HTTP, fila ou WebSocket.

## entregas-com-nestjs
- Quatro módulos trabalham juntos: pedidos, pagamentos, cozinha e entregadores.
- Cinco perigos guiam o desenho: falha no meio, resposta atrasada, corrida, módulos misturados e tela lenta.
- O cliente recebe a resposta em milissegundos, e o resto acontece depois, por um correio interno.
- Um teste percorre todas as ordens possíveis dos acontecimentos e confere que ninguém paga por pedido cancelado.

## entregas-com-nestjs-fronteiras
- O contrato é um arquivo curto com as mensagens que o módulo aceita e as que ele publica.
- Nenhum módulo exporta serviço, então ninguém consegue injetar a peça do vizinho.
- Cada módulo tem tabelas com o próprio prefixo e não encosta nas outras.
- Um teste lê os arquivos do projeto e falha quando alguém atravessa a fronteira.

## entregas-com-nestjs-saga
- O roteiro é uma tabela pura: situação mais acontecimento resulta na próxima situação e nas ordens.
- Desfazer é uma ação nova, como estornar, porque não existe voltar no tempo entre módulos.
- Um pedido cancelado continua ouvindo: a resposta que chega tarde também precisa ser desfeita.
- O teste monta sozinho todas as ordens possíveis e confere o final de cada uma.

## entregas-com-nestjs-correio
- A mensagem é gravada na mesma transação da mudança que a causou.
- O efeito e a retirada da mensagem também são gravados juntos, então nada acontece duas vezes no banco.
- A conversa com o mundo de fora vem antes da transação, sem segurar o banco.
- Um decorator próprio liga cada método ao tipo de mensagem que ele trata.

## entregas-com-nestjs-cqrs
- O comando muda dados e responde pouco; a consulta lê e não muda nada.
- A tela do cliente fica pronta em uma linha, atualizada na mesma transação do pedido.
- O número do pedido nasce no celular, e por isso tocar duas vezes não cria dois pedidos.
- O controller só traduz HTTP em comando ou consulta.

## entregas-com-nestjs-modulos
- Ocupar uma vaga e conferir se ela existe é o mesmo comando, então não há brecha no meio.
- A maquininha é uma porta com dois métodos, e trocá-la não muda a regra.
- Sem entregador livre, o módulo manda uma mensagem para si mesmo, com hora marcada.
- A cozinha ouve a notícia de que o pedido saiu e libera o fogão sozinha.

## entregas-com-nestjs-desempenho
- Responder antes de cobrar fez a espera cair de cerca de 300 ms para algumas dezenas.
- A vazão subiu porque o correio cuida de 256 conversas ao mesmo tempo, e não só das 100 pessoas na fila.
- Para um pedido sozinho, o tempo até o fim é o mesmo.
- Com a maquininha falhando, a versão da rota deixa clientes cobrados sem pedido.

## entregas-com-nestjs-testes-e-entrega
- O teste da tempestade não prevê o resultado de cada pedido: confere verdades que valem para todos.
- Reabrir o sistema com o mesmo banco prova que nenhuma mensagem se perde.
- Os testes de roteiro e de fronteira rodam em milissegundos e pegam os erros mais caros.
- Antes de ir ao ar, há uma lista com chaves, alertas e mensagens paradas.
