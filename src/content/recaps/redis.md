## o-que-e-redis
- Redis é um programa que guarda dados na memória e os entrega pela rede.
- Cada dado fica sob um nome, chamado chave.
- A memória é muito mais rápida que o disco, mas é menor e se apaga sem energia.
- Além de textos, ele guarda listas, fichas, conjuntos, rankings e mais.
- Ele costuma trabalhar ao lado de um banco em disco, e não no lugar dele.

## redis-e-banco-relacional
- O banco relacional guarda tabelas ligadas entre si e responde a perguntas inventadas na hora.
- O Redis responde muito rápido, desde que você saiba o nome da chave.
- Dinheiro, contratos e histórico moram no banco relacional.
- O Redis fica com o que é quente, curto ou pode ser refeito.
- A maioria dos sistemas usa os dois juntos.

## casos-de-uso-do-redis
- Cache é o uso mais comum: guardar por um tempo uma resposta que custou caro.
- Sessões, contadores, limites e filas vêm logo depois.
- Cada trabalho combina com um tipo de dado do Redis.
- O ponto comum é precisar de resposta rápida para muita gente ao mesmo tempo.

## quando-nao-usar-redis
- Não use para dados que não cabem na memória.
- Não use para perguntas variadas, com junção de tabelas.
- Não use como única cópia do que não pode sumir, sem planejar a gravação.
- Se o banco atual já responde rápido, o Redis é mais uma peça para cuidar.

## uma-thread-no-redis
- Os comandos são executados um de cada vez, em ordem.
- Por isso nenhum comando vê o trabalho do outro pela metade.
- Cada comando costuma levar microssegundos, e a fila anda depressa.
- Um único comando demorado faz todo mundo esperar.

## operacoes-atomicas-no-redis
- Atômico quer dizer inteiro: ninguém vê nem interrompe a operação pela metade.
- Todo comando do Redis é atômico.
- Ler, calcular no programa e gravar são três passos, e alguém pode entrar entre eles.
- Prefira o comando que já faz a conta, como INCR.
- Para vários passos, use MULTI, scripts ou funções.

## persistencia-opcional-no-redis
- Sem persistência, desligar o Redis apaga tudo.
- RDB tira uma foto da memória de tempos em tempos.
- AOF anota cada mudança em um diário.
- Dá para usar os dois, um só ou nenhum.
- Para cache puro, desligar a persistência é uma escolha válida.

## por-que-o-redis-e-rapido
- O dado já está na memória, sem espera pelo disco.
- Cada tipo usa uma estrutura feita para a sua pergunta.
- Não há trancas: um comando por vez.
- O protocolo é curto e direto.
- Quase sempre, a viagem pela rede demora mais que o trabalho.

## threads-de-io-no-redis
- A thread principal executa todos os comandos, um por vez.
- Threads de fundo fecham arquivos, gravam no disco e apagam coisas grandes.
- Threads de entrada e saída leem e respondem pela rede; vêm desligadas.
- A opção io-threads liga esse reforço e exige reiniciar.
- Só vale a pena com muito tráfego e vários núcleos livres.

## resp-protocolo-do-redis
- RESP é o combinado de como escrever pedidos e respostas.
- O primeiro caractere da resposta diz o tipo dela.
- Cada texto viaja com o tamanho na frente, então qualquer conteúdo cabe.
- RESP2 é o padrão ao conectar; HELLO 3 troca para RESP3.
- No dia a dia, a biblioteca cuida disso por você.

## licencas-e-versoes-do-redis
- Até a 7.2, a licença era BSD, das mais livres.
- A 7.4 trouxe RSALv2 e SSPLv1, que não são de código aberto pela OSI.
- Desde o Redis 8 há uma terceira opção, a AGPLv3, que é.
- Usar o Redis dentro do seu sistema continua gratuito.
- JSON, busca, séries temporais e Bloom já vêm no Redis 8.

## instalar-redis-no-linux-e-macos
- No Ubuntu e no Debian, use o repositório oficial do Redis para ter a versão nova.
- No macOS, o caminho é o Homebrew.
- O teste final é sempre o mesmo: PING responde PONG.
- A chave de assinatura do repositório mudou em dezembro de 2026; tutoriais antigos falham.

## redis-no-windows
- Não existe versão oficial do Redis para Windows.
- Com Docker, um comando sobe o Redis.
- Com WSL, você ganha um Linux dentro do Windows e instala nele.
- Nos dois casos, os programas do Windows acessam por localhost na porta 6379.
- Evite instaladores antigos para Windows: pararam em versões muito velhas.

## conectar-com-redis-cli
- Digite redis-cli para abrir a conversa com o servidor da sua máquina.
- Use -h, -p e -u para falar com outro servidor.
- Aspas na resposta indicam texto; integer indica número; nil indica nada.
- help seguido do comando explica como usá-lo.
- Evite escrever a senha na linha de comando.

## redis-conf
- redis.conf é um texto com uma regra por linha: nome e valor.
- CONFIG GET mostra a regra que está valendo agora.
- CONFIG SET muda na hora, mas some ao reiniciar.
- CONFIG REWRITE grava no arquivo o que foi mudado.
- Sem dizer qual arquivo usar, o servidor roda com os padrões.

## clientes-e-pool-no-redis
- Cliente é a biblioteca que fala com o Redis no lugar do seu programa.
- Abra a conexão uma vez, ao ligar o programa, e reaproveite.
- Pool é um conjunto de conexões prontas, emprestadas e devolvidas.
- Comandos que ficam esperando, como BLPOP, pedem uma conexão só para eles.
- Trate o evento de erro: sem isso, uma queda derruba o programa em Node.js.

## redis-insight
- Redis Insight é a tela oficial do Redis, para Windows, macOS, Linux e Docker.
- O Browser mostra as chaves em árvore e deixa editar.
- O Workbench roda comandos com ajuda e mostra resultados formatados.
- Há análise de memória, lista de comandos lentos e monitor ao vivo.
- Cuidado ao apontar para produção: um clique apaga de verdade.

## strings-no-redis
- String guarda qualquer sequência de bytes: texto, número, JSON pronto.
- O limite é 512 MB por valor, mas o bom tamanho é bem menor.
- Há ordens para ler ou trocar só um pedaço do texto.
- Se o texto é um número, INCR e INCRBY fazem a conta no servidor.

## hashes-no-redis
- Hash é uma ficha: vários pares de campo e valor em uma chave.
- Dá para ler ou mudar um campo sem tocar nos outros.
- HINCRBY soma em um campo, sem ler antes.
- HGETALL traz tudo; em fichas enormes, prefira HSCAN.
- Não há campos dentro de campos; para isso existe o tipo JSON.

## listas-no-redis
- Lista guarda itens em ordem, e itens repetidos são permitidos.
- Colocar e tirar pelas pontas é instantâneo, seja qual for o tamanho.
- Entrar por um lado e sair pelo outro dá uma fila.
- BLPOP espera até chegar algo, sem perguntar toda hora.
- LTRIM mantém só os mais recentes.

