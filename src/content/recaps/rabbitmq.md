## o-que-e-rabbitmq
- O broker fica no meio: recebe, guarda e entrega mensagens.
- Quem envia não precisa conhecer quem recebe, nem esperar que ele esteja no ar.
- Absorve picos, permite repetir falhas e distribui uma mensagem a vários sistemas.
- Em troca, tudo fica assíncrono e há mais um servidor para cuidar.

## rabbitmq-ou-kafka
- RabbitMQ: roteamento rico e entrega com confirmação. Processou, sumiu.
- Kafka: um registro que fica guardado e pode ser relido por vários leitores.
- BullMQ: tarefas de uma aplicação, com agenda e tentativas prontas.
- NATS: mensagens leves e rápidas. Para guardar, use o JetStream.

## rodar-o-rabbitmq
- A imagem com o sufixo management traz o painel no navegador.
- Porta 5672 para as aplicações, 15672 para o painel.
- O usuário guest só entra a partir da própria máquina.
- Fixe o hostname, porque o RabbitMQ guarda os dados com o nome do nó.

## primeira-mensagem-no-rabbitmq
- O amqplib é o cliente mais usado em Node.js.
- assertQueue cria a fila se ela não existe. Se existe com outra configuração, dá erro.
- A mensagem é um Buffer. Converta com JSON.stringify e JSON.parse.
- Confirme com ack só depois de terminar o trabalho.

## exchanges-e-filas
- Ninguém publica direto em uma fila. Toda mensagem passa por uma exchange.
- O binding liga a exchange à fila. A routing key é a etiqueta da mensagem.
- Se duas filas combinam, cada uma recebe a sua cópia.
- Se nenhuma combina, a mensagem é descartada em silêncio.

## tipos-de-exchange
- Direct: a etiqueta precisa ser idêntica.
- Topic: o asterisco vale uma palavra, e a cerquilha vale zero ou mais.
- Fanout: todas as filas ligadas recebem.
- Na dúvida, comece com topic: ela também faz o papel das outras duas.

## vhosts-do-rabbitmq
- Cada vhost tem as próprias filas, exchanges e permissões.
- A conexão escolhe um vhost, e não enxerga os outros.
- Eles dividem memória, disco e CPU: não isolam consumo.
- Para produção e homologação, prefira servidores separados.

## conexoes-e-canais
- Conexão é cara e fica aberta. Canal é leve e vive dentro dela.
- Use uma conexão por processo e canais separados para publicar e consumir.
- Um erro de uso fecha o canal inteiro. Escute error e close.
- O amqplib reconecta sozinho com a opção recovery.

## garantias-de-entrega
- No máximo uma vez: pode perder, nunca repete.
- Pelo menos uma vez: não perde, pode repetir. É o padrão para negócio.
- Exatamente uma vez não existe quando há um efeito fora do broker.
- A garantia depende da corrente toda: publicar, guardar e consumir.

## durabilidade-no-rabbitmq
- Durable protege a fila e a exchange. Persistent protege a mensagem.
- Fila durável com mensagem não persistente volta vazia depois de reiniciar.
- Nas filas quorum, toda mensagem é gravada em disco.
- Só a confirmação do broker garante que a gravação aconteceu.

## publisher-confirms
- publish não espera resposta. Sem confirms, uma falha passa despercebida.
- Com createConfirmChannel, o broker responde ack ou nack para cada mensagem.
- Confirmado não quer dizer que alguma fila recebeu. Para isso, use mandatory.
- Sem resposta, publique de novo com o mesmo messageId.

## confirmacao-de-mensagens
- ack diz terminei, e a mensagem é apagada.
- Confirme depois do efeito, nunca antes.
- Sem requeue, a mensagem vai para a fila de mortos, se houver uma. Se não houver, some.
- Devolver na hora cria um laço que consome o servidor.

## prefetch-no-rabbitmq
- Prefetch é o máximo de mensagens entregues e ainda não confirmadas.
- Sem limite, um consumidor engole a fila e os outros ficam parados.
- Trabalho de CPU: 1 ou 2. Trabalho de rede: 10 a 100, medindo.
- Em Node, prefetch também é a sua concorrência.

## ordem-das-mensagens
- A fila é em ordem, mas vários consumidores terminam em tempos diferentes.
- Uma mensagem devolvida também sai da ordem.
- Você raramente precisa de ordem geral. Precisa de ordem por pedido ou por cliente.
- O single active consumer mantém um só trabalhando, com os outros de reserva.

## dead-letter-queue
- A DLQ recebe o que foi rejeitado, expirou ou não coube na fila.
- Configure na fila principal, com x-dead-letter-exchange.
- Sem DLQ, mensagem rejeitada é apagada.
- O cabeçalho x-death conta de onde ela veio e por quê.

