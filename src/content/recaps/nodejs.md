## introducao-ao-nodejs
- O Node.js não é uma linguagem: é um ambiente que executa JavaScript fora do navegador, sobre a engine V8.
- O seu código roda em uma única thread, com um event loop. Por isso, ele lida bem com muitas conexões ao mesmo tempo.
- Instale a versão LTS com um gerenciador, como o `nvm`, e confira com `node -v` e `npm -v`.
- `node app.js` executa um arquivo, `npm init -y` cria o projeto, e `npm install` baixa um pacote.
- Os atalhos ficam em `scripts`: `npm start` e `npm run dev`. O `--watch` reinicia ao salvar.

## npm-e-pacotes
- O `package.json` descreve o projeto, e o `package-lock.json` fixa a versão exata de cada pacote.
- `^1.4.0` aceita qualquer 1.x mais nova. Quem segura a versão é o lock: não o apague para resolver um conflito.
- Pacotes podem executar código na instalação. Instale só o que você reconhece.

## commonjs
- `require` carrega um módulo de forma síncrona, e `module.exports` é o que ele devolve.
- `exports` é só um atalho. Atribuir um objeto novo a ele não exporta nada: na dúvida, use `module.exports`.
- O módulo roda uma vez e fica em cache. Por isso, o estado dele é compartilhado, como em um singleton.

## es-modules-no-node
- É o padrão oficial do JavaScript. Ative com `"type": "module"` no `package.json` e escreva a extensão no `import`.
- O `import` é resolvido antes da execução: o erro aparece cedo, e o build remove o que ninguém usa.
- O valor importado acompanha o original (live binding). No CommonJS, um valor primitivo seria copiado.
- `require` e `__dirname` não existem. Use `createRequire` e `import.meta.dirname`.

## callbacks
- É uma função passada para outra, para ser chamada depois. Pode ser síncrono, como no `map`, ou assíncrono, como no `readFile`.
- No Node, o erro vem primeiro: `(erro, resultado)`. Verifique-o antes de usar os dados.
- A libuv faz a leitura, e o event loop leva o callback da fila para a Call Stack vazia.
- Os problemas são o callback hell e entregar o controle do seu fluxo a outra biblioteca.

## promises
- Representa um resultado futuro: pendente, realizada ou rejeitada. Ela só muda de estado uma vez.
- Os callbacks de Promises são microtasks e passam na frente do `setTimeout`.
- `all` precisa de todas, `allSettled` espera todas, `race` fica com a primeira a terminar, e `any`, com o primeiro sucesso.
- Uma Promise rejeitada sem tratamento derruba o processo.

## async-await
- É uma sintaxe sobre Promises. O `await` pausa a função, e não o processo.
- Os erros voltam para o `try/catch`.
- Dois `await` seguidos somam os tempos. Se um não depende do outro, use `Promise.all`.
- O `forEach` não espera. Use `for...of` para ir em sequência ou `Promise.all` com `map` para ir junto.

## file-system
- Use `node:fs/promises` com `await`. Sem encoding, a leitura devolve um Buffer.
- Métodos `Sync` param o servidor inteiro: só na inicialização ou em scripts.
- O `readFile` põe o arquivo todo na memória. Para arquivos grandes, use streams.
- `mkdir` com `recursive` cria a estrutura inteira. `rm` com `recursive` apaga sem perguntar.

## path-module
- Nunca monte caminhos com strings: o separador muda entre Windows e Linux.
- `join` une pedaços. `resolve` sempre devolve um caminho absoluto.
- Em ES Modules, use `import.meta.dirname` no lugar de `__dirname`.
- O `join` não protege contra `..`: confira se o caminho final continua na pasta permitida.

## os-module
- Mostra informações da máquina: sistema, núcleos e memória.
- Em contêineres, `os.cpus()` mostra os núcleos do host. Prefira `availableParallelism()`.
- Para a memória do contêiner, use `process.availableMemory()`.