## sets-no-redis
- Set guarda itens únicos: repetir não muda nada.
- Perguntar se um item está lá é instantâneo.
- Dá para cruzar grupos: quem está nos dois, em qualquer um, só no primeiro.
- Não há ordem garantida; para ordem, use sorted set.
- SMEMBERS em conjunto enorme trava a fila; use SSCAN.

## sorted-sets-no-redis
- Cada item, chamado de membro, tem um número, chamado de score.
- O Redis mantém tudo em ordem de score, do menor para o maior.
- ZRANGE lê por posição, por pontuação ou por ordem alfabética.
- O score pode ser uma data: assim se fazem agendas.
- Membro não se repete; somar pontos é com ZINCRBY.

## streams-no-redis
- Stream é um diário: só se acrescenta no fim.
- Cada evento ganha um ID com o horário e um contador.
- Ler não apaga; vários leitores podem ler o mesmo evento.
- XREAD com BLOCK espera por novidades.
- Sem MAXLEN ou XTRIM, ele cresce para sempre.

## bitmaps-e-hyperloglog
- Bitmap é uma cartela de sim e não, um quadradinho por pessoa.
- Cem milhões de pessoas cabem em cerca de 12 MB.
- HyperLogLog conta quantos diferentes passaram, com erro típico de 0,81%.
- Ele ocupa no máximo 12 KB, seja qual for o total.
- O HyperLogLog não sabe dizer quem passou, só quantos.

## bitfield-no-redis
- BITFIELD trata uma string como uma régua de números pequenos.
- Você escolhe quantos bits cada número usa, como u8 ou u4.
- Dá para ler, gravar e somar vários em uma ordem só.
- OVERFLOW decide o que fazer quando o número passa do limite.

## bloom-cuckoo-e-topk-no-redis
- Elas trocam um pouco de exatidão por muita economia de memória.
- Bloom responde se algo já foi visto: o não é certeza, o sim é provável.
- Cuckoo faz o mesmo e permite apagar.
- Count-Min conta repetições; Top-K guarda os mais frequentes.
- t-digest calcula percentis, como o tempo de espera de 95% dos clientes.

## series-temporais-no-redis
- Série temporal é uma lista de pares: horário e número.
- TS.RANGE resume por período, como a média de cada minuto.
- RETENTION apaga sozinho o que ficou velho.
- Regras criam resumos automáticos em outra série.
- Etiquetas deixam buscar várias séries de uma vez.

## geoespacial-no-redis
- Cada ponto tem longitude, latitude e um nome, nesta ordem.
- GEOSEARCH acha o que está dentro de um círculo ou retângulo.
- GEODIST mede a distância em linha reta.
- Por dentro é um sorted set, então ZREM apaga um ponto.

## json-no-redis
- O tipo JSON guarda o documento já entendido, e não como texto.
- O caminho, como $.itens[0].nome, aponta para um pedaço.
- Dá para somar, acrescentar em listas e apagar partes no servidor.
- No Redis 8 já vem incluído.
- Ocupa mais memória que um hash ou um texto.

## busca-e-vetores-no-redis
- Vetor é uma lista de números que descreve uma coisa.
- Coisas parecidas têm vetores próximos.
- VADD guarda um vetor com nome; VSIM acha os mais próximos.
- Dá para filtrar por características ao mesmo tempo.
- Quem transforma texto em vetor é um modelo de IA, fora do Redis.

## ft-search-no-redis
- Um índice observa chaves com certo começo e guarda como encontrá-las.
- TEXT serve para palavras, TAG para valores exatos, NUMERIC para faixas.
- FT.SEARCH procura; FT.AGGREGATE agrupa e soma.
- Chaves novas entram no índice sozinhas.
- O índice ocupa memória e deixa a escrita um pouco mais lenta.

## estruturas-internas-do-redis
- Coleções pequenas ficam em uma tira compacta, a listpack.
- Ao crescer, viram uma estrutura maior e mais rápida de procurar.
- OBJECT ENCODING mostra qual está em uso.
- A troca acontece sozinha, e normalmente não volta atrás.
- Os limites são ajustáveis no redis.conf.

## set-get-del-e-exists
- SET grava e, se a chave já existe, troca sem avisar.
- GET lê; nil quer dizer que a chave não existe.
- DEL apaga e diz quantas chaves apagou.
- EXISTS responde 1 ou 0, sem trazer o valor.
- SET também apaga o prazo de validade, a não ser com KEEPTTL.

## mget-e-mset
- MGET lê várias chaves e devolve na ordem pedida.
- MSET grava várias, todas juntas, sem ninguém no meio.
- MSETNX só grava se nenhuma delas existir.
- MSETEX, da versão 8.4, grava várias com prazo.
- No cluster, as chaves precisam estar no mesmo lugar.

## rename-copy-e-unlink
- RENAME troca o nome e passa por cima do que houver no destino.
- RENAMENX só troca se o destino estiver livre.
- COPY duplica uma chave, com prazo e tudo.
- UNLINK apaga como DEL, mas faz a limpeza pesada ao fundo.

## sort-no-redis
- SORT ordena listas, sets e sorted sets sem mudar o original.
- De fábrica ele só entende números; ALPHA ordena texto.
- BY ordena por um valor guardado em outra chave, e GET traz outros dados.
- STORE guarda o resultado em uma lista.
- Com muitos itens é lento; para ordem permanente, use sorted set.

## nomear-chaves-no-redis
- Use dois-pontos para separar os níveis, do geral ao específico.
- Comece pelo nome do sistema quando o Redis é dividido.
- Mantenha o nome curto, mas legível.
- Junte a montagem dos nomes em um só lugar do código.
- Nunca coloque senha, CPF ou e-mail dentro do nome.

## incr-e-decr
- INCR soma um e devolve o novo valor, tudo em um passo.
- Chave que não existe começa do zero.
- INCRBY soma quanto você quiser; números negativos subtraem.
- INCRBYFLOAT aceita decimais, mas evite para dinheiro.
- INCREX, da versão 8.8, soma com limite e prazo.

## scan-no-redis
- SCAN devolve um punhado de chaves e um número para continuar.
- Repita com esse número até ele voltar a ser zero.
- MATCH filtra pelo nome; COUNT sugere o tamanho do punhado.
- Uma chave pode aparecer repetida, e um punhado pode vir vazio.
- HSCAN, SSCAN e ZSCAN fazem o mesmo dentro de uma coleção.

## type-e-object-no-redis
- TYPE diz qual é o tipo da chave.
- OBJECT ENCODING diz como ela está guardada por dentro.
- OBJECT IDLETIME diz há quantos segundos ninguém a usa.
- OBJECT FREQ diz quão popular ela é, quando a política é LFU.
- Juntos, eles respondem o que é, quanto pesa e se ainda serve.

## bancos-numerados-no-redis
- Um servidor traz 16 bancos, numerados de 0 a 15.
- SELECT troca de banco, e a mesma chave pode existir em cada um.
- Todos dividem a mesma memória, a mesma fila e a mesma configuração.
- No Redis Cluster, só existe o banco 0.
- Prefira prefixo no nome, ou um servidor por sistema.

