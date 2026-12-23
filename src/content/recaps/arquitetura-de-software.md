## introducao-a-design-patterns
- Um pattern é uma solução conhecida para um problema recorrente. Não é código pronto nem biblioteca.
- Cada um descreve problema, contexto, solução e consequências. Ele sempre tem um custo.
- A pergunta certa é “qual problema estrutural eu tenho?”, e não “qual pattern posso usar aqui?”.

## dry
- Não repita a mesma regra ou decisão em vários pontos do sistema.
- O que não pode se repetir é o conhecimento, e não as linhas parecidas.
- Na dúvida, duplique por um tempo e abstraia quando a repetição for real.

## kiss
- Use só a complexidade necessária para o problema atual.
- Um pattern entra quando simplifica. Se um método basta, use o método.
- Simples não é desleixado: validação, segurança e boa modelagem continuam.

## yagni
- Construa para o que existe, e não para um futuro imaginado.
- “Vamos deixar preparado” costuma ser manutenção paga agora por um problema que talvez nunca venha.
- Não é ignorar o futuro: deixe o sistema fácil de mudar quando a necessidade chegar.

## solid
- S: cada classe tem uma responsabilidade principal.
- O: dá para acrescentar comportamento sem mexer no que já está estável.
- L: a implementação substitui a abstração sem quebrar o prometido.
- I: interfaces pequenas, sem obrigar ninguém a implementar o que não usa.
- D: a regra depende de contratos, e não de detalhes como o banco.

## introducao-aos-padroes-criacionais
- Cuidam de como os objetos nascem.
- Escondem a montagem, deixam trocar o que é criado e evitam repetir a criação pelo código.

## singleton
- Uma única instância, compartilhada por todos. No NestJS, é o padrão dos providers.
- Vale por processo: 3 pods com 2 processos cada são 6 instâncias.
- Estado que precisa ser um só entre réplicas vai para o Redis ou para o banco.

## factory-method
- A classe base define o comando de criar, e cada subclasse decide o que nasce.
- Quem usa conhece só o contrato, e não a classe concreta.

## abstract-factory
- Cria famílias de objetos que combinam entre si, como todos os componentes do tema escuro.
- Trocar a fábrica troca a família inteira, sem misturar estilos.

## builder
- Monta um objeto complexo passo a passo, sem um construtor com quinze parâmetros.
- O Director, opcional, guarda as receitas prontas.

## prototype
- Cria objetos clonando um modelo pronto, em vez de repetir uma montagem cara.
- Cada clone precisa de cópias próprias dos dados internos, ou mudar um altera o outro.

## dependency-injection
- A classe recebe pronto o que usa, em vez de criar com `new`.
- Dependendo de um contrato, dá para trocar o banco ou usar um mock sem mexer na regra.

## introducao-aos-padroes-estruturais
- Cuidam de como objetos e classes se encaixam em estruturas maiores.
- Ligam partes incompatíveis, escondem complexidade e acrescentam funções sem reescrever.

## module
- Junta o que é do mesmo assunto e cria uma fronteira com o resto.
- Só o que ele exporta pode ser usado de fora.

## adapter
- Um tradutor entre duas interfaces que não combinam.
- Nenhum dos lados muda: só o adaptador conhece os dois.

## facade
- Uma chamada simples na frente de vários serviços.
- Ela esconde os subsistemas e a ordem certa de acioná-los.

## proxy
- Um representante com o mesmo contrato do objeto real, que controla o acesso a ele.
- Serve para cache, permissão, log e limite, sem mudar o cliente.

## decorator
- Acrescenta comportamento embrulhando o objeto em camadas, sem alterar a classe.
- As camadas têm o mesmo contrato e podem ser combinadas.

## composite
- Trata um item e um grupo pela mesma interface, em forma de árvore.
- Exemplo: arquivo e pasta respondem ao mesmo “qual é o seu tamanho?”.

## bridge
- Separa duas coisas que variam, como forma e cor, e as liga por uma ponte.
- Evita uma classe para cada combinação.

## introducao-aos-padroes-comportamentais
- Cuidam de como os objetos conversam e dividem o trabalho.
- Reduzem dependências, passam tarefas adiante e trocam o comportamento com o sistema rodando.

## strategy
- Várias formas de fazer a mesma tarefa, cada uma em seu lugar, trocadas sem mexer em quem usa.
- Compensa quando há mais de um comportamento real.

## chain-of-responsibility
- O pedido passa por uma corrente, e cada elo resolve, barra ou passa adiante.
- Cada elo só conhece o próximo. É a ideia dos middlewares e guards.

## observer
- Um objeto avisa todos os inscritos quando algo acontece, sem conhecer cada um.
- Decida o que ocorre quando um deles falha, para não derrubar os outros.

## command
- Transforma uma ação em objeto, que pode ser guardado, enfileirado e desfeito.
- Separa quem pede de quem executa.

## template-method
- A classe base fixa a ordem dos passos, e as subclasses preenchem as lacunas.
- O TypeScript não impede sobrescrever o esqueleto. Isso é combinado do time.

## state
- O objeto muda de comportamento conforme o estado em que está.
- Cada estado é uma classe, no lugar de um `switch` gigante.

## mediator
- Todos falam com um ponto central, e não entre si, como aviões e a torre de controle.
- Evita a malha em que todo mundo conhece todo mundo.

## fixacao-de-design-patterns
- Criacionais decidem como algo passa a existir.
- Estruturais decidem como as peças se encaixam.
- Comportamentais decidem como tudo se move.

## introducao-a-arquitetura-mvc
- Model guarda dados e regras, View apresenta e Controller recebe a entrada e coordena.
- Cada tipo de mudança tem um endereço. Em uma API, a View é o JSON devolvido.

