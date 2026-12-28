## o-que-e-graphql
- GraphQL é uma linguagem de consulta e também o motor que executa essas consultas no servidor.
- O cliente descreve o formato da resposta, e ela volta com esse mesmo formato.
- O schema é o contrato: lista tudo o que pode ser pedido, com tipos.
- Não é banco de dados nem ORM. Ele fica na frente dos seus dados.

## por-que-graphql
- Overfetching é receber mais campos do que a tela usa.
- Underfetching é receber de menos e precisar de outra chamada.
- Com GraphQL, cada tela pede o seu formato em uma viagem só.
- O contrato tipado permite autocompletar, validar e gerar código.

## o-que-o-graphql-nao-resolve
- O schema diz o que existe, não quem pode ver.
- Flexibilidade para o cliente vira custo imprevisível para o servidor.
- Transação entre serviços continua difícil: o GraphQL só junta respostas.
- Cache, limites e permissões precisam ser projetados.

## graphql-ou-rest
- No REST, o servidor define o formato. No GraphQL, o cliente escolhe os campos.
- REST aproveita cache HTTP e status. No GraphQL, isso exige trabalho.
- Os dois convivem: GraphQL na frente, REST ou gRPC por trás.
- Escolha pelo problema das telas, não pela moda.

## componentes-do-graphql
- As peças são quatro: schema, resolvers, context e motor de execução.
- Parse confere a sintaxe. Validate confere com o schema. Execute roda os resolvers.
- Erro nas duas primeiras etapas não executa nada: nenhum resolver roda.
- Campos de uma query podem rodar em paralelo.

## schema-do-graphql
- O schema lista os tipos, os campos e as operações da API.
- SDL é a linguagem usada para escrever o schema.
- Query, Mutation e Subscription são as portas de entrada.
- Textos entre aspas antes de um campo viram documentação.

## tipos-do-graphql
- Os tipos prontos são Int, Float, String, Boolean e ID.
- Sem exclamação, o campo pode ser nulo. Esse é o padrão.
- Em listas, a exclamação de dentro fala dos itens, e a de fora, da lista.
- Int tem 32 bits: números maiores precisam de outro tipo.

## scalars-personalizados
- Um scalar próprio dá nome e regra a um valor simples.
- Ele converte na saída e confere na entrada.
- Use para data, URL, e-mail e valores decimais.
- O scalar JSON apaga o contrato: use só quando o formato é mesmo livre.

## modelagem-de-schema
- Separe os tipos de entrada dos tipos de saída.
- Use enum para estados: o contrato mostra todas as opções.
- Interface é para tipos com campos em comum.
- Union é para tipos sem nada em comum, como resultado ou erro.

## boas-praticas-de-schema
- Desenhe a partir do que o cliente precisa, não das tabelas do banco.
- Mantenha um padrão de nomes: tipos em PascalCase e campos em camelCase.
- Ligue objetos em vez de devolver ids soltos.
- Comece com campos que podem ser nulos quando houver dúvida.

## queries-no-graphql
- O conjunto entre chaves é a seleção: diz quais campos voltam.
- Objetos exigem uma seleção. Valores simples não aceitam uma.
- Dê nome às operações: ele aparece em logs, métricas e no cache.
- Aninhar é fácil de escrever e pode ser caro de executar.

## argumentos-e-variaveis
- Qualquer campo pode ter argumentos, não só os de entrada.
- Variáveis separam o texto fixo dos valores que mudam.
- Nunca monte a consulta juntando textos.
- Ofereça poucos filtros claros, em vez de uma linguagem inteira.

## fragments-no-graphql
- Um fragment dá nome a um grupo de campos de um tipo.
- Use os três pontos para incluir o grupo em uma seleção.
- Cada componente pode declarar o fragment com o que ele usa.
- Fragment que inclui a si mesmo é recusado na validação.

## aliases-e-diretivas
- Alias muda o nome do campo na resposta.
- Ele é obrigatório para pedir o mesmo campo com argumentos diferentes.
- @include e @skip ligam e desligam partes com uma variável.
- Muitos aliases em uma consulta também são uma forma de abuso.

## servidor-graphql-no-node
- O mínimo é um schema em texto e um objeto de resolvers.
- startStandaloneServer serve para começar. Com Express, você controla o resto.
- Apollo Server e Yoga executam o mesmo GraphQL: muda o que vem ligado por padrão.
- O Apollo Server 6 pede o graphql 17 e só existe em módulos ES.