## expire-ttl-e-persist
- EXPIRE põe o prazo em segundos; PEXPIRE, em milissegundos.
- TTL mostra quanto falta: -1 é sem prazo, -2 é chave que não existe.
- PERSIST tira o prazo.
- EXPIREAT marca um horário exato em vez de uma duração.
- Mudar o conteúdo com HSET ou INCR não mexe no prazo; um SET comum apaga.

## set-com-ex-nx-e-xx
- EX e PX gravam o valor já com prazo.
- NX grava só se a chave não existir; XX, só se existir.
- NX com EX, juntos, são a base de travas e de evitar repetição.
- GET devolve o valor antigo enquanto grava o novo.
- IFEQ, da 8.4, grava só se o valor atual for o esperado.

## expiracao-em-campos-de-hash
- Desde o Redis 7.4, cada campo de um hash pode ter o próprio prazo.
- HEXPIRE põe o prazo; HTTL mostra quanto falta; HPERSIST tira.
- HSETEX, da versão 8, grava e põe o prazo em um passo.
- Gravar o campo de novo com HSET apaga o prazo dele.
- Quando o último campo vence, a ficha some.

## como-o-redis-apaga-chaves-vencidas
- Chave vencida nunca é entregue: o Redis confere na hora da leitura.
- Dez vezes por segundo, ele também procura vencidas para apagar.
- Por isso a memória pode demorar um pouco para baixar.
- Muitas chaves vencendo no mesmo segundo causam uma pausa.
- Some um tempo aleatório ao prazo para espalhar.

## keyspace-notifications
- O Redis pode publicar um aviso a cada mudança de chave.
- Vem desligado; notify-keyspace-events escolhe o que avisar.
- Quem quer ouvir assina um canal com nome especial.
- O aviso se perde se ninguém estiver ouvindo na hora.
- O aviso de vencimento pode chegar atrasado.

## cache-aside-write-through-e-write-behind
- Cache-aside: procura no Redis; se não achar, busca no banco e guarda.
- Write-through: grava no banco e no Redis na mesma hora.
- Write-behind: grava no Redis e passa para o banco depois.
- O primeiro é o mais usado; o terceiro é o mais rápido e o mais arriscado.

## invalidar-o-cache-no-redis
- Invalidar é tirar do cache o que deixou de ser verdade.
- O prazo é a rede de segurança: todo cache deve ter um.
- Ao mudar o banco, apague a chave em vez de gravar o valor novo nela.
- Para várias chaves ligadas, guarde os nomes em um set ou use versão no nome.
- Existe uma corrida rara que recoloca o valor velho; o prazo limita o estrago.

## cache-stampede-no-redis
- Quando uma chave famosa vence, todos percebem ao mesmo tempo.
- Sem proteção, todos vão ao banco buscar a mesma coisa.
- Trava: só um vai; os outros esperam e leem do cache.
- Renovar antes de vencer evita o buraco.
- Prazos com um pouco de acaso evitam vencer tudo junto.

## cache-negativo-no-redis
- Se o dado não existe, o cache comum nunca guarda nada, e o banco é consultado sempre.
- Guarde uma marca de "não existe", com prazo curto.
- A marca precisa ser diferente de um valor de verdade.
- Ao criar o dado, apague a marca.
- Um filtro de Bloom barra de uma vez a maioria dos pedidos inventados.

## client-tracking-no-redis
- Ler da própria memória é muito mais rápido que ir até o Redis.
- O risco é a cópia local ficar velha.
- Com CLIENT TRACKING, o Redis lembra o que você leu e avisa quando muda.
- No RESP3, o aviso chega na mesma conexão.
- Ao perder a conexão, jogue a cópia local fora.

## chaves-quentes-e-gigantes
- Chave quente recebe uma fatia enorme dos pedidos.
- Chave gigante ocupa muita memória ou tem milhões de itens.
- HOTKEYS, da versão 8.6, mostra as quentes; --bigkeys e --memkeys, as gigantes.
- Para a quente: cópia no cliente ou várias cópias com nomes diferentes.
- Para a gigante: dividir em pedaços.

## medir-o-acerto-do-cache
- Acerto é achar no cache; falta é ter de ir ao banco.
- O Redis conta os dois em INFO stats.
- A taxa é acertos divididos pelo total de leituras.
- Uma taxa baixa pede investigar prazo, memória e nomes das chaves.
- O número que importa no fim é o tempo de resposta do sistema.

## sair-de-todos-os-aparelhos
- Cada login é uma chave; sozinhas, elas não dizem de quem são.
- Guarde, por usuário, a lista das sessões dele.
- Sair de tudo é ler essa lista e apagar.
- Com prazo por campo, um hash por usuário resolve sem sobras.
- Encerre todas ao trocar a senha.

## carrinho-de-compras-no-redis
- Cada carrinho é um hash: campo é o produto, valor é a quantidade.
- HINCRBY põe, aumenta e diminui em uma ordem só.
- O prazo é renovado a cada mexida, para limpar os abandonados.
- Ao entrar na conta, o carrinho do visitante é somado ao do cliente.
- O preço é conferido no banco na hora de fechar, nunca copiado do carrinho.

## pub-sub-no-redis
- Quem publica manda uma mensagem a um canal; quem assina recebe na hora.
- Nada é guardado: quem não estava ouvindo, perdeu.
- PUBLISH devolve quantos receberam.
- PSUBSCRIBE assina vários canais por um padrão.
- Para não perder mensagem, use streams.

## grupos-de-consumidores-no-redis
- Em um grupo, cada evento vai para um só ajudante.
- O sinal de maior pede eventos que ninguém do grupo recebeu.
- XACK avisa que terminou; sem ele, o evento fica pendente.
- Grupos diferentes leem o mesmo stream de forma independente.
- O mesmo evento pode ser entregue duas vezes: prepare-se para isso.

## xpending-e-xautoclaim
- Evento entregue e sem XACK fica na lista de pendentes.
- XPENDING mostra quantos, de quem e há quanto tempo.
- XAUTOCLAIM passa para você os que estão parados há muito tempo.
- O contador de entregas revela o evento que derruba todo mundo.
- Depois de algumas tentativas, mova-o para um stream à parte.

## fila-confiavel-com-lmove
- LPOP tira a tarefa; se o programa cair, ela se perde.
- LMOVE passa a tarefa de uma lista a outra em um passo só.
- Ao terminar, LREM tira da lista de andamento.
- Um vigia devolve à fila o que ficou esquecido.
- Streams já fazem isso prontos; use listas quando quiser algo pequeno.

## tarefas-com-hora-marcada-no-redis
- Guarde cada tarefa com o horário dela como pontuação.
- De segundo em segundo, pergunte o que já passou da hora.
- Retire e enfileire em um passo só, com script, para ninguém pegar duas vezes.
- Cancelar é ZREM; adiar é ZADD com outro horário.
- Não use o vencimento de chave como despertador.

## trava-distribuida-no-redis
- A trava é uma chave criada com NX: só o primeiro consegue.
- O prazo solta a trava se o dono sumir.
- O valor é uma senha sorteada, para só o dono poder soltar.
- Soltar é comparar e apagar em um passo só.
- Trabalho mais longo que o prazo precisa renovar a trava.

