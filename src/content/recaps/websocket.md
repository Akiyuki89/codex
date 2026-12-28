## tempo-real-na-web
- Polling pergunta de tempos em tempos. É simples e desperdiça chamadas.
- SSE é um canal só de ida: o servidor fala, e o navegador ouve.
- WebSocket é de mão dupla. Use quando os dois lados falam.
- Escolha pelo sentido da conversa, e não pela moda.

## conexao-websocket
- A conexão começa como HTTP e depois fica aberta para os dois lados.
- O navegador já traz a classe WebSocket. No Node, use o pacote ws.
- São quatro eventos: open, message, close e error.
- Em produção, use sempre wss, a versão criptografada.

## conexao-persistente
- Em REST, qualquer servidor atende qualquer pedido. Em WebSocket, a conexão mora em um só.
- O que está na memória do servidor some quando ele reinicia.
- Guarde na memória só o que dá para reconstruir. O resto vai para o banco ou o Redis.

## websocket-ou-socket-io
- Socket.IO não é WebSocket: é um protocolo próprio que usa WebSocket por baixo.
- Um cliente WebSocket comum não conversa com um servidor Socket.IO.
- Aplicação web comum: Socket.IO poupa semanas.
- Protocolo binário, dispositivos ou clientes de terceiros: WebSocket puro.

## handshake-do-websocket
- O cliente manda um GET com Upgrade websocket. O servidor responde 101.
- Depois do 101, não há mais HTTP: são quadros de mensagem na mesma conexão TCP.
- O CORS não protege WebSocket. Confira o cabeçalho Origin.
- O proxy precisa ser configurado para repassar o upgrade.

## mensagens-do-websocket
- Uma mensagem chega inteira, como texto ou binário.
- Use um envelope fixo, com type, requestId e payload.
- Nunca confie no que chega: valide o formato e limite o tamanho.
- Prefira ignorar um type desconhecido a derrubar a conexão.

## heartbeat-do-websocket
- Se o celular perde o sinal, o servidor não recebe aviso. A conexão parece viva.
- O servidor manda ping, e o navegador responde pong sozinho.
- Sem resposta até a rodada seguinte, encerre com terminate.
- De 25 a 30 segundos costuma ser bom, e ainda evita que o proxy corte por inatividade.

## reconexao-do-websocket
- O navegador não reconecta sozinho. O código é seu.
- Espere cada vez mais, com um sorteio, para nem todos voltarem juntos.
- Ao voltar: autentique, entre nas salas de novo e busque o que perdeu.
- Um cursor com o último id recebido resolve a maioria dos casos.

## ack-e-retry-no-websocket
- O send só coloca a mensagem na saída. Ele não confirma a entrega.
- Mande um requestId e espere um ack com o mesmo id.
- Sem ack no prazo, repita com o mesmo id.
- O servidor reconhece o id repetido e não processa duas vezes.

## canais-no-websocket-puro
- Uma sala é um Map do nome para um Set de conexões.
- Ao fechar a conexão, tire-a de todas as salas, ou a memória vaza.
- Transforme em texto uma vez só, antes do laço.
- Com dois servidores, a tabela de um não conhece a do outro.

## o-que-e-socket-io
- emit envia um evento com nome, e on escuta.
- Salas agrupam conexões, e namespaces separam áreas da aplicação.
- Middlewares rodam antes de a conexão ser aceita.
- Cliente e servidor precisam ser Socket.IO, em versões compatíveis.

## ciclo-de-vida-no-socket-io
- O cliente reconecta sozinho quando a rede cai.
- Se o servidor desconectou ou o middleware recusou, ele não tenta de novo.
- O id do socket muda a cada conexão. Não use como id do usuário.
- A recuperação de estado devolve salas e mensagens perdidas em quedas curtas.

## salas-no-socket-io
- join coloca na sala, e leave tira. Ao desconectar, a saída é automática.
- io.to envia para todos da sala. socket.to envia para todos, menos quem enviou.
- Uma sala por usuário alcança todas as abas e aparelhos dele.
- Só o servidor coloca alguém em uma sala.

## namespaces-no-socket-io
- Namespace separa partes da aplicação, como /chat e /admin.
- Cada um tem os próprios middlewares, eventos e salas.
- Todos usam a mesma conexão de rede.
- Sem middleware, qualquer um conecta. A separação não protege sozinha.

## contrato-de-eventos
- Use um padrão de nome, como assunto:acao.
- Declare os tipos em um arquivo que o cliente e o servidor importam.
- Tipo some quando o código roda. Valide os dados no servidor.
- Aceite versões antigas: há abas abertas há dias.

