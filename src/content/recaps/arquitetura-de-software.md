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

## introducao-a-resiliencia
- Falhar é certo; o que se escolhe é o tamanho do estrago.
- Quanto mais peças em sequência, maior a chance de uma estar ruim.
- Cada proteção responde a uma pergunta diferente.
- O objetivo é perder um pedaço, e nunca a loja inteira.

## os-jeitos-de-falhar
- Falha rápida é boa: dá para agir na hora.
- Lentidão é pior que queda, porque prende quem espera.
- Falha transitória passa sozinha; permanente não adianta repetir.
- Sem resposta, você não sabe se o pedido foi feito ou não.

## falha-em-cascata
- A lentidão sobe pela cadeia de chamadas, de baixo para cima.
- O que acaba primeiro são as vagas: conexões, threads, memória.
- Reiniciar uma cópia joga a carga dela nas outras.
- Prazo curto e vagas separadas cortam o dominó.

## ponto-unico-de-falha
- Ponto único é a peça cuja queda para tudo.
- Duas cópias só ajudam se não caem pelo mesmo motivo.
- Ativo-ativo divide o trabalho; ativo-passivo deixa uma esperando.
- Reserva nunca testada é esperança, e não reserva.

## timeout-na-arquitetura
- Sem prazo, uma peça travada prende quem a chama para sempre.
- O prazo se escolhe pela medida, e não por um número redondo.
- O prazo de dentro tem que ser menor que o de fora.
- Passar adiante o tempo que resta evita trabalho jogado fora.

## retry-com-backoff
- Só vale para falha que passa sozinha.
- A espera cresce a cada tentativa: 100, 200, 400 ms.
- O sorteio (jitter) evita que todos voltem no mesmo instante.
- Sem idempotência, repetir pode fazer duas vezes.

## orcamento-de-retentativas
- Repetir em vários andares multiplica as chamadas.
- O pico de repetições chega quando o serviço está mais fraco.
- Orçamento: repetir no máximo uma fração do tráfego.
- Repita em um andar só, de preferência o mais perto da falha.

## circuit-breaker
- Fechado passa tudo, aberto recusa na hora, meio aberto testa.
- Protege os dois lados: quem chama não trava, quem falha descansa.
- Precisa de prazo: sem ele, a chamada pendurada nunca conta como falha.
- Erro de quem pediu, como um 400, não conta.

## bulkhead-isolation
- Cada dependência recebe um número fixo de vagas.
- Quando as dela acabam, só as chamadas dela são recusadas.
- Vale também para clientes: um grande não engole os pequenos.
- O preço é alguma vaga parada em dia comum.

## hedging-de-requisicoes
- Serve contra a lentidão rara, e não contra a queda.
- O segundo pedido só sai se o primeiro passar do tempo comum.
- Custa poucos por cento a mais de tráfego.
- Só em leituras, ou em escritas que podem repetir.

## rate-limiting-na-arquitetura
- O limite é por quem pede: conta, chave ou endereço.
- Balde de fichas aceita um pico curto e segura a média.
- Janela fixa deixa passar o dobro na virada do minuto.
- A resposta certa é 429, com o tempo de espera.

## load-shedding
- Aceitar tudo faz todos esperarem até desistir.
- Recusar cedo custa quase nada; recusar tarde custa o trabalho todo.
- Descarte primeiro o que importa menos.
- O sinal é a espera na fila, e não só o uso de processador.

## fila-com-limite
- Fila resolve pico, e não falta de capacidade.
- O tamanho da fila é a espera de quem está no fim.
- Cheia, ela recusa, freia quem manda ou descarta o mais velho.
- A medida que importa é a idade do item mais antigo.

## nascer-e-morrer-direito
- Vivo e pronto são perguntas diferentes.
- Quem não está pronto sai da lista, sem ser morto.
- Ao receber o aviso, pare de aceitar e termine o que tem.
- A sonda de vida não deve olhar para o banco.