## redlock-e-token-de-cerca
- Com um Redis e uma réplica, uma queda na hora errada cria dois donos.
- Redlock pede a trava a vários Redis independentes e exige a maioria.
- Mesmo assim, um programa congelado pode acordar atrasado.
- O token de cerca é um número que só cresce, conferido por quem recebe o trabalho.
- Para eficiência, a trava comum basta; para correção, use o token.

## ranking-por-semana-e-por-mes
- Coloque o período no nome da chave, como placar:2027-01-04.
- Um placar novo começa vazio sozinho, sem ninguém zerar nada.
- ZUNIONSTORE soma vários dias em um resultado.
- WEIGHTS faz os dias recentes valerem mais.
- Ponha prazo nos placares antigos.

## posicao-e-vizinhos-no-ranking
- ZREVRANK diz a posição contando do zero; some um para mostrar.
- Com a posição, ZRANGE traz os vizinhos.
- Cuidado com a borda: posição negativa vira contagem do fim.
- Empates saem em ordem alfabética, a menos que você desempate pelos pontos.
- Tudo isso é rápido mesmo com milhões de participantes.

## quem-esta-online-agora
- Não dá para confiar em alguém avisar que saiu.
- Cada aparelho manda um sinal de vida de tempos em tempos.
- Um sorted set guarda a hora do último sinal de cada um.
- Online é quem deu sinal no último minuto.
- Para só contar, HyperLogLog por minuto gasta bem menos.

## autocompletar-com-sorted-set
- Com todos os pontos em zero, o sorted set fica em ordem alfabética.
- ZRANGE com BYLEX traz tudo que começa com certas letras.
- Guarde a versão sem acento e minúscula para comparar.
- FT.SUGADD e FT.SUGGET fazem isso com peso e tolerância a erro.

## lojas-por-distancia-no-redis
- GEOSEARCH traz as lojas do raio, já ordenadas por distância.
- Os detalhes de cada loja ficam em hashes com o mesmo nome.
- Se nada aparece, aumente o raio aos poucos.
- Para filtrar por aberta ou por tipo, use o índice de busca.
- A distância é em linha reta, não pelas ruas.

## chave-de-idempotencia-no-redis
- Quem pede manda um código único, e repete o mesmo código se tentar de novo.
- O servidor guarda o código com NX: só o primeiro passa.
- A resposta é guardada junto, para devolver igual.
- Há três estados: nunca visto, em andamento e pronto.
- Para dinheiro, a garantia final é uma regra única no banco.

## cache-semantico-no-redis
- Um cache comum exige a mesma pergunta, letra por letra.
- O semântico compara o sentido, com vetores.
- Um limite de semelhança decide se a resposta antiga serve.
- Limite frouxo demais devolve resposta errada com confiança.
- A memória de um agente junta a conversa recente e o que vale lembrar depois.

## rdb-no-redis
- O RDB é um arquivo único e compacto com todos os dados de um instante.
- A linha save diz quando tirar a foto: tantos segundos com tantas mudanças.
- Quem grava é um processo filho, enquanto o principal continua atendendo.
- O que mudou depois da última foto se perde em uma queda.
- É o melhor formato para cópia de segurança e para religar rápido.

## aof-no-redis
- Cada comando que muda algo vai para o fim de um arquivo.
- Ao ligar, o Redis repete os comandos, na ordem.
- appendfsync decide de quanto em quanto tempo o disco confirma.
- Com everysec, a perda típica em uma queda é de cerca de um segundo.
- Ligue com CONFIG SET em um servidor que já tem dados, nunca só trocando o arquivo.

## modo-hibrido-aof-e-rdb
- Dentro do AOF, a base já é gravada no formato de foto.
- Ao ligar, o Redis lê a foto e repete só as mudanças recentes.
- Você também pode manter as fotos separadas, para cópia de segurança.
- Com os dois ligados, quem vale ao religar é o AOF.

## reescrita-do-aof
- O caderno cresce a cada mudança, mesmo que o resultado caiba em uma linha.
- A reescrita cria uma base nova com o estado atual.
- De fábrica, ela roda quando o arquivo dobra e passa de 64 MB.
- BGREWRITEAOF pede a reescrita na hora.
- Durante ela, é preciso ter folga de memória e de disco.

## quanto-se-pode-perder-no-redis
- Sem gravação, uma queda leva tudo.
- Só com fotos, perde-se tudo desde a última.
- Com AOF a cada segundo, cerca de um segundo.
- Com always, nada do que foi confirmado, e cada escrita espera o disco.
- Queda do programa e queda da energia são coisas diferentes.

## disco-cheio-no-redis
- MISCONF quer dizer que a gravação em disco falhou e as escritas pararam.
- As leituras continuam funcionando.
- O motivo exato está no registro do servidor.
- Liberado o espaço, ele volta sozinho na próxima gravação boa.
- Desligar a proteção esconde o problema e não o resolve.

## escolher-a-persistencia-do-redis
- A escolha depende de quanto custa perder o dado, e não do tamanho do banco.
- Cache que se refaz pode ficar sem gravação.
- Sessão e carrinho costumam ficar bem com AOF a cada segundo.
- Fila e dado único pedem AOF, réplica e cópias fora.
- Um Redis para cada tipo de uso evita meio-termo ruim.

## save-e-bgsave
- BGSAVE grava em segundo plano e é o que se usa.
- SAVE grava na thread principal e para todos os clientes.
- LASTSAVE diz a hora da última foto boa.
- SHUTDOWN grava antes de sair; SHUTDOWN NOSAVE sai sem gravar.
- CONFIG REWRITE leva para o arquivo o que você mudou com CONFIG SET.

## restaurar-dump-rdb-e-aof
- Confira o arquivo antes com redis-check-rdb ou redis-check-aof.
- Para restaurar um RDB, desligue, ponha o arquivo na pasta e ligue.
- Com o AOF ligado, o dump.rdb é ignorado.
- No Redis 8.10, preload-file aponta direto para o arquivo a carregar.
- Um caderno cortado no fim é lido mesmo assim, sem a última linha.

## agendar-copias-do-redis
- Copiar o dump.rdb com o servidor ligado é seguro.
- redis-cli --rdb traz a cópia de outra máquina, pela rede.
- Para o AOF, o Redis 8.10 tem o comando BACKUP.
- A cópia precisa sair da máquina e ser protegida com senha.
- Cópia que nunca foi restaurada é só uma esperança.

## mover-dados-entre-redis
- Para levar tudo com parada curta, copie o arquivo.
- Para levar tudo quase sem parar, faça do novo uma réplica do antigo.
- MIGRATE leva chaves escolhidas de um servidor direto ao outro.
- DUMP e RESTORE passam por dentro do seu programa.
- Sempre confira a contagem e os prazos depois.

## requirepass-e-auth
- Sem senha, quem alcança a porta pode ler e apagar tudo.
- requirepass define a senha do usuário padrão, chamado default.
- NOAUTH quer dizer que faltou entrar; WRONGPASS, que a senha está errada.
- Use uma senha longa e sorteada: o Redis responde a milhares de tentativas por segundo.
- Não escreva a senha na linha de comando; use REDISCLI_AUTH.

