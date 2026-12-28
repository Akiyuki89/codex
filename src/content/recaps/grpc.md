## o-que-e-grpc
- O contrato fica em um arquivo .proto, e o código dos dois lados sai dele.
- O cliente chama um método, e o gRPC cuida da rede.
- Usa Protocol Buffers para os dados e HTTP/2 para o transporte.
- Brilha entre serviços internos. Para navegador e público externo, REST é mais simples.

## grpc-ou-rest
- gRPC pensa em ações. REST pensa em recursos.
- Entre serviços internos, com contrato forte e streaming, gRPC ganha.
- Para navegador, parceiros e cache HTTP, REST ganha.
- Dá para ter os dois: REST na porta e gRPC por dentro.

## http2-no-grpc
- Cada chamada é um stream dentro da mesma conexão.
- Crie um cliente e reaproveite. Um por chamada joga fora a vantagem.
- O resultado da chamada vem no fim, nos trailers.
- Proxies no caminho precisam falar HTTP/2 nas duas pontas.

## protocol-buffers
- O arquivo .proto descreve as mensagens e gera código em várias linguagens.
- Nos bytes vai o número do campo, e não o nome.
- Por isso o número nunca pode mudar.
- É menor que JSON, mas não se lê sem o contrato.

## estrutura-do-proto
- O arquivo começa com syntax e package, e o package traz a versão.
- service lista os métodos, e message descreve os dados.
- Campos em snake_case, mensagens em PascalCase, enum em maiúsculas.
- Cada método tem a própria mensagem de pedido e de resposta.

## mensagens-no-protobuf
- repeated é lista, map é dicionário, e oneof é um ou outro.
- Todo enum começa com um valor zero que significa não informado.
- int64 não cabe no number do JavaScript. Leia como string.
- Dinheiro em centavos inteiros, e datas em Timestamp.

## presenca-de-campos
- Campo comum com valor padrão não é enviado.
- Quem recebe não sabe se era zero de propósito ou esquecimento.
- Marque com optional quando a diferença importa.
- Em atualização parcial, diga quais campos mudar com FieldMask.

## evoluir-um-proto
- Campo novo com número novo é seguro: quem é antigo ignora.
- Nunca troque o número nem o tipo de um campo.
- Ao remover, reserve o número e o nome.
- Coloque um verificador no CI para barrar a quebra.

## boas-praticas-de-contrato
- Toda lista tem page_size e page_token, com um teto no servidor.
- Filtros são campos com nome, e nunca um texto parecido com SQL.
- Criação leva uma chave de idempotência.
- Escreva no contrato quais erros cada método devolve.

## grpc-no-node
- Use o pacote @grpc/grpc-js. O antigo grpc foi abandonado.
- O proto-loader lê o contrato na inicialização, sem gerar arquivos.
- Defina longs como String, ou perde precisão nos números grandes.
- Um campo com nome errado some sem erro.

## tipos-gerados-do-proto
- Dinâmico: lê o .proto ao iniciar. Gerado: cria arquivos de código antes.
- Mesmo no dinâmico, dá para gerar só os tipos.
- Arquivo gerado não se edita à mão.
- Gere no CI e confira se o que está no repositório é o atual.

## grpc-com-nestjs
- Configure o transporte com package, protoPath e url.
- GrpcMethod liga o método do controller ao do contrato.
- O cliente devolve um Observable. Use firstValueFrom com prazo.
- Lance RpcException com o código. Uma HttpException vira UNKNOWN.

## estrutura-de-projeto-grpc
- Um lugar só para os .proto, com revisão das duas equipes.
- Os serviços dependem dos contratos, e não uns dos outros.
- A classe gerada fica na borda. A regra usa os seus próprios tipos.

## chamadas-grpc
- Unary: um pedido e uma resposta. É o caso da maioria.
- Server streaming: um pedido e várias respostas.
- Client streaming: vários pedidos e uma resposta.
- Bidirecional: os dois enviam quando quiserem.

## server-streaming
- Serve para acompanhar algo ou entregar listas grandes aos poucos.
- O cliente pode cancelar, e o servidor precisa perceber e parar.
- Se write devolver false, espere o evento drain.
- Ao cair, o cliente recomeça. Dê a ele um ponto de retomada.

## client-streaming
- Bom para arquivos e importações grandes.
- A primeira mensagem leva os dados gerais. As outras, os pedaços.
- Confira cada pedaço e o total. Quem envia pode mentir.
- Se cair no meio, nada foi confirmado.