## graceful-degradation
- Perder um pedaço é melhor que perder a página.
- Cada bloco da tela falha sozinho.
- Os degraus são combinados antes, com quem cuida do negócio.
- Avise a pessoa: menos opções, e o motivo.

## fallback-com-dado-guardado
- O último valor bom costuma servir por um tempo.
- Todo dado guardado tem prazo para ser usado.
- Valor padrão precisa ser seguro para os dois lados.
- Em dinheiro e permissão, prefira dizer não.

## feature-flags-na-arquitetura
- Publicar o código e ligar a função viram dois momentos.
- Desligar leva segundos; voltar uma versão leva minutos.
- Se o painel de flags cair, vale o padrão escrito no código.
- Flag de lançamento tem data para morrer.

## dead-letter-queues
- Uma mensagem estragada pode parar a fila inteira.
- Depois de algumas tentativas, ela vai para um canto à parte.
- Vai junto o motivo, a hora e quantas vezes tentou.
- Alguém precisa ser avisado e cuidar da caixa.

## outbox-pattern
- Gravar no banco e avisar a fila são duas coisas que podem se separar.
- O recado vai para uma tabela, na mesma transação do pedido.
- Um carteiro lê a tabela e publica.
- A entrega pode repetir; nunca se perde.

## inbox-pattern
- Toda fila séria pode entregar a mesma mensagem duas vezes.
- O número do recado fica anotado em uma tabela.
- Anotação e trabalho vão na mesma transação.
- O número precisa ser igual nas repetições.

## reconciliacao-entre-sistemas
- Mesmo com tudo certo, dois sistemas um dia discordam.
- Compare por chave: falta de um lado, falta do outro, valor diferente.
- Dê um tempo de folga antes de chamar de erro.
- Corrija sozinho só o que é seguro; o resto vai para uma pessoa.

## testar-falhas-de-proposito
- Proteção nunca testada é um palpite.
- Escreva antes o que você acha que vai acontecer.
- Comece no ambiente de teste, com uma peça só.
- Tenha um botão de parar, e alguém com o dedo nele.

## rpo-e-rto
- RPO olha para trás: quanto trabalho pode se perder.
- RTO olha para a frente: em quanto tempo volta.
- Quanto mais perto de zero, mais caro.
- Backup que nunca foi restaurado não conta.

## juntar-as-protecoes
- Cada proteção embrulha a de dentro.
- O prazo fica colado na chamada, em cada tentativa.
- O disjuntor aberto não deve ser repetido.
- Some o tempo do pior caso antes de publicar.

## cheat-sheet-de-resiliencia
- Comece por prazo e plano B em toda chamada para fora.
- Depois, some a proteção que o sintoma pedir.
- Os números daqui são pontos de partida: meça e ajuste.
- Proteção sem teste e sem medida é enfeite.

## introducao-a-migracao-de-sistemas
- O sistema antigo paga as contas enquanto o novo nasce.
- Cada passo é pequeno, útil sozinho e tem volta.
- Código e dados migram em ritmos diferentes.
- A migração só acaba quando o antigo é desligado.

## reescrever-ou-migrar-aos-poucos
- Na reescrita total, o valor só chega no último dia.
- Enquanto isso, o antigo continua mudando.
- O código feio guarda regras que ninguém lembra.
- Para sistema pequeno, reescrever pode ser o certo.

## conhecer-o-sistema-legado
- O uso real conta mais que a documentação.
- As surpresas moram nas integrações que ninguém lembra.
- Histórico do código mostra o que muda e o que quebra.
- Quem atende o telefone conhece o sistema melhor que muito programador.

## testes-de-caracterizacao
- O teste comum diz o que deveria ser; este diz o que é.
- Você não precisa entender a regra para fotografá-la.
- Use entradas reais e as bordas.
- Defeito fotografado é uma decisão, e não um acidente.