## acl-no-redis
- Cada usuário tem senha, lista de comandos e padrões de chave.
- Um usuário novo nasce desligado e sem poder nenhum.
- Você soma permissões com + e padrões de chave com ~.
- As categorias, como @read e @dangerous, juntam comandos parecidos.
- ACL LOG mostra quem tentou o que não podia.

## um-usuario-por-servico-no-redis
- Um usuário por programa: se um vaza, os outros seguem seguros.
- Comece sem nada e some só o que o programa usa.
- MONITOR e ACL LOG ajudam a descobrir o que ele usa.
- O arquivo de usuários vai para o controle de versão sem as senhas.

## bind-e-firewall-no-redis
- bind diz em quais endereços da própria máquina o Redis escuta.
- 0.0.0.0 quer dizer todos, inclusive o da internet.
- O modo protegido recusa estranhos quando não há senha.
- A imagem oficial do Docker vem com o modo protegido desligado.
- Publicar a porta no Docker passa por cima de muito firewall.

## namespaces-no-redis
- Um namespace é um prefixo combinado, como loja: ou blog:.
- O Redis não conhece namespaces; é só um costume no nome.
- Com ACL, o costume vira regra que o servidor cobra.
- Memória e velocidade continuam divididas entre todos.
- Para isolar de verdade, use instâncias separadas.

## tls-no-redis
- Sem TLS, senha e dados viajam às claras pela rede.
- Ligue com tls-port e três arquivos: certificado, chave e autoridade.
- Ponha port 0 para fechar a porta sem cifra.
- No endereço, rediss:// com dois s quer dizer com TLS.
- De fábrica, o servidor também pede um certificado a quem se conecta.

## checklist-de-seguranca-do-redis
- Primeiro feche a rede, depois ponha senha, depois separe usuários.
- Rode o Redis com um usuário comum do sistema, nunca como root.
- Mantenha a versão em dia: há correções de segurança todo ano.
- Confira com um programa, e não de memória.

## desabilitar-comandos-perigosos-no-redis
- FLUSHALL, KEYS, CONFIG, DEBUG e SHUTDOWN não são para programas comuns.
- O jeito atual é a ACL: tire a categoria @dangerous.
- rename-command ainda funciona, mas está marcado como antigo.
- Algumas configurações já nascem trancadas, como dir e dbfilename.

## rate-limiting-com-lua
- Limitar protege o site de abuso, de erro de programa e de senha tentada à força.
- A janela fixa é curta e deixa passar o dobro na virada.
- A janela deslizante é exata e gasta mais memória.
- O balde de fichas permite uma rajada e depois um ritmo.
- INCREX, do Redis 8.8, faz a janela fixa em uma ordem só.

## replicaof-no-redis
- Uma réplica é um Redis comum que copia outro sem parar.
- Uma linha liga a cópia: replicaof, endereço e porta.
- Escreve-se só no principal; a réplica recusa com READONLY.
- A cópia chega com um pequeno atraso: não é instantânea.
- Réplica não é backup: ela copia o FLUSHALL também.

## psync-e-backlog
- Cada byte enviado às réplicas tem um número de ordem.
- O backlog guarda os últimos megabytes enviados.
- Se o que a réplica perdeu ainda está lá, ela recebe só isso.
- Se já saiu, começa tudo de novo, com uma foto inteira.
- O tamanho de fábrica, 1 MB, costuma ser pouco.

## wait-e-waitaof
- WAIT espera até N réplicas receberem o que você escreveu.
- WAITAOF espera estar gravado no disco, aqui e nas réplicas.
- Os dois devolvem quantas confirmaram, e não um erro.
- Diminuem a chance de perda, sem garantia total.
- min-replicas-to-write recusa escritas quando faltam réplicas.

## ler-das-replicas-no-redis
- Cada réplica pode atender leituras, e isso alivia o principal.
- O que você lê ali pode estar alguns milissegundos atrasado.
- Quem acabou de escrever deve ler do principal.
- Se perder o principal, a réplica continua respondendo com o que tem.
- Antes de dividir leituras, veja se o gargalo é mesmo esse.

## failover-manual-no-redis
- Failover é passar o papel de principal para uma réplica.
- Na emergência, REPLICAOF NO ONE promove a réplica escolhida.
- Na troca planejada, FAILOVER faz tudo sem perder escrita.
- Os programas precisam saber do novo endereço.
- O antigo principal volta como réplica, e nunca como principal.

## sentinel-no-redis
- O Sentinel é um processo à parte, que não guarda dados.
- Ele vigia o principal e as réplicas o tempo todo.
- São pelo menos três, em máquinas diferentes.
- Quando a maioria concorda que o principal caiu, um deles faz a troca.
- Os programas perguntam ao Sentinel quem é o principal.

## eleicao-no-sentinel
- Quórum é quantos precisam concordar que o principal caiu.
- Para agir, é preciso o voto da maioria de todos os Sentinels.
- Vence a réplica de melhor prioridade e, depois, a que copiou mais.
- replica-priority 0 quer dizer nunca promover.
- Um número par de Sentinels não ajuda.

## configurar-o-sentinel
- Três Sentinels em três máquinas, e duas réplicas.
- Um tempo curto demais troca o principal por qualquer soluço da rede.
- O arquivo é reescrito pelo próprio Sentinel: precisa de permissão.
- Com senha, configure auth-pass no Sentinel e masterauth em todos.
- Ensaie com SENTINEL FAILOVER antes de precisar.

## clientes-com-sentinel
- O programa não guarda o endereço do Redis, e sim os dos Sentinels.
- Ele pergunta pelo apelido e recebe o endereço do momento.
- Na troca, as conexões caem e ele pergunta de novo.
- Uma escrita no meio da troca pode falhar: é preciso tentar outra vez.
- Um cliente comum, com endereço fixo, não acompanha a troca.

## slots-no-redis-cluster
- O cluster divide os dados entre vários servidores principais.
- Cada chave cai em uma de 16.384 gavetas, chamadas slots.
- Uma conta com o nome da chave diz qual é a gaveta.
- Cada principal cuida de uma faixa e tem as suas réplicas.
- Serve quando os dados ou as escritas não cabem em uma máquina.

## criar-redis-cluster
- O mínimo são três principais; com uma réplica para cada, são seis.
- Cada nó liga com cluster-enabled yes.
- Um comando só junta todos e divide as gavetas.
- O redis-cli precisa da opção -c para seguir de um nó a outro.
- Cada nó usa duas portas: a comum e outra, 10000 acima.

## hash-tags-e-crossslot
- CROSSSLOT aparece quando um comando usa chaves de gavetas diferentes.
- Entre chaves {} vai a parte do nome que decide a gaveta.
- Chaves com a mesma hash tag ficam sempre juntas.
- Uma tag larga demais põe tudo em um servidor só.
- O melhor é a tag ser o dono: o cliente, o pedido, a sala.

## moved-e-ask
- MOVED quer dizer que aquela gaveta é de outro nó, e de agora em diante.
- ASK quer dizer só desta vez, porque a gaveta está de mudança.
- Nenhum nó busca a resposta por você: ele só aponta.
- Um bom cliente guarda o mapa e quase nunca é redirecionado.