## retry-no-rabbitmq
- Devolver na hora repete o erro sem parar. É preciso esperar.
- Desde a 4.3, filas quorum têm retry com atraso, sem filas extras.
- O modo clássico usa uma fila de espera com prazo, que devolve para a principal.
- Se você publica a cópia na mão, conte as tentativas em um cabeçalho seu.

## limite-de-entregas
- Filas quorum contam as entregas que falharam. O limite padrão é 20.
- Passou do limite: vai para a DLQ. Se não houver DLQ, é apagada.
- Desde a 4.3, reject e quedas contam. nack com devolução não conta.
- Reprocesse aos poucos, depois de corrigir a causa.

## consumidor-idempotente
- A mensagem vai chegar repetida um dia. O consumidor precisa estar pronto.
- Grave o messageId com chave única, na mesma transação do efeito.
- O ack vem depois do commit.
- Guarde também o conteúdo quando precisar auditar ou reprocessar: isso é o inbox.

## outbox-com-rabbitmq
- Salvar no banco e publicar são dois sistemas. Um pode falhar sem o outro.
- O outbox grava o evento na mesma transação do dado.
- Um relay lê as linhas pendentes, publica com confirms e marca como enviadas.
- Se o relay cair no meio, ele repete. Por isso, o consumidor é idempotente.

## envelope-de-mensagens
- Padronize os campos: messageId, type, timestamp, correlationId e a versão.
- O messageId identifica esta mensagem. O correlationId liga todas as da mesma operação.
- Mande o necessário para quem recebe trabalhar, e não a tabela inteira.
- Arquivo grande vai para o storage. Na mensagem, vai o endereço.

## nomes-no-rabbitmq
- Exchange por domínio, routing key com o que aconteceu, fila com o nome de quem consome.
- Evento no passado, comando no imperativo.
- Vá do geral para o específico, para os curingas funcionarem.
- Não coloque ambiente nem id de cliente no nome.

## comando-ou-evento
- Comando: faça isto. Tem um responsável e pode ser recusado.
- Evento: isto aconteceu. Zero ou muitos podem reagir, e ninguém pode recusar.
- Comando usa direct e uma fila. Evento usa topic e uma fila por interessado.
- Um evento que exige um certo consumidor é um comando disfarçado.

## versionar-mensagens
- Acrescentar um campo opcional não quebra ninguém.
- Remover, renomear ou mudar o tipo quebra os consumidores antigos.
- Mudança que quebra pede versão nova, com as duas publicadas por um tempo.
- O leitor deve ignorar o que não conhece.

## tipos-de-fila
- Quorum: replicada e segura. É a escolha para dados de negócio.
- Classic: vive em um servidor só. Serve para filas temporárias e descartáveis.
- Stream: um registro que não apaga ao ler, para vários leitores e releitura.
- As antigas filas espelhadas foram removidas no RabbitMQ 4.

## cluster-do-rabbitmq
- Use um número ímpar de nós: três é o começo, e cinco para mais tolerância.
- A fila quorum funciona enquanto a maioria das cópias está de pé.
- Cluster sozinho não copia mensagens. Quem copia é o tipo da fila.
- Todos os nós na mesma região: a rede precisa ser rápida.

## proteger-o-broker
- Com memória ou disco no limite, o broker bloqueia quem publica.
- Toda fila deve ter um tamanho máximo.
- Com reject-publish, o producer fica sabendo que não coube. Com drop-head, a mais antiga some.
- Fila longa é sintoma. O remédio é consumir mais rápido ou publicar menos.

## mudar-topologia-sem-parar
- Argumentos de fila e tipo de exchange não podem ser alterados.
- Crie a fila nova, ligue em paralelo, migre os consumidores e remova a antiga.
- Prefira políticas para limites e DLX: elas mudam sem recriar a fila.
- Atualize o servidor um nó por vez, seguindo as versões suportadas.

## usuarios-e-permissoes-no-rabbitmq
- Crie um usuário para cada aplicação. Senha dividida ninguém consegue trocar.
- São três permissões por vhost: configure, write e read, cada uma com um padrão de nomes.
- Apague o guest em produção.
- Aplicação não precisa da tag administrator.

## seguranca-do-rabbitmq
- Use amqps, na porta 5671, sempre que o tráfego sair da rede privada.
- Certificado vence. Automatize a troca e alerte antes.
- Limite o tamanho da mensagem, das filas e o número de conexões.
- O painel nunca fica aberto na internet.

## metricas-do-rabbitmq
- Ready são as que esperam. Unacked são as que alguém pegou e não confirmou.
- Ready subindo: falta consumo. Unacked alto e parado: consumidor travado.
- DLQ maior que zero merece alerta.
- O plugin rabbitmq_prometheus expõe tudo na porta 15692.

## logs-e-tracing-no-rabbitmq
- Registre fila, routing key, messageId, correlationId e a tentativa.
- O correlationId entra no cabeçalho ao publicar e é repassado a cada nova mensagem.
- Com OpenTelemetry, o traceparent faz esse papel automaticamente.
- Não registre o conteúdo com dados pessoais.