## streaming-bidirecional
- Cada sentido é independente. Não precisa ser pergunta e resposta.
- A ordem é garantida em cada sentido, e só nele.
- Cair é normal: planeje a retomada.
- É o mais difícil de operar. Confirme se você precisa mesmo.

## deadlines-no-grpc
- Por padrão, não há prazo: a chamada pode esperar para sempre.
- Deadline é um horário, e não uma duração.
- Passe o tempo que sobrou para as chamadas seguintes.
- Prazo estourado não prova que a operação não aconteceu.

## status-codes-do-grpc
- O código diz ao cliente o que fazer: corrigir, entrar de novo, esperar ou desistir.
- INVALID_ARGUMENT: o pedido está errado. FAILED_PRECONDITION: o momento está errado.
- UNAVAILABLE é o principal código para repetir.
- UNKNOWN quase sempre é uma exceção que ninguém tratou.

## erros-no-grpc
- A mensagem é para pessoas. O programa decide pelo código e pelos dados.
- Uma função só traduz erros da regra em códigos.
- Detalhes extras vão nos trailers.
- Nunca devolva a mensagem crua do banco.

## retries-no-grpc
- Sem uma política, quase nenhuma falha é repetida.
- Repita UNAVAILABLE. Tenha cuidado com DEADLINE_EXCEEDED.
- Só repita o que é seguro executar duas vezes.
- O prazo vale para todas as tentativas somadas.

## interceptors-no-grpc
- O interceptor vê a chamada entrar e sair, sem mexer nos métodos.
- Há de servidor e de cliente.
- A ordem importa: o primeiro envolve os outros.
- Regra de negócio não entra aqui.

## observabilidade-no-grpc
- Três números por método: quantas chamadas, quantas falharam e quanto demoraram.
- Separe por código. NOT_FOUND não é queda do serviço.
- Monitorar só o status HTTP não mostra nada: é sempre 200.
- O OpenTelemetry já mede e liga os serviços sozinho.

## validacao-no-grpc
- O Protobuf confere o tipo, mas aceita vazio, negativo e gigante.
- Valide na entrada e responda INVALID_ARGUMENT com os campos.
- As regras podem morar no próprio contrato, com Protovalidate.
- Em stream, valide cada mensagem.

## autenticacao-no-grpc
- Use TLS mesmo dentro da rede.
- mTLS identifica o serviço, porque os dois lados mostram certificado.
- O token do usuário vai na metadata authorization.
- Não confie em um cabeçalho como x-user-id sem prova.

## autorizacao-no-grpc
- O caminho do método serve de chave para a tabela de permissões.
- Método fora da tabela deve ser negado.
- Ser atendente não basta: o pedido é da sua empresa?
- O tenant vem do token, e nunca do corpo do pedido.

## hardening-no-grpc
- Todo limite não definido é um convite para alguém passar dele.
- Limite o tamanho, as chamadas simultâneas e a idade da conexão.
- Desligue a reflection na internet.
- Cota por cliente, e não só no total.

## health-checks-no-grpc
- Existe um contrato oficial de health check. Não invente o seu.
- SERVING recebe chamadas, e NOT_SERVING não.
- Dá para informar o estado de cada serviço em separado.
- Liveness não deve depender do banco.

## balanceamento-no-grpc
- O balanceador comum escolhe por conexão, e o gRPC abre só uma.
- Resolva no cliente, com round_robin, ou em um proxy que entenda HTTP/2.
- No Kubernetes, um Service comum não divide as chamadas.
- Keepalive mantém viva a conexão que o proxy cortaria.

## desligar-um-servidor-grpc
- Primeiro mude o health check para NOT_SERVING.
- tryShutdown recusa novas chamadas e espera as que estão em andamento.
- Stream longo não termina sozinho. Encerre você.
- Tenha um limite: passou dele, force.

## tamanho-de-mensagens-no-grpc
- O padrão para receber é 4 MB, e quem recusa é quem recebe.
- Antes de aumentar, pagine ou use streaming.
- Compressão ajuda textos grandes, e atrapalha mensagens pequenas.
- Arquivo grande vai para o armazenamento, e na chamada vai só o endereço.

## fluxo-e-buffer-no-grpc
- Cada stream tem uma janela: quanto pode ser enviado antes de o outro lado ler.
- Janela cheia faz write devolver false. Espere o drain.
- Quem ignora isso guarda tudo na própria memória.
- Dado que envelhece deve ser juntado, e não enfileirado.