## mover-slots-no-redis-cluster
- Um nó novo entra vazio: sem gavetas, não trabalha.
- Mover gavetas é mover todas as chaves que estão nelas.
- O Redis 8.4 trouxe CLUSTER MIGRATION, que move faixas inteiras de uma vez.
- Antes dele, usa-se redis-cli --cluster reshard ou rebalance.
- Para sair, um nó precisa primeiro entregar tudo.

## queda-de-no-no-redis-cluster
- Os nós vigiam uns aos outros, sem Sentinel.
- Se a maioria dos principais concorda na queda, a réplica assume.
- cluster-node-timeout diz quanto silêncio é demais.
- Sem réplica, as gavetas ficam sem dono e vem CLUSTERDOWN.
- De fábrica, uma gaveta sem dono para o cluster inteiro.

## comandos-no-redis-cluster
- Comandos com uma chave funcionam sem mudança.
- Com várias chaves, só se estiverem na mesma gaveta.
- KEYS, SCAN, DBSIZE e FLUSHALL valem para um nó, e não para todos.
- SELECT não existe: só há o banco 0.
- Para Pub/Sub com muito volume, use a versão fragmentada, SSUBSCRIBE.

## redis-cluster-em-producao
- Três principais e três réplicas, em ao menos três máquinas ou zonas.
- Nós menores, de até uns 25 GB, se recuperam mais depressa.
- Deixe folga de memória para crescer e para a gravação.
- Vigie gavetas sem dono, principal sem réplica e nós desiguais.
- Um cluster gerenciado costuma custar menos que a sua madrugada.

## info-monitor-slowlog-e-client-list
- INFO é o exame geral: memória, conexões, acertos, gravação.
- SLOWLOG guarda os comandos que demoraram.
- CLIENT LIST mostra quem está conectado e o que fez por último.
- MONITOR mostra tudo ao vivo, pesa e expõe dados.
- Comece pelo INFO; só use o MONITOR por alguns segundos.

## latency-doctor-no-redis
- Latência é o tempo entre pedir e receber.
- redis-cli --latency mede da sua máquina até o servidor.
- O monitor de latência guarda os picos, e vem desligado.
- LATENCY DOCTOR lê os picos e sugere causas.
- Olhe os piores casos, e não a média.

## memory-usage-no-redis
- MEMORY USAGE diz quantos bytes uma chave ocupa, com os custos escondidos.
- redis-cli --keystats percorre tudo e mostra as maiores.
- Meça uma amostra e multiplique para prever o total.
- Chave gigante se divide ou se apaga com UNLINK.

## redis-benchmark
- Ela vem junto com o Redis.
- Escolha os comandos, o tamanho e o número de clientes parecidos com os seus.
- Com pipeline o número cresce muito, e só vale se você usa pipeline.
- Compare antes e depois de uma mudança, e não com a máquina dos outros.
- Nunca rode no servidor de produção.

## exportador-do-redis
- O Prometheus não fala a língua do Redis; o exportador traduz.
- O mais usado é o redis_exporter, na porta 9121.
- Ele só lê o INFO e alguns outros comandos.
- Dê a ele um usuário próprio, sem poder de escrita.

## dashboards-e-alertas-do-redis
- Seis gráficos respondem quase tudo.
- Gráfico é para investigar; alerta é para agir.
- Alerte sobre o que dói para o usuário ou vai doer em horas.
- Um alerta que toca à toa ensina as pessoas a ignorar todos.

## evitar-keys-e-flushall
- O Redis executa um comando de cada vez: um lento segura todos.
- KEYS percorre o banco inteiro antes de responder.
- O risco cresce com a quantidade de dados, então o teste não acusa.
- SCAN, UNLINK e FLUSHALL ASYNC fazem o mesmo aos poucos ou ao fundo.
- A documentação de cada comando diz quanto ele custa.

## memoria-e-ttl-no-redis
- A maior economia é não guardar o que ninguém vai ler.
- Agrupar coisas pequenas em hashes corta muito do custo fixo.
- Há um tamanho até o qual o Redis guarda hashes bem apertados.
- Comprimir textos grandes vale a pena; pequenos, não.
- Espalhe os prazos para não vencer tudo junto.

## eviction-no-redis
- Sem maxmemory, ele cresce até derrubar a máquina.
- noeviction, o padrão, recusa escritas com erro.
- As outras políticas apagam chaves para abrir espaço.
- LRU tira a que está há mais tempo sem uso; LFU, a menos usada.
- As volatile só mexem em chaves com prazo.

## limites-de-cliente-no-redis
- De fábrica, cabem 10 mil conexões.
- O Redis guarda a resposta de quem ainda não a leu.
- Um leitor lento faz essa pilha crescer, até ser desligado.
- timeout fecha conexões paradas; de fábrica, nunca fecha.
- maxmemory-clients põe um teto para todas somadas.

## fragmentacao-no-redis
- Fragmentação são os buracos que sobram entre os dados.
- A taxa compara o que o sistema entregou com o que o Redis usa.
- Até 1,5 é normal; em bancos pequenos, o número engana.
- activedefrag arruma com o servidor ligado.
- Abaixo de 1 é pior: parte da memória foi para o disco.

## atualizar-o-redis-sem-parar
- Atualiza-se primeiro a réplica, depois trocam-se os papéis.
- Uma versão nova lê dados da antiga; o contrário, não.
- Por isso, a volta precisa de uma cópia feita antes.
- Leia as notas da versão, em especial licença e comandos mudados.
- Teste os seus programas contra a versão nova antes.

## pipelining-no-redis
- Cada comando comum paga uma ida e volta na rede.
- No pipeline, os pedidos vão juntos e as respostas voltam juntas, na ordem.
- O servidor trabalha igual; quem some é a espera.
- Não é transação: outro cliente pode entrar no meio.
- Divida em lotes de alguns milhares para não encher a memória.

## multi-e-exec-no-redis
- MULTI abre o bloco, EXEC executa tudo de uma vez, DISCARD joga fora.
- Entre o primeiro e o último comando do bloco, ninguém mais é atendido.
- Não existe desfazer: um erro no meio não cancela os outros.
- Erro de escrita do comando, antes do EXEC, cancela o bloco todo.
- Dentro do bloco, você ainda não vê as respostas.

## watch-no-redis
- WATCH vigia chaves entre a leitura e o EXEC.
- Se alguma mudou, o EXEC devolve vazio e nada é gravado.
- O programa então lê de novo e repete.
- Otimista porque não tranca ninguém: torce para não haver briga.
- Com muita disputa pela mesma chave, prefira um script.

## eval-no-redis
- EVAL manda o texto do script, o número de chaves, as chaves e os argumentos.
- KEYS são nomes de chaves; ARGV é todo o resto, sempre em texto.
- EVALSHA chama um script já guardado pela impressão digital dele.
- Se o servidor reiniciar, ele esquece: trate o NOSCRIPT mandando o texto de novo.
- Números com vírgula são cortados na volta; devolva texto.

## logica-atomica-com-lua-no-redis
- Atômico quer dizer que ninguém vê nem interrompe a metade do caminho.
- Confira tudo primeiro; grave só no final.
- Devolva o motivo da recusa, não só um não.
- Um script errado no meio não desfaz o que já gravou.
- Antes de escrever um script, veja se um comando pronto já resolve.