## timers-module
- O tempo é o mínimo, e não o exato: um event loop ocupado atrasa os timers.
- O `setInterval` não espera tarefas assíncronas. Prefira um `setTimeout` que se reagenda.
- A ordem é: código síncrono, `nextTick`, Promises, timers e `setImmediate`.
- O `unref()` impede que um timer mantenha o processo vivo.

## url-module
- Use `new URL()`. O `url.parse()` está depreciado e tem falhas de segurança.
- O `searchParams` lê e altera a query string e cuida da codificação.
- URL válida não é URL segura: confira o protocolo e o host.

## events-module
- O `emit` executa os listeners de forma síncrona, na ordem de registro.
- Um evento `error` sem listener derruba o processo.
- Remova listeners com `off` ou use `once`, para não vazar memória.
- Funciona só dentro do processo e não guarda nada. Se não pode perder, use uma fila.

## streams
- Processam os dados em pedaços, com uso de memória quase constante.
- São quatro tipos: Readable, Writable, Duplex e Transform.
- Backpressure é a pausa na leitura quando a escrita não acompanha.
- Use `pipeline()`: o `.pipe()` sozinho não trata os erros.
- Um pedaço pode cortar uma linha no meio, e a transformação precisa prever isso.

## buffer-module
- É um pedaço de memória de tamanho fixo, em que cada posição é um byte.
- O `allocUnsafe` pode trazer restos da memória. Só use se for sobrescrever tudo.
- O `subarray` compartilha a memória: mudar a fatia muda o original.
- Base64 não é criptografia, é só outra forma de escrever os bytes.

## util-module
- O `promisify` transforma funções com callback em funções com Promise.
- O `inspect` com `depth: null` mostra o objeto inteiro.
- O `inspect.custom` esconde dados no `console.log`, mas não no `JSON.stringify`.

## readline-module
- Lê linha por linha, do teclado ou de um arquivo.
- Com `for await`, processa arquivos gigantes com pouca memória.
- Sempre chame `close()`, ou o script não termina.

## crypto-module
- Nunca invente a sua própria criptografia.
- Para senhas, use scrypt ou Argon2. O SHA-256 é rápido demais.
- No AES-GCM, gere um IV novo a cada operação e guarde a tag junto.
- Chave pública encripta e verifica. Chave privada decifra e assina.
- Para tokens, use `randomBytes`, e nunca `Math.random()`.

## dns-module
- O `lookup` pergunta ao sistema, lê o `/etc/hosts` e ocupa a thread pool.
- O `resolve` pergunta direto ao servidor DNS e não ocupa a thread pool.
- O Node não guarda os resultados. Reaproveitar conexões já evita muitas consultas.
- O DNS reverso sozinho não prova nada: confirme nos dois sentidos.

## assert-module
- Importe de `node:assert/strict`. O modo legado aceita `50` igual a `"50"`.
- Para comparar objetos pelo conteúdo, use `deepStrictEqual`.
- Assert é para bugs do código. Dados do usuário pedem validação e erro 400.
- O `node:test` já vem no Node: rode com `node --test`.

## servidor-http-no-node
- É a base do Express e do NestJS. O `req` e o `res` são streams.
- O Node puro não lê o corpo: junte os pedaços e sempre defina um limite.
- Cabeçalhos vão antes do corpo.
- Atrás de um balanceador, deixe o `keepAliveTimeout` maior que o dele, para evitar o 502.

## https-module
- O TLS exige uma chave privada, secreta, e um certificado, público.
- Em produção, o comum é o balanceador cuidar do HTTPS.
- No mTLS, o cliente também apresenta um certificado.
- Nunca use `NODE_TLS_REJECT_UNAUTHORIZED=0` para fugir do erro.

## bancos-de-dados-no-node
- Use um pool por processo. O total de conexões é o limite vezes o número de processos.
- Passe valores por parâmetros, e nunca concatenados na consulta.
- ORM para o dia a dia, SQL ou query builder para relatórios complexos.
- Cuidado com o N+1, com a falta de índices e com mudanças feitas à mão no banco.