## resolvers-do-graphql
- Cada campo tem um resolver: uma função que devolve o valor dele.
- Ele recebe quatro coisas: pai, argumentos, contexto e informações.
- Sem resolver escrito, o motor lê a propriedade de mesmo nome.
- O resolver de um campo só roda se o campo foi pedido.

## context-no-graphql
- O context é criado uma vez por requisição e entregue a todos os resolvers.
- Nele vão usuário, tenant, serviços, loaders e o id da requisição.
- Loaders têm de ser novos a cada requisição.
- Conexões e clientes pesados são criados uma vez, fora dele.

## anti-patterns-em-resolvers
- Esperar um item por vez soma todos os tempos.
- Uma ida ao banco ou à rede por campo cria o N+1.
- Regra de negócio no resolver fica presa ao GraphQL.
- O resolver bom é fino: lê os argumentos, chama um serviço e devolve.

## mutations-no-graphql
- Mutation é um comando: o nome deve dizer a ação.
- Os campos de entrada de uma mutation rodam em série, um depois do outro.
- Série não é transação: o segundo pode falhar com o primeiro já gravado.
- Devolva o objeto alterado, para a tela se atualizar.

## inputs-e-validacao-no-graphql
- Agrupe os dados de uma mutation em um input só dela.
- O motor confere tipos e obrigatórios, e nada mais.
- Formato e regra de negócio são conferidos no seu código.
- Em atualizações, campo ausente e campo nulo significam coisas diferentes.

## retorno-de-mutations
- Devolver só true obriga a tela a buscar tudo de novo.
- Devolva o objeto alterado, com o id.
- Erros previstos podem virar tipos em uma union.
- Uma interface de erro protege o cliente de erros novos.

## idempotencia-em-mutations
- Se a resposta se perde, o cliente não sabe se a ação aconteceu.
- Uma chave criada pelo cliente identifica a intenção.
- O servidor guarda a chave e devolve o mesmo resultado na repetição.
- A trava de verdade é a restrição de unicidade no banco.

## erros-no-graphql
- A resposta pode ter data e errors juntos.
- Consulta inválida volta com status 400 e nenhum resolver roda.
- Falha em um resolver costuma voltar com status 200.
- O código em extensions é o que o cliente deve ler, não a mensagem.

## null-e-non-null-no-graphql
- Um campo com exclamação nunca pode voltar nulo.
- Se ele falha, o objeto em volta vira nulo no lugar dele.
- Se tudo acima também for obrigatório, a resposta inteira vira nula.
- Deixe nulo o que depende de rede ou de outro serviço.

## estrategia-de-erros-no-graphql
- Erro que a pessoa pode corrigir faz parte do contrato.
- Erro inesperado vira log completo e mensagem genérica.
- Padronize os códigos em extensions.
- O Apollo Server não esconde a mensagem original, nem em produção.

## paginacao-offset-no-graphql
- Offset pula uma quantidade de itens e pega os próximos.
- É fácil e permite ir direto para a página 7.
- Um item novo no topo faz a página seguinte repetir.
- Quanto maior o salto, mais linhas o banco lê para jogar fora.

## paginacao-por-cursor
- O cursor marca o último item visto, e não uma posição.
- Itens novos não bagunçam a próxima página.
- Com índice, a página mil custa o mesmo que a primeira.
- A ordem precisa de um desempate, como o id.

## connections-do-relay
- Connection é a página. Edge é a ligação com cada item. Node é o item.
- PageInfo diz se há mais e qual é o cursor do fim.
- O edge guarda dados da relação, que não são do item.
- Vale quando há muitas listas ou ferramentas que esperam esse formato.

## problema-n-mais-1
- Uma busca traz N itens, e cada item dispara outra busca.
- Dez livros com autor viram onze consultas.
- Não dá erro: só fica lento quando a lista cresce.
- As saídas são juntar em lote, usar join ou projetar pela seleção.

## dataloader
- Cada resolver pede um item, e o DataLoader faz uma busca só.
- A função recebe vários ids e devolve os resultados na mesma ordem.
- Quem não existe precisa ocupar o seu lugar com null ou um erro.
- Crie um loader novo a cada requisição.

## cache-no-graphql
- POST em um endereço só impede o cache HTTP comum.
- Há cache no loader, no servidor, na CDN e no cliente.
- Dado de uma pessoa nunca vai para cache compartilhado.
- O prazo da resposta é o do campo com o menor prazo.