## confirmacoes-no-socket-io
- emitWithAck devolve uma promise com a resposta do outro lado.
- Sem timeout, a promise pode esperar para sempre.
- A opção retries repete o envio, e o servidor precisa reconhecer a repetição.
- Prazo estourado não significa que não chegou.

## autenticacao-no-websocket
- Autentique no handshake, antes de aceitar qualquer evento.
- No Socket.IO, use a opção auth. No navegador puro, cookie ou um bilhete de uso único.
- Não mande token na URL: ela fica nos logs.
- A conexão dura mais que o token. Desconecte quando ele vencer.

## autorizacao-em-tempo-real
- Confira a permissão ao entrar na sala e ao enviar.
- Sala não é barreira de segurança: é só um grupo.
- Use o tenant do token, e nunca o que veio no evento.
- Se a permissão for retirada, tire a pessoa da sala na hora.

## seguranca-do-websocket
- wss sempre, origem conferida e autenticação na entrada.
- Limite o tamanho, o ritmo e as conexões por usuário.
- Valide todo evento. O cliente é território de quem está do outro lado.
- Texto de usuário vai para a tela como texto, e nunca como HTML.

## presenca-online
- Uma pessoa pode ter várias conexões. Está online se houver ao menos uma.
- Guarde no Redis com prazo de validade, para o caso de o servidor cair.
- Espere alguns segundos antes de anunciar que alguém saiu.
- Avise só quem precisa saber, e não todo mundo.

## entrega-de-mensagens-em-tempo-real
- Quem está desconectado não recebe. Nada fica guardado por padrão.
- Grave no banco, depois avise. O banco é a verdade.
- O cliente guarda o último id e pede o que falta ao voltar.
- O cliente ignora o id que já tem.

## websocket-em-varios-servidores
- Uma conexão vive em um servidor só. A sala pode estar espalhada em vários.
- O envio local não chega aos conectados em outra instância.
- A solução é um canal comum: cada servidor publica nele e escuta dele.
- O erro só aparece com mais de uma instância, quase sempre em produção.

## adapter-redis-do-socket-io
- O adapter leva o envio de um servidor para os outros pelo Redis.
- O de Pub/Sub é simples. O de Streams aguenta quedas curtas e permite recuperar a sessão.
- O Redis vira dependência crítica: sem ele, os servidores ficam isolados.
- O adapter não substitui sticky sessions.

## sticky-sessions
- WebSocket puro não precisa: a conexão já nasce presa a um servidor.
- O long polling do Socket.IO são vários pedidos, e todos devem ir ao mesmo lugar.
- Sem afinidade, o sintoma é o erro 400 com Session ID unknown.
- Usando só WebSocket, a afinidade é dispensável.

## gateway-de-tempo-real
- Backplane é o canal que liga os servidores de conexão.
- O gateway só autentica, cuida das salas e repassa. Não tem regra de negócio.
- Assim, um deploy da regra não derruba as conexões.
- Comece com Redis. Troque quando medir que ele é o limite.

## salas-em-escala
- O custo é mensagens vezes pessoas. Os dois lados da conta podem ser cortados.
- Junte várias mudanças em uma mensagem só.
- Divida a sala em partes, espalhadas por servidores.
- Em sala gigante, ninguém lê tudo. Envie uma amostra.

## payload-em-tempo-real
- O maior ganho vem de enviar menos campos e menos vezes.
- JSON é legível e suficiente para a maioria.
- Binário ajuda com muitos números ou esquema fixo. Em objetos pequenos, quase não muda.
- Compressão troca rede por CPU e memória em cada conexão.

## flood-em-tempo-real
- Throttle envia no máximo uma vez a cada intervalo. Debounce espera a pessoa parar.
- No cliente é gentileza. No servidor é regra.
- Conte por usuário, e não só por conexão.
- Cada evento tem o próprio limite: digitar não é o mesmo que enviar.

## backpressure-no-websocket
- send não espera o cliente ler. O que não saiu fica na memória do servidor.
- bufferedAmount diz quantos bytes estão presos.
- Dado que envelhece deve ser descartado, e não enfileirado.
- Passou do limite, desconecte: ele volta e busca o estado atual.

## handlers-rapidos
- Todas as conexões do servidor dividem um só event loop.
- Toda chamada a banco ou API precisa de prazo.
- Trabalho pesado vai para a fila, e o resultado volta por evento.
- Um erro sem try/catch em ouvinte async pode derrubar o processo.

## observabilidade-de-websocket
- Conexões ativas por servidor, mensagens por segundo e tempo por evento.
- Conte os motivos de desconexão. Um salto em um deles aponta a causa.
- Registre eventos importantes, e não cada mensagem.
- Um span por evento, e não por conexão.