## recapitulando-crud-com-express
- `201` para criar, `204` para apagar, `400` para dado inválido e `404` para o que não existe.
- O id da URL chega como texto: converta com `Number()`.
- Escolha os campos que aceita, em vez de copiar o corpo inteiro.
- O `PUT` substitui o recurso; o `PATCH` muda uma parte.

## seguranca-e-autenticacao-no-node
- Autenticação diz quem é. Autorização diz o que pode.
- O JWT é assinado, mas não é secreto: qualquer pessoa lê o conteúdo.
- `401` é “não sei quem você é”. `403` é “sei, mas não pode”.
- Token de acesso curto, com um refresh token guardado no servidor.
- OAuth 2.0 trata de permissão. OpenID Connect trata de identidade.

## testes-e-qualidade-no-node
- O ESLint procura problemas. O Prettier cuida da aparência.
- Muitos testes unitários, alguns de integração e poucos E2E.
- O mock troca a dependência real, mas não descobre um SQL errado.
- Ao corrigir um bug, escreva antes o teste que o reproduz.

## ddd-no-node
- As regras do negócio ficam no centro e não dependem de framework nem de banco.
- O código usa as mesmas palavras do negócio.
- A entidade protege as próprias regras: ninguém muda o estado por fora.
- Em um CRUD simples, é exagero.

## microservices-no-node
- Cada serviço é dono de uma parte do negócio, com banco e deploy próprios.
- Toda chamada entre serviços precisa de um limite de tempo.
- A complexidade sai do código e vai para a rede.
- Comece por um monólito modular e divida quando houver motivo.

## filas-no-node
- O produtor entrega a mensagem ao broker e segue em frente.
- RabbitMQ combina com tarefas. Kafka combina com grandes fluxos de eventos.
- Só confirme a mensagem depois de processar.
- A mensagem pode chegar duas vezes: o consumidor precisa ser idempotente.

## clusterizacao-e-load-balancing
- Um processo Node usa um núcleo. O cluster cria um processo para cada.
- Cada processo tem a própria memória: sessões e contadores vão para o Redis.
- O `pm2 reload` troca os processos um a um, sem queda.
- Em contêineres, use um processo só e deixe o orquestrador multiplicar.
- Com vários processos, uma tarefa agendada roda várias vezes.

## worker-threads
- Tiram o cálculo pesado do event loop.
- Não ajudam em banco, HTTP ou filas, que já são assíncronos.
- Use um pool, como a Piscina: criar uma thread por tarefa é caro.
- O cluster atende mais requisições. A worker thread evita que uma trave as outras.

## protecao-contra-ataques
- Injection: valide o tipo na entrada e use parâmetros nas consultas.
- XSS: escape ao exibir e use a CSP como reforço.
- CSRF: afeta quem faz login por cookie. Use `SameSite`, origem e token.
- O `csurf` foi descontinuado, e o `express-mongo-sanitize` quebra no Express 5.

## rate-limiting-e-helmet
- Limite as requisições por período, com um limite mais rígido no login.
- Com várias instâncias, conte no Redis, e não na memória.
- Configure o `trust proxy` com o número exato de proxies.
- O Helmet define cabeçalhos de segurança. A CSP é o que mais pede ajuste.

## docker-kubernetes-serverless
- Docker empacota, Kubernetes orquestra e serverless executa só a função.
- Trate o `SIGTERM` no código, ou cada deploy corta requisições no meio.
- A verificação de liveness não deve testar o banco.
- Carga constante pede contêineres. Carga irregular combina com serverless.

## aws-lambda-e-azure-functions
- A função roda em resposta a um evento e escala sozinha.
- Crie clientes fora do handler, para reaproveitá-los.
- Pacote pequeno e mais memória reduzem o cold start no Node.js.
- No Azure, comece pelo plano Flex Consumption.
- O mesmo evento pode chegar duas vezes.