## persisted-queries
- O cliente manda um hash no lugar do texto completo.
- O modo automático economiza bytes, mas aceita qualquer consulta.
- A lista fechada aceita só o que foi registrado na publicação.
- Só a lista fechada protege contra consultas maliciosas.

## limites-no-graphql
- Uma requisição pode pedir um campo ou o banco inteiro.
- Combine teto de lista, profundidade, custo, tokens e tempo.
- Aliases repetem uma operação cara dentro de uma requisição.
- Conte o custo da consulta no rate limit, e não só a quantidade.

## autenticacao-no-graphql
- Autenticação acontece antes do GraphQL, na montagem do context.
- Token inválido não é o mesmo que visitante sem token.
- Cookie é bom para navegador, com cuidado contra CSRF.
- Chave de API identifica sistemas e precisa de escopo e troca.

## autorizacao-no-graphql
- O mesmo dado pode ser alcançado por muitos caminhos do grafo.
- Por isso, a checagem fica no serviço, junto do dado.
- Há três níveis: operação, objeto e campo.
- Em multi-tenant, o tenant vem do login, nunca do argumento.

## hardening-do-graphql
- API só dos seus aplicativos: lista fechada de consultas.
- API pública: limites de custo, profundidade, tokens e uso.
- Desligar a introspecção esconde o mapa, mas não protege nada.
- Erros internos e sugestões de nomes também contam segredos.

## subscriptions-no-graphql
- A subscription fica aberta e recebe várias respostas ao longo do tempo.
- Alguém publica um evento, e o servidor entrega a quem assinou.
- Um filtro decide quem recebe cada aviso.
- Se um aviso por minuto basta, consultar de tempos em tempos é mais simples.

## transporte-de-subscriptions
- O GraphQL não define o transporte. Os comuns são WebSocket e SSE.
- No WebSocket, o token vai na mensagem de abertura.
- Ao reconectar, o que passou no meio não volta sozinho.
- Depois de reconectar, busque o estado atual com uma query.

## subscriptions-em-escala
- Quem publica e quem assina podem estar em servidores diferentes.
- Redis, NATS ou Kafka levam o evento a todos eles.
- Um canal por pedido evita acordar quem não precisa.
- Evento pequeno, com o id, custa menos do que mandar tudo.

## code-first-ou-schema-first
- Schema-first começa pelo arquivo graphql e gera os tipos do código.
- Code-first começa pelo código e gera o arquivo graphql.
- Nos dois casos, o schema final deve ir para o repositório.
- A escolha é sobre quem edita o contrato primeiro.

## graphql-com-nestjs
- O GraphQLModule monta o servidor com o driver do Apollo.
- ObjectType e Field descrevem a saída, e InputType, a entrada.
- O resolver é um provider comum e recebe serviços no construtor.
- O pacote do Nest ainda pede o Apollo Server 5.

## dataloader-no-nestjs
- ResolveField cria o resolver de um campo, como Livro.autor.
- Os loaders nascem no context, um conjunto por requisição.
- Um provider com escopo de requisição também funciona, mas recria tudo o que depende dele.
- Resolver com subscription não pode ter escopo de requisição.

## guards-e-pipes-no-graphql
- GqlExecutionContext é o adaptador que dá acesso ao context do GraphQL.
- Guard confere acesso, pipe valida o input, interceptor mede o tempo.
- NotFoundException chega ao cliente como erro interno, se você não traduzir.
- Subscriptions autenticam na abertura da conexão.

## estrutura-de-projeto-graphql
- Separe por assunto primeiro e por camada depois.
- A pasta graphql só traduz: recebe, chama o caso de uso e devolve.
- Regra e permissão ficam na aplicação e no domínio.
- O schema gerado fica na raiz, versionado.

## tipos-gerados-do-schema
- O gerador lê o schema e as consultas e cria os tipos.
- Cada consulta ganha um tipo só com os campos pedidos.
- Rodar no CI pega campo removido antes de publicar.
- Tipos escritos à mão ficam velhos sem avisar.

## monolito-ou-gateway-graphql
- Um servidor GraphQL único atende bem a maioria dos projetos.
- Ele pode falar com vários serviços por trás sem ser um gateway federado.
- O gateway junta schemas de vários times em um só.
- O motivo para dividir é organização, não velocidade.