## estrutura-base-do-mvc
- A pasta `modules/` separa por funcionalidade. Dentro dela ficam rota, controller, service, repository e model.
- Comece a leitura por `index.ts` e `app.ts` e siga uma requisição.

## conceitos-do-mvc
- O pedido passa por router, controller, service, repository e banco, e a resposta volta pelo mesmo caminho.
- MVC, módulos e camadas são ideias diferentes, usadas juntas nesta estrutura.
- Controller sem regra de negócio, e credenciais fora do código.

## arquitetura-em-camadas
- Separa apresentação, negócio e dados, com dependências em uma só direção.
- Detalhe de HTTP não entra na regra.
- Agrupe por assunto e use as camadas dentro dele. Em um cadastro simples, camada que só repassa é burocracia.

## introducao-a-arquitetura-hexagonal
- As regras ficam no centro. HTTP, banco e filas ficam do lado de fora.
- A porta é o contrato, e o adaptador é quem o cumpre com uma tecnologia.
- O núcleo define as portas, e os adaptadores dependem delas. Nunca o contrário.

## estrutura-base-da-hexagonal
- `domain/` tem as regras, `application/` tem as portas e os use cases, e os adaptadores ficam por fora.
- Comece pelo `domain/`, que não conhece tecnologia nenhuma.

## conceitos-da-hexagonal
- A execução vai do núcleo ao exterior, mas a dependência do código aponta sempre para o núcleo.
- Quem liga cada porta ao seu adaptador é a pasta `bootstrap/`, na partida.
- Pasta não impede import errado: a direção precisa ser conferida.

## introducao-ao-ddd
- O código segue o negócio: mesmas palavras, mesmas regras e mesmas divisões.
- A parte estratégica divide o sistema, com linguagem ubíqua e bounded contexts. É a mais importante.
- A parte tática traz as peças: entidades, value objects, agregados e eventos.

## estrutura-base-do-ddd
- Cada contexto tem `domain/`, `application/`, `infrastructure/` e `presentation/`.
- Comece pelo agregado, `user.aggregate.ts`, que reúne as regras principais.

## conceitos-do-ddd
- A entidade tem identidade. O value object vale pelo conteúdo. O agregado protege as regras de um grupo.
- `domain/` só depende dele mesmo, e as outras camadas apontam para ele.
- Um contexto não importa as classes do outro: guarda o id e reage a eventos.

## arquitetura-orientada-a-eventos
- Um componente publica um fato que já aconteceu, e os interessados reagem.
- O produtor não conhece os consumidores. O broker guarda e distribui, com uma cópia por assinatura.
- Um novo interessado só assina o evento, sem mexer em quem publica.

## estrutura-base-da-eda
- O pedido e o evento são gravados juntos, e um worker publica depois.
- Aqui, o SNS distribui, o SQS guarda para cada consumidor, e o PostgreSQL é a fonte de verdade.
- Comece pelo `domain/` de Orders.

## conceitos-da-eda
- O comando pede uma ação, o evento conta um fato, e a query só pergunta.
- Na coreografia, cada um reage sozinho. Na orquestração, alguém conduz.
- A entrega é pelo menos uma vez: outbox de um lado, e consumidor idempotente do outro.

## idempotencia
- Repetir a operação deixa o sistema no mesmo estado. “Marcar como pago” é idempotente; “somar 10” não é.
- A chave nasce uma vez e é a mesma em todas as tentativas.
- Conferir e gravar a chave precisa ser um passo só.

## monolito-e-microsservicos
- Cada serviço cuida de uma parte do negócio, com os próprios dados e o próprio deploy.
- O ganho é autonomia. O preço é rede, consistência e operação mais difíceis.
- O monólito funciona bem por muito tempo. Divida quando houver um motivo.

## estrutura-base-dos-microsservicos
- Um gateway e serviços independentes no mesmo repositório, cada um dono do seu banco.
- `packages/contracts/` guarda tudo o que um serviço sabe do outro. Comece por ali.

## conceitos-dos-microsservicos
- Ninguém lê a tabela do outro: pede por contrato ou reage a um evento.
- Chamada síncrona precisa de prazo. Mensagem precisa de outbox, idempotência e nova tentativa.
- ACID vale dentro de um serviço. Entre vários, a consistência chega depois.

## api-gateway
- Uma porta de entrada, que aplica as regras comuns e encaminha ao serviço certo.
- Não ponha regra de negócio nele.
- Rode mais de uma instância. Com um serviço só, costuma ser complexidade à toa.

## introducao-a-arquitetura-multi-tenant
- Uma plataforma atende vários clientes e mantém cada um isolado.
- Silo dedica recursos, Bridge separa só os dados, e Pool compartilha tudo.
- `tenant_id` na tabela é só uma parte: cache, filas, arquivos e jobs também precisam de isolamento.

## estrutura-base-da-multi-tenant
- `platform/` administra os tenants, e `contexts/` executa o negócio deles.
- Comece por `platform/tenancy/` e veja depois os guards e interceptors, que levam o tenant pela execução.

## conceitos-da-multi-tenant
- O Control Plane administra clientes, planos e limites. O Data Plane executa as operações.
- Descobrir o tenant não é autorizar: confira se o usuário pertence a ele.
- Prove o isolamento com testes que tentam ler o dado do vizinho.

## circuit-breaker
- Depois de muitas falhas, para de chamar o serviço por um tempo e responde na hora.
- Precisa de timeout: sem ele, a chamada pendurada nunca conta como falha.
- Erro do cliente, como um 400, não conta.