## depurar-lua-no-redis
- O redis-cli tem um depurador embutido, ligado com --ldb.
- next avança uma linha, print mostra variáveis, break marca uma parada.
- No modo normal, o que o script gravou é desfeito no fim.
- redis.log escreve no diário do servidor.
- Script que não termina se para com SCRIPT KILL, se ainda não gravou.

## redis-functions
- Uma função é um script com nome, guardado em uma biblioteca.
- Ela é salva em disco e copiada para as réplicas, com os dados.
- Carrega-se com FUNCTION LOAD e se chama com FCALL.
- Funções que só leem levam a marca no-writes.
- No cluster, carregue a biblioteca em cada principal.

## modulos-do-redis
- Um módulo é um arquivo que acrescenta tipos e comandos.
- JSON, busca, séries temporais e Bloom já foram módulos à parte.
- Desde o Redis 8, eles vêm na distribuição oficial.
- Carregue na partida, com loadmodule; pela conexão vem proibido.
- Módulo roda com todos os poderes do servidor: só instale de fonte confiável.

## redis-cloud
- É o Redis pronto, hospedado pela empresa que faz o Redis.
- O plano grátis tem 30 MB e um banco: serve para estudar.
- Essentials divide máquinas; Pro é dedicado e chega a várias regiões.
- Alguns comandos de administração não existem lá.
- Nada aqui foi executado: conferido na documentação em janeiro de 2027.

## valkey
- Nasceu do Redis 7.2.4, em março de 2024, quando a licença mudou.
- Licença BSD e governo pela Linux Foundation.
- Fala a mesma língua: as bibliotecas do Redis funcionam.
- Não lê o arquivo de dados do Redis 7.4 em diante.
- Novidades de cada lado já não são iguais: confira comando por comando.

## keydb
- É um fork do Redis que atende comandos em várias threads.
- Trouxe a réplica ativa: dois servidores que aceitam escrita.
- A última versão é de outubro de 2023, e o código parou em abril de 2024.
- Para projeto novo, prefira Redis, Valkey ou Dragonfly.
- Nada aqui foi executado: só leitura da documentação e do código.

## dragonfly
- Não é cópia do Redis: é outro programa, que entende os mesmos comandos.
- Cada núcleo cuida de uma fatia dos dados, sem trava geral.
- A licença não é livre: leia o limite de uso em produção.
- Faltam funções, séries temporais e boa parte do cluster.
- Nada aqui foi executado: só documentação e página do projeto.

## escolher-entre-redis-e-alternativas
- Comece perguntando se você precisa de um banco em memória.
- Liste os comandos que usa; eles eliminam metade das opções.
- Licença importa mais para quem vende o serviço do que para quem o usa.
- Serviço gerenciado troca dinheiro por noites de sono.
- Na dúvida, Redis ou Valkey, e só comandos que existem nos dois.

## entrevista-de-redis
- Responda com um exemplo seu, e não com a definição do manual.
- Diga o custo de cada escolha; é isso que separa quem usou de quem leu.
- Rápido, prazo, disco, atomicidade e cluster cobrem quase tudo.
- "Depende" só vale se você disser de quê.
- Não sabe? Diga como descobriria.

## cheat-sheet-do-redis
- Esta é a seleção dos mais usados; a lista completa está nas folhas seguintes.
- Nome de comando não diferencia maiúscula de minúscula; nome de chave, sim.
- O que vem entre aspas é um valor só, mesmo com espaços.
- Tempo: EX é em segundos, PX em milissegundos.
- KEYS, FLUSHALL e MONITOR ficam longe da produção.

## comandos-de-chaves-no-redis
- Estes comandos servem para qualquer tipo de chave.
- EX e EXPIRE usam segundos; PX e PEXPIRE, milissegundos.
- TTL -1 quer dizer sem prazo; -2, chave que não existe.
- SCAN no lugar de KEYS, sempre.
- DUMP e RESTORE levam uma chave de um servidor a outro.

## comandos-de-strings-e-bits-no-redis
- String guarda texto, número ou qualquer sequência de bytes.
- Os comandos de bits tratam a mesma string como uma fila de zeros e uns.
- HyperLogLog, Bloom e os outros respondem por aproximação, com pouca memória.
- Filtro de Bloom pode dizer sim errado; nunca diz não errado.
- Entre parênteses, a versão em que o comando chegou, quando é recente.

## comandos-de-hashes-e-listas-no-redis
- Hash é uma ficha: campos com nome e valor.
- Desde a 7.4, cada campo pode ter o próprio prazo.
- Lista é uma fila: mexer nas pontas é rápido, procurar no meio é lento.
- Array guarda por posição numerada e aceita buracos.
- Os comandos com B no começo esperam; use-os em conexão separada.