## federation
- Cada subgraph é um servidor GraphQL com a parte do seu domínio.
- A diretiva key diz como encontrar um objeto em outro serviço.
- O roteador planeja, busca nas partes e junta a resposta.
- O preço é latência entre serviços e diagnóstico mais difícil.

## graphql-como-bff
- BFF é um back-end feito para um front-end específico.
- Ele junta REST, gRPC e bancos em um formato bom para a tela.
- O navegador guarda só um cookie. Os tokens ficam no servidor.
- Regra de negócio não mora aqui.

## testes-de-graphql
- A maior parte dos testes é do caso de uso, sem GraphQL.
- executeOperation roda uma consulta completa sem subir o servidor.
- Teste quem não pode ver, e não só quem pode.
- Conte as consultas ao banco para travar o N+1.

## evolucao-do-schema
- Não há versão 2: o mesmo schema vai crescendo.
- Acrescentar campo é seguro. Remover ou mudar tipo quebra.
- Marque com deprecated, meça o uso e só então remova.
- Uma checagem no CI recusa quebra sem querer.

## observabilidade-do-graphql
- Medir por endereço não diz nada: é sempre /graphql.
- Agrupe por nome da operação, com latência e taxa de erro.
- Conte erros pelo campo errors, não pelo status 200.
- Registre quais campos são usados, para poder remover os velhos.

## cheat-sheet-de-graphql
- Sintaxe de consultas e de schema lado a lado.
- Os códigos de erro e o status de cada um.
- As versões que combinam no Apollo e no NestJS.
- A lista para conferir antes de ir para produção.

## catalogo-de-filmes-com-graphql
- O aplicativo pede tudo o que a tela precisa numa pergunta só.
- Cinco perigos guiam o projeto: idas ao banco, consulta cara, página que pula, dado de outra pessoa e erro que fala demais.
- Só duas dependências: graphql e dataloader. O banco é o SQLite que já vem no Node.js.
- O servidor só aceita as consultas publicadas junto com o aplicativo.

## catalogo-de-filmes-com-graphql-schema
- O schema é uma promessa pública. O banco pode mudar sem que ele mude.
- Cada nulo tem um motivo, escrito na descrição do campo.
- Erro de preenchimento é parte da resposta. Falha é outra coisa.
- Listas que crescem são sempre páginas, com limite.

## catalogo-de-filmes-com-graphql-lotes
- Um carregador junta os pedidos feitos no mesmo instante.
- O repositório só tem funções que recebem listas. O jeito errado nem existe.
- As três primeiras críticas de cinquenta filmes cabem numa consulta, com uma janela.
- Os carregadores são novos a cada pedido, para não vazar dados entre pessoas.

## catalogo-de-filmes-com-graphql-paginas
- Pular por número conta tudo de novo e se perde quando chega um item.
- O cursor guarda dois valores: a ordenação e o id, para desempatar.
- Uma linha a mais no pedido diz se existe próxima página.
- No filme 90.000, o cursor foi doze vezes mais rápido.

## catalogo-de-filmes-com-graphql-permissoes
- Em GraphQL, a mesma pessoa é alcançada por muitos caminhos.
- Quem pede é identificado na porta. O que pode ver se decide em cada campo.
- As regras são funções puras, sem GraphQL.
- A crítica e a média do filme mudam na mesma gravação.

## catalogo-de-filmes-com-graphql-limites
- Uma consulta de uma linha pode pedir três milhões de campos.
- O custo multiplica as páginas, uma dentro da outra, sem executar nada.
- As consultas do aplicativo são registradas na entrega, cada uma com um código.
- Uma consulta registrada que não combina com o schema impede o servidor de subir.

## catalogo-de-filmes-com-graphql-desempenho
- O número de consultas é o mesmo em qualquer máquina. O tempo, não.
- Sem distância até o banco: 2,8 contra 2,2 milissegundos. Quase nada.
- Com 2 milissegundos de distância: 58,9 contra 8,7.
- Conhecer a consulta poupa 0,14 ms por pedido e quatro quintos do tamanho.

## catalogo-de-filmes-com-graphql-testes-e-entrega
- Cada teste tem um catálogo só seu, na memória.
- A consulta passa pelo caminho inteiro: texto, custo, permissão e banco.
- Nove defeitos plantados foram acusados. Dois só depois de melhorar os testes.
- A porta só aceita JSON, tem tamanho máximo e tem prazo.