## work-queues
- Vários consumidores na mesma fila dividem as mensagens.
- Mais workers, mais vazão, até o limite do que vem depois.
- Use prefetch, ack no fim e efeito idempotente.
- Para agenda e prioridade de jobs em Node, o BullMQ costuma ser mais direto.

## pub-sub-no-rabbitmq
- Cada serviço cria a própria fila e a liga à exchange de eventos.
- Um serviço fora do ar não atrapalha os outros. A fila dele espera.
- Reprocessar em um não repete nos outros.
- Instâncias do mesmo serviço dividem a mesma fila.

## saga-com-rabbitmq
- Cada passo faz a sua parte e publica um evento. O próximo reage.
- Não há como voltar no tempo. Desfaz-se com uma nova ação, a compensação.
- Guarde o estado do processo em algum lugar, para saber onde parou.
- Compensação que falha precisa de gente: mande para a quarentena.

## rpc-no-rabbitmq
- O pedido leva replyTo e correlationId. A resposta volta com o mesmo id.
- O direct reply-to evita criar uma fila para as respostas.
- Sempre defina um prazo. O outro lado pode não existir.
- Se você precisa da resposta para continuar, prefira HTTP ou gRPC.

## rabbitmq-com-nestjs
- Transport.RMQ transforma métodos do controller em consumidores.
- EventPattern é para eventos. MessagePattern espera resposta, como um RPC.
- Ligue noAck false e confirme no fim do método.
- O NestJS embrulha a mensagem em um formato próprio. Com sistemas de fora, confira o que chega.

## cheat-sheet-de-rabbitmq
- Fila quorum, mensagem persistente, confirm ao publicar e ack no fim.
- Toda fila com DLQ, limite de entregas e tamanho máximo.
- reject devolve contando falha. nack devolve sem contar, desde a 4.3.
- Alerta para DLQ, backlog, unacked e alarmes do servidor.

## pizzarias-com-rabbitmq
- A central recebe o pedido, procura uma loja com vaga, cobra e manda assar.
- Cinco perigos guiam o desenho: loja muda, mensagem perdida, mensagem repetida, dinheiro sem pizza e servidor que cai.
- Cada serviço tem o próprio banco, e eles só conversam por mensagens.
- O projeto roda com três RabbitMQ, e derrubamos um deles várias vezes.

## pizzarias-com-rabbitmq-arquitetura
- Um fato conta algo que já aconteceu, e uma ordem pede algo que pode ser recusado.
- As regras são funções puras: entra o estado e a mensagem, sai o estado novo e o que enviar.
- Cada serviço anota tudo num caderno, com uma gravação só.
- Central, caixa e loja usam o mesmo correio e regras diferentes.

## pizzarias-com-rabbitmq-saga
- Não existe transação que cubra três bancos, então cada passo ganha um passo contrário.
- O pedido é uma ficha com a situação atual e a loja da vez.
- Todo passo tem prazo, e o prazo vencido também é um fato.
- Resposta atrasada ou repetida não muda nada.

## pizzarias-com-rabbitmq-recibos
- A mensagem a enviar é gravada junto com a mudança que a causou.
- Ela só sai do caderno depois do recibo do RabbitMQ.
- Quem recebe risca o número da mensagem, e a segunda via não faz efeito.
- Conexão e canal caem por motivos diferentes, e o correio se recupera dos dois.

## pizzarias-com-rabbitmq-esperas
- Uma fila sem leitor, com validade, funciona como despertador.
- Quem falha volta para a própria fila e espera cada vez mais.
- Depois de seis entregas, a mensagem vai para as mortas e não atrapalha mais ninguém.
- Consertada a causa, um comando devolve cada uma ao lugar de onde saiu.

## pizzarias-com-rabbitmq-cluster
- Cada fila tem três cópias, e uma mensagem só ganha recibo quando duas a guardaram.
- Com um servidor fora, a maioria continua trabalhando.
- Os programas usam um nome só e se reconectam a quem estiver de pé.
- Uma configuração reduziu de um minuto para segundos o tempo de perceber a queda.

## pizzarias-com-rabbitmq-desempenho
- Pedir recibo por lote enviou cerca de trinta vezes mais que pedir um por um.
- Segurar muitas mensagens ajuda tarefas instantâneas e atrapalha as demoradas.
- Sem confirmação de leitura, a queda de um programa perdeu 900 de mil mensagens.
- A rede inteira completou cerca de mil pedidos por segundo, com o forno instantâneo.

## pizzarias-com-rabbitmq-testes-e-entrega
- Os testes ligam central, caixa e lojas de verdade, com prazos curtos.
- Cada perigo do primeiro artigo tem um teste que o provoca.
- Um comando sobe três RabbitMQ, quatro serviços e um banco de mentira.
- Ao desligar, cada serviço termina o que tem na mão e envia o que falta.