## depurar-grpc
- O grpcurl chama métodos pelo terminal, com JSON.
- Reflection deixa o servidor contar quais métodos tem.
- GRPC_VERBOSITY e GRPC_TRACE mostram a conexão por dentro.
- Erro de TLS costuma aparecer disfarçado de UNAVAILABLE.

## gateway-grpc
- O navegador não fala gRPC puro. Alguém precisa traduzir.
- Um BFF em NestJS é a opção mais simples para começar.
- O gateway junta várias chamadas em uma resposta.
- Repasse o prazo e o usuário, e traduza os erros.

## grpc-e-eventos
- gRPC espera a resposta. Os dois serviços precisam estar no ar.
- Evento avisa e segue. Quem recebe pode estar fora do ar.
- Perguntas são por gRPC, e consequências por evento.
- Corrente longa de chamadas síncronas multiplica a chance de falha.

## versionar-servicos-grpc
- Mudança compatível não precisa de versão nova.
- Quando quebra, crie loja.v2 ao lado de loja.v1.
- As duas usam a mesma regra por dentro.
- Só remova quando a métrica mostrar zero chamadas.

## cheat-sheet-de-grpc
- Contrato: campo novo ganha número novo, e número removido é reservado.
- Chamada: sempre com prazo, e repetição só do que é seguro repetir.
- Conexão: um cliente reaproveitado, com round_robin entre servidores.
- Produção: TLS, health check, limites e desligamento com calma.

## frota-de-entregas-com-grpc
- A central conversa com os entregadores por uma linha aberta nos dois sentidos.
- Cinco perigos guiam o projeto: contrato que quebra, espera sem fim, pedido repetido, queda e tela lenta.
- Quando o serviço de rotas falha, o pedido sai com um palpite, e avisa que é palpite.
- O gRPC não foi o mais rápido em tudo. A comparação com JSON está medida e contada.

## frota-de-entregas-com-grpc-contrato
- O contrato tem três serviços, e cada um cuida de um assunto.
- Na rede, viajam os números dos campos, e não os nomes.
- Uma coordenada é um número inteiro. Não há erro de arredondamento.
- As regras de repetição ficam num lugar só, junto da ligação.

## frota-de-entregas-com-grpc-evolucao
- Somar campos, valores e chamadas é seguro. Trocar número ou tipo, não.
- Campo que sai deixa o número reservado, para ninguém usar de novo.
- Um programa de 42 linhas compara o contrato de hoje com o primeiro.
- Um teste liga um cliente com o contrato velho na central nova.

## frota-de-entregas-com-grpc-dominio
- O domínio fala de pontos, entregadores e entregas. Nada de chamadas ou códigos.
- O menor caminho é calculado de verdade, numa cidade inventada de um milhão de esquinas.
- A conta para de tempos em tempos e pergunta se alguém ainda quer a resposta.
- O serviço gRPC em volta tem 27 linhas, e só traduz.

## frota-de-entregas-com-grpc-posicoes
- Pela mesma linha sobem posições e descem entregas.
- Cada posição tem um número. A central confirma de dez em dez.
- O aviso confiável de que a linha acabou é o evento status.
- O painel junta o que mudou em 100 milissegundos e manda só o último lugar de cada um.

## frota-de-entregas-com-grpc-prazos
- O serviço de rotas tem 300 milissegundos. Depois disso, vai um palpite.
- A desistência de quem pediu chega até a conta lá no fim.
- Com o aviso, 40 pedidos abandonados custaram 100 ms de processador, e não 3.245.
- A chave do pedido faz a repetição devolver a mesma entrega.

## frota-de-entregas-com-grpc-desempenho
- Em perguntas soltas, JSON por HTTP atendeu de 1,4 a 1,9 vez mais pedidos.
- Nos dados, o gRPC usou 118 bytes por pergunta, contra 398.
- Uma linha contínua foi duas vezes mais rápida que um pedido por posição.
- Cem posições num pedido só, em JSON, ganharam de todos. Só que não são ao vivo.

## frota-de-entregas-com-grpc-testes-e-entrega
- Cada teste abre serviços de verdade, em portas livres, e fecha no fim.
- Rotas de mentira falham e travam quando o teste manda.
- Oito defeitos plantados foram acusados, depois que três testes foram melhorados.
- Desligar com educação leva em conta as linhas que não terminam sozinhas.