## por-onde-comecar-a-migracao
- O primeiro pedaço ensina o caminho aos outros.
- Procure muita dor e poucas ligações.
- O coração do sistema nunca vai primeiro.
- O pedaço precisa entregar algo que alguém note.

## strangler-fig-pattern
- Quem usa continua no mesmo endereço.
- A portaria decide, rota por rota, quem atende.
- Voltar atrás é mudar uma linha.
- O perigo é parar no meio e manter os dois para sempre.

## anti-corruption-layer-na-migracao
- O novo fala a própria língua; o tradutor cuida da outra.
- Toda esquisitice do antigo mora em um arquivo só.
- Traduz nomes, tipos, códigos e também os erros.
- Quando o antigo morrer, some só o tradutor.

## branch-by-abstraction
- Serve para peças no meio do código, onde não há rota.
- Todos passam a usar uma interface.
- Velha e nova convivem atrás dela.
- A equipe continua publicando todos os dias.

## monolito-modular
- Um deploy só, com paredes por dentro.
- Cada módulo mostra uma porta e esconde o resto.
- Uma tabela tem um dono, e só ele escreve nela.
- A regra precisa de um teste que reclame.

## extrair-um-servico-do-monolito
- Primeiro o módulo tem parede; só depois tem rede.
- Código e dados saem em passos separados.
- Chamada de função vira chamada de rede: mais lenta e pode falhar.
- O que era uma transação só deixa de ser.

## expandir-e-contrair
- Durante um deploy, a versão velha e a nova rodam juntas.
- Trocar de uma vez quebra a que ainda não sabe.
- Expandir só acrescenta; contrair só retira o que ninguém usa.
- Entre os dois podem passar dias.

## escrita-dupla
- Gravar em um e depois no outro deixa uma fresta entre os dois.
- Em cada fase, só um banco é o dono.
- O segundo é atualizado por recado, e não na sorte.
- Compare os dois antes de trocar o dono.

## backfill-em-lotes
- Um comando gigante trava tudo e, se falhar, recomeça do zero.
- Lote pequeno, pausa, próximo lote.
- Anote onde parou para poder continuar.
- Não passe por cima do que já chegou mais novo.

## change-data-capture
- Não precisa mexer no código antigo.
- Pega tudo, até a mudança feita à mão no banco.
- Chega na ordem, com um pequeno atraso.
- Vem o que mudou, e não o porquê.

## conferir-os-dados-migrados
- Contagem igual esconde valor errado.
- Compare por faixas e abra só a que não bate.
- Some o dinheiro: é o que o negócio vai conferir.
- Combine antes que diferença é aceitável.

## versoes-convivendo
- Por alguns minutos, ou dias, há duas versões no ar.
- A nova precisa ler o que a velha escreveu.
- A velha precisa aguentar o que a nova escreve.
- Ignore o que não conhece; não exija o que é novo.

## shadow-traffic
- As pessoas continuam recebendo a resposta do antigo.
- O novo trabalha com pedidos reais, sem risco.
- As diferenças viram uma lista de defeitos.
- Cuidado com cobrar, enviar e gravar duas vezes.

## blue-green-deployment
- Azul atende; verde recebe a versão nova e é testado.
- A troca é uma chave: todos mudam de uma vez.
- A volta é a mesma chave, no sentido contrário.
- O banco costuma ser um só, e é aí que mora a dificuldade.

## canary-deployments
- Um defeito em 1% machuca pouca gente.
- A mesma pessoa deve ver sempre a mesma versão.
- Compare a nova com a velha, no mesmo horário.
- Defina antes o número que faz parar.

## rollback-ou-seguir-em-frente
- Na dúvida, volte primeiro e investigue depois.
- Código volta; dado gravado não volta sozinho.
- Descubra onde fica o ponto sem retorno.
- Volta nunca testada é uma aposta.