## comandos-de-sets-no-redis
- Set guarda itens sem repetir e sem ordem.
- Sorted set dá uma nota a cada item e mantém tudo em ordem.
- Posição começa em 0; -1 é a última.
- Em faixas de nota, o parêntese exclui a ponta: (10 é maior que 10.
- ZRANGE faz hoje o serviço de cinco comandos antigos.

## comandos-de-streams-no-redis
- Stream guarda os registros; Pub/Sub só entrega a quem está ouvindo.
- O asterisco no XADD pede que o Redis invente o número do registro.
- Em XREADGROUP, o sinal > pede só o que ninguém pegou.
- Pegou e terminou: XACK. Sem ele, o registro fica pendente.
- XAUTOCLAIM resgata o trabalho de quem sumiu.

## comandos-de-geo-json-e-busca-no-redis
- GEO guarda lugares; a ordem é longitude e depois latitude.
- Em JSON, o cifrão é o documento inteiro, e o ponto entra nas partes.
- Busca exige criar o índice uma vez; depois ele se atualiza sozinho.
- Série temporal é uma medida com hora marcada.
- Conjunto de vetores acha o mais parecido, não o igual.

## comandos-de-transacoes-no-redis
- MULTI abre, EXEC roda, DISCARD joga fora, WATCH vigia.
- EVAL manda o script; EVALSHA chama pela impressão digital.
- FCALL chama uma função guardada no servidor, pelo nome.
- Os que terminam em _RO só leem e podem rodar em réplica.
- Nada disso desfaz o que já foi gravado.

## comandos-de-servidor-no-redis
- INFO primeiro: quase toda pergunta começa por ele.
- CONFIG SET vale até reiniciar; CONFIG REWRITE grava no arquivo.
- FLUSHALL e SHUTDOWN não pedem confirmação.
- Cada programa com o seu usuário de ACL e o mínimo de permissões.
- MONITOR mostra dados de todos: segundos, e nunca em produção cheia.

## comandos-de-cluster-no-redis
- REPLICAOF liga uma réplica; REPLICAOF NO ONE a torna principal.
- FAILOVER troca os papéis sem perder escritas, com os dois no ar.
- SENTINEL só existe na porta do Sentinel, em geral 26379.
- CLUSTER mostra e muda a divisão das 16.384 gavetas.
- Para mudar um cluster, prefira redis-cli --cluster aos comandos soltos.

## redis-cli-opcoes
- Sem nada, abre a conversa; com um comando, responde e sai.
- -h, -p, -n e -u dizem com quem falar.
- A senha vai na variável REDISCLI_AUTH ou em --askpass, nunca em -a.
- --scan, --bigkeys e --memkeys investigam sem travar o servidor.
- -e faz o programa devolver erro, para usar em scripts.

## erros-do-redis
- A primeira palavra em maiúsculas é o tipo do erro; o resto explica.
- Programas devem olhar só essa primeira palavra: o texto muda entre versões.
- Erro não apaga nada, e também não desfaz o que veio antes.
- Uns pedem conserto no código; outros, repetir depois de uma pausa.
- Nunca resolva MISCONF ou protected mode só calando o aviso.

## estruturas-do-redis
- Além de textos, há hashes, listas, conjuntos e conjuntos ordenados, cada um com os seus comandos.
- A operação acontece no servidor. Ler, alterar e gravar em passos separados abre espaço para conflito.
- Leia coleções enormes por partes.

## chaves-e-expiracao-no-redis
- O Redis guarda valores na memória, sob chaves que podem ter prazo de validade.
- Não use `KEYS` em produção: ele trava o servidor. Use `SCAN`.
- Os dados precisam caber na memória. Defina `maxmemory` e o que descartar.

## cache-com-ttl-e-estrategias
- O TTL faz a resposta guardada vencer sozinha.
- Cache-aside: a aplicação olha o Redis e, se não achar, busca no banco e grava. É a mais comum em APIs.
- Write-through grava no banco e no cache juntos. Read-through deixa a busca por conta da camada de cache.

## sessoes-de-usuario-no-redis
- O login cria uma chave com prazo, e cada requisição confere se ela ainda existe.
- Todas as instâncias enxergam a mesma sessão, e apagar a chave encerra o acesso.
- Express, Django e Laravel já têm integração pronta.

## filas-com-listas-e-streams
- Listas fazem filas simples: um lado empilha, e o outro retira.
- Streams acrescentam histórico, grupos de consumidores e confirmação.
- Para mensageria séria no Redis, prefira Streams.

## ranking-com-sorted-sets
- Cada membro tem uma pontuação, e o Redis mantém tudo em ordem.
- Dá para pedir o top 10 ou a posição de um jogador, sem recalcular nada.

## integracoes-do-redis
- O cliente é a biblioteca que fala o protocolo do Redis, o RESP, na sua linguagem.
- Os mais usados são `redis` e `ioredis` (Node.js), `redis-py` (Python), Lettuce e Redisson (Java).

## redis-com-nodejs
- Há dois clientes: `redis` (node-redis), o oficial, e `ioredis`.
- Para projetos novos, o próprio `ioredis` recomenda o `node-redis`.

## redis-com-python
- O `redis-py` é a biblioteca padrão, com métodos quase iguais aos comandos do Redis.

## redis-com-java
- Lettuce é assíncrono, reativo e thread-safe.
- Redisson oferece `Map`, `List` e `Lock` do Java com os dados guardados no Redis.

## redis-com-nestjs
- Um módulo configura a conexão uma vez, e os services recebem o cliente com `@InjectRedis()`.

## redis-com-docker
- O Compose sobe a aplicação e o Redis juntos, com um comando.
- Sem volume, os dados somem quando o contêiner é recriado.
- Nos testes, um Redis limpo por suíte evita que um interfira no outro.

## cache-de-queries-com-redis
- Antes de ir ao banco, veja se o resultado já está no Redis. Achou é hit; não achou é miss.
- O TypeORM já traz cache de queries. No Prisma, você escreve o passo à mão.

## filas-com-bull-e-redis
- O producer põe o job na fila, e o worker o executa em outro processo. A requisição não espera.
- O Bull está em manutenção. Para projetos novos, use o BullMQ.

## cache-do-django-com-redis
- O Django usa o Redis como backend de cache, com a mesma API de sempre.
- Desde a versão 4.0, há um backend nativo. O `django-redis` acrescenta recursos.

## leilao-com-redis
- O projeto julga lances disputados, estica o prazo no fim, cobra quem ganhou e mostra tudo ao vivo.
- Cinco perigos guiam o desenho: disputa, relógio, robô, cobrança perdida e cache que vence para todos juntos.
- O Redis aqui é o dono da verdade do leilão, e não um cache na frente de outro banco.
- Na medição, a decisão dentro do Redis atendeu mais de 3 vezes os lances por segundo da trava otimista.

## leilao-com-redis-arquitetura
- A regra fica num arquivo Lua que só faz contas: recebe o lote e a hora, devolve o veredito.
- Outro arquivo Lua lê e grava as chaves, e chama a regra no meio do caminho.
- As portas em TypeScript descrevem o que o leilão precisa, sem citar comando do Redis.
- Uma regra que cresce demais dentro do Redis trava todos os clientes, então ela precisa ser curta.

## leilao-com-redis-lances
- O Redis executa uma função por vez, então dois lances nunca são julgados ao mesmo tempo.
- Uma função fica guardada no Redis com nome, e o programa só manda o nome e os dados.
- Toda chave que a função usa é declarada na chamada, na lista de chaves.
- Um script roda com as permissões de quem chamou, inclusive para ler a hora.

## leilao-com-redis-cronometro
- A hora vem do relógio do Redis, porque o de cada servidor marca um tempo diferente.
- Um lance no fim garante mais trinta segundos, e quem lidera não pode cobrir a si mesmo.
- A agenda é um sorted set em que a nota é o horário de fechar.
- Vários relógios podem bater ao mesmo tempo, pois a função confere de novo antes de fechar.

## leilao-com-redis-vendas
- No grupo de consumidores, cada venda vai para um caixa e fica pendente até ele confirmar.
- Se o caixa cair, outro pega a venda depois de trinta segundos parada.
- A cobrança pode ser pedida duas vezes, então a mesma chave precisa cobrar uma vez só.
- Depois de cinco tentativas, a venda vai para uma fila separada, para uma pessoa olhar.

## leilao-com-redis-vitrine
- Quando um cache comum vence, todos os pedidos daquele instante vão juntos ao serviço lento.
- Aqui, a cópia vencida continua servindo enquanto um único pedido busca a nova.
- A trava tem senha e prazo, para ninguém apagar a trava de outro.
- Cada servidor assina o canal uma vez e repassa os avisos às próprias telas.

## leilao-com-redis-desempenho
- A versão mais rápida de todas estava errada: trezentas pessoas lideravam juntas.
- A função atendeu mais de três vezes os lances da trava otimista, usando uma conexão em vez de cem.
- Gravar em disco a cada escrita custou perto de metade da velocidade neste teste.
- O cache protegido foi ao catálogo cinco vezes, e o comum, mil e duzentas.

## leilao-com-redis-testes-e-entrega
- Os testes usam um Redis de verdade, num banco numerado só deles.
- Cada perigo do início tem um teste que o provoca de propósito.
- O site usa um usuário que não consegue apagar o banco nem ler outras chaves.
- Com a memória cheia, este Redis recusa escrita nova em vez de apagar lance antigo.