## chat-em-tempo-real
- Cada conversa é uma sala, e cada mensagem é gravada antes de ser enviada.
- O id criado no cliente evita mensagens repetidas.
- Lida guarda-se por pessoa: até qual id ela leu.
- Ao reconectar, busque o que veio depois do último id.

## notificacoes-em-tempo-real
- Envie para a sala do usuário, e todas as abas recebem.
- Notificação importante é gravada, e o contador vem do banco.
- Se só o servidor fala, SSE resolve com menos peças.
- Agrupe avisos parecidos.

## streaming-de-estado
- Ao conectar, envie o estado inteiro. Depois, só as diferenças.
- Numere as versões. Se faltar uma, peça a foto de novo.
- Envie em ritmo fixo, juntando as mudanças do intervalo.
- Valor que será substituído logo pode ser descartado.

## colaboracao-em-tempo-real
- Trava: um edita por vez. É simples e atende muita gente.
- Último vence: bom para campos soltos, ruim para texto.
- OT e CRDT juntam as edições sem perder nenhuma. Use uma biblioteca.
- Guarde quem mudou o quê, para poder voltar atrás.

## websocket-com-nestjs
- O gateway é uma classe com métodos para cada evento.
- O retorno do método vira a resposta do ack.
- Guards rodam a cada evento, e não na conexão. Autentique em um middleware do Socket.IO.
- Para vários servidores, troque o adapter na inicialização.

## cheat-sheet-de-websocket
- Só o servidor fala? SSE. Os dois? WebSocket. Quer tudo pronto? Socket.IO.
- Grave antes de avisar, e recupere pelo último id.
- Autentique na entrada, autorize por sala e limite tamanho e ritmo.
- Com mais de um servidor: adapter, e sticky session se houver long polling.

## quadro-branco-com-websocket
- Todos veem o mesmo desenho, na mesma ordem, mesmo riscando ao mesmo tempo.
- Cinco perigos guiam o projeto: conflito, queda, gente demais, cliente lento e quem envia sem parar.
- O servidor junta tudo em 30 batidas por segundo, em vez de repassar cada ponto.
- Com 300 pessoas, o jeito comum atrasou 2 segundos. Este ficou em 32 milissegundos.

## quadro-branco-com-websocket-mensagens
- Números pequenos ocupam um byte. Só os grandes gastam mais.
- O primeiro ponto vai inteiro. Os outros são a distância até o anterior.
- A leitura confere cada limite. Mensagem cortada vira erro, e não desenho estranho.
- O mesmo arquivo serve para o navegador e para o servidor.

## quadro-branco-com-websocket-ordem
- O desenho é o resultado de uma lista de operações, aplicada em ordem.
- Só o servidor dá o número de ordem. O relógio de cada computador não conta.
- Duas regras bastam: quem começou depois fica por cima, e apagado não volta.
- Cada pessoa tem um marcador de até onde já recebeu.

## quadro-branco-com-websocket-queda
- Cada operação tem um número, dado por quem a fez: 1, 2, 3.
- Ao voltar, o servidor diz até qual número já guardou. O resto é reenviado.
- O servidor só confirma o que já está escrito no diário.
- Sem rede, os pedaços do mesmo traço se juntam numa mensagem.

## quadro-branco-com-websocket-tela
- O traço de quem desenha aparece no mesmo quadro de animação, sem esperar o servidor.
- Duas telas sobrepostas separam o confirmado do que está a caminho.
- Emendar é barato. Redesenhar tudo na ordem certa fica para o silêncio.
- O cursor dos outros é passageiro: some em três segundos se nada chegar.

## quadro-branco-com-websocket-freios
- Rede entupida: o servidor para de mandar e deixa o marcador onde está.
- Excesso de envio: o servidor para de ler aquela linha, sem jogar nada fora.
- Mensagem inválida, grande demais ou de outro site: a linha é fechada.
- Quem não responde ao pulso é desligado.

## quadro-branco-com-websocket-desempenho
- Repassar tudo cresce com o quadrado: o dobro de gente, quatro vezes mais mensagens.
- Com 300 pessoas, o processador do servidor caiu de 101% para 8%.
- Com 50 pessoas, o jeito simples é mais rápido. A escolha depende do tamanho.
- Trezentas pessoas caíram juntas e voltaram em meio segundo.

## quadro-branco-com-websocket-testes-e-entrega
- Cada ponto desenhado no teste leva uma marca, para procurar faltas e repetições.
- O servidor é morto com kill -9 de verdade, em outro processo.
- Sete defeitos plantados foram acusados. Alguns escaparam antes, e os testes melhoraram.
- Na entrega, o proxy precisa conhecer WebSocket e ter um tempo limite maior.