## logging-estruturado-no-node
- Registre dados em JSON, e não frases soltas.
- O Pino recebe os dados antes da mensagem. O Winston, depois.
- Coloque o mesmo id em todas as linhas de uma requisição, com o `AsyncLocalStorage`.
- Nunca registre senhas, tokens ou dados pessoais sem necessidade.

## opentelemetry-e-jaeger
- Métricas mostram que há um problema, traces mostram onde, e logs mostram por quê.
- O OpenTelemetry gera os dados. O Jaeger guarda e exibe.
- A instrumentação carrega antes da aplicação, com `--import`.
- Crie spans nos pontos importantes e sempre os encerre.

## variaveis-de-ambiente
- Guardam o que muda entre os ambientes, fora do código, e ficam em `process.env`.
- Chegam sempre como texto: converta números e booleanos.
- O `.env` não vai para o repositório.

## bilheteria-em-nodejs
- O projeto vende 5.000 assentos numerados para muita gente ao mesmo tempo.
- Quatro perigos guiam o desenho: disputa, pagamento que falha, mapa pesado e conta demorada.
- O programa roda só com o que já vem no Node.js, sem instalar pacotes.
- Na medição final, o mapa foi de cerca de 250 para 25 mil pedidos por segundo na mesma máquina.

## bilheteria-em-nodejs-arquitetura
- O domínio tem só funções puras: entra um assento e sai outro, ou um erro com motivo.
- As portas dizem o que o caso de uso precisa, sem dizer quem vai fazer.
- As dependências apontam para dentro: a infraestrutura conhece a regra, e a regra não conhece a infraestrutura.
- O relógio também é uma porta, e por isso dá para testar cinco minutos em um milésimo de segundo.

## bilheteria-em-nodejs-gravacao
- Ler, conferir e gravar no mesmo passo impede que dois pedidos vejam o assento livre.
- O COMMIT é a parte cara, porque espera o disco confirmar.
- O lote junta os pedidos que chegaram na mesma volta do event loop em um só COMMIT.
- A resposta só sai depois do COMMIT, então ninguém recebe uma reserva que não foi gravada.

## bilheteria-em-nodejs-pagamento
- Silêncio não quer dizer que a cobrança falhou: a resposta pode ter se perdido na volta.
- A chave de idempotência acompanha a reserva, e repetir o pedido não cobra de novo.
- As novas tentativas esperam um tempo sorteado e crescente, para não chegarem todas juntas.
- O disjuntor para de insistir depois de falhas seguidas e responde 503 na hora.

## bilheteria-em-nodejs-mapa-ao-vivo
- O mapa é montado uma vez e entregue muitas, como bytes já comprimidos.
- A etiqueta ETag permite responder 304, sem corpo, a quem já tem o mapa atual.
- Os avisos ao vivo mandam só a cadeira que mudou, por uma conexão que fica aberta.
- Quem lê devagar demais é desligado, para não encher a memória do servidor.

## bilheteria-em-nodejs-ingressos
- Uma conta longa na thread principal para o servidor inteiro, inclusive para quem só quer o mapa.
- As threads ficam abertas e recebem trabalho por mensagens, porque abrir uma por pedido é caro.
- Se uma thread quebra, quem esperava recebe um erro e outra ocupa o lugar.
- O arquivo montar.ts é o único que conhece todas as peças.

## bilheteria-em-nodejs-desempenho
- Medir vem antes de otimizar, com o mesmo teste nas duas versões.
- A média engana: o p99 mostra o que sente quem deu azar.
- O atraso do event loop mostra por quanto tempo o servidor ficou sem atender ninguém.
- Trocar três peças bastou, porque as regras não dependem delas.

## bilheteria-em-nodejs-testes-e-entrega
- Cada perigo do início tem um teste que o provoca de propósito.
- A regra é testada sem servidor e sem espera, porque a hora é um parâmetro.
- O contêiner roda sem privilégio de administrador e guarda o banco em um volume.
- Ao desligar, o programa termina os pedidos em andamento antes de sair.