## dia-da-virada
- O melhor dia da virada é sem graça.
- Cada linha tem hora, dono e como conferir.
- Ensaie com dados de verdade e marque o tempo.
- Combine a hora limite para desistir.

## desligar-o-sistema-antigo
- Enquanto o antigo vive, você paga por dois.
- Olhe os acessos: sempre sobra alguém.
- Desligue por minutos antes de desligar para sempre.
- Apague senhas, contas e código, e não só a máquina.

## medir-a-migracao
- Meça antes de começar, senão não há com o que comparar.
- Conte o que saiu do antigo, e não o que foi escrito no novo.
- O ganho é do negócio: tempo, erros e custo.
- Migração parada custa mais que não migrar.

## cheat-sheet-de-migracao
- Passos pequenos, cada um com volta.
- Primeiro convivem, depois um assume, e só então o outro sai.
- O ponto sem retorno fica marcado no plano.
- Só acaba quando o antigo é apagado.

## sebo-sem-parar
- A loja antiga vende o mesmo livro para duas pessoas e fica fora do ar quando o e-mail cai.
- A nova entra pela frente, uma rota por vez, com a antiga pronta para voltar.
- Vinte visitantes compraram sem parar durante a troca inteira: nenhum erro causado por ela.
- A compra passou de 122 para 1 ou 2 milésimos, porque deixou de esperar o e-mail.

## sebo-sem-parar-arquitetura
- O domínio calcula preço e frete, e não importa nada de fora dele.
- A aplicação diz do que precisa por meio de portas, que são só descrições.
- O banco velho entra como um adaptador, e pode sair sem que a venda mude.
- Um teste lê os imports e reprova quem furar a regra.

## sebo-sem-parar-portaria
- A portaria assume o endereço da loja, e os clientes não mudam nada.
- Cada rota está em um de três modos: antiga, sombra ou nova.
- A mesma pessoa cai sempre do mesmo lado, porque o sorteio usa o nome dela.
- Leitura pode ser refeita na loja antiga. Compra, nunca.

## sebo-sem-parar-tradutor
- A camada anticorrupção traduz códigos e datas antigas para as palavras do sistema novo.
- Só um arquivo sabe que 9 quer dizer cancelado e que peso zero quer dizer não pesado.
- Na sombra, 51 de 2.000 fretes saíram R$ 3,50 mais baratos do que na antiga.
- As 51 tinham a mesma causa: livro sem peso paga como se tivesse 600 gramas.

## sebo-sem-parar-caixa-de-saida
- Separar o livro, gravar o pedido e guardar o aviso acontecem juntos ou não acontecem.
- O livro é separado com uma condição, e só uma pessoa consegue.
- Um entregador tenta de novo com pausas cada vez maiores, sempre com a mesma chave.
- Com o e-mail fora do ar, a loja antiga vendeu zero, e a nova continuou vendendo.

## sebo-sem-parar-copia-dos-dados
- Primeiro se grava nos dois lugares, depois se copia o passado, e só então se apaga.
- A cópia anda em lotes de 500 e pode ser interrompida e repetida.
- Uma linha que não faz sentido é anotada, e nunca inventada.
- Pedidos e centavos são somados dos dois lados, e precisam dar o mesmo número.

## sebo-sem-parar-medicao
- Um único programa liga as duas lojas, faz a mudança inteira e mede cada etapa.
- Durante a troca, mais de 40 mil pedidos passaram sem nenhum erro causado por ela.
- A antiga vendeu de 12 a 15 livros em dobro a cada cinco segundos. A nova, zero.
- A metade das compras passou de 122 milésimos ou mais para 1 ou 2.

## sebo-sem-parar-testes-e-despedida
- O teste mais valioso pergunta a mesma coisa às duas lojas, 2.400 vezes.
- Trinta pessoas tentam o mesmo livro, e só uma leva.
- A queda da loja nova e a falta de luz no meio do envio são provocadas.
- A obra só termina quando a loja antiga, a portaria e o tradutor são apagados.
