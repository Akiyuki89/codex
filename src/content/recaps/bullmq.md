## filas-de-tarefas
- Trabalho demorado sai da requisição e vai para uma fila. A API responde na hora.
- A resposta 202 quer dizer: recebi o pedido e vou processar.
- A fila absorve picos: o trabalho espera a vez, e o servidor não cai.
- Nem tudo merece fila. Se o usuário precisa do resultado agora e ele é rápido, faça na hora.

## producer-queue-e-worker
- Producer cria o job, a queue guarda, e o worker executa.
- Os dois lados não se conhecem. Eles só combinam o nome da fila e o formato dos dados.
- API e worker podem ser processos separados, com quantidades diferentes.
- O job carrega o mínimo: ids e parâmetros, nunca o arquivo inteiro.

## estados-do-job
- Caminho feliz: waiting, active e completed.
- Quando falha e ainda há tentativas, o job vai para delayed e volta. Sem tentativas, vai para failed.
- Failed é guardado para você investigar e tentar de novo.
- Fila pausada não perde jobs: eles continuam em waiting.

## entrega-pelo-menos-uma-vez
- A fila promete pelo menos uma vez. O mesmo job pode rodar de novo.
- A repetição acontece quando o worker faz o efeito e cai antes de avisar.
- Idempotência é o que torna a repetição inofensiva.
- Não existe opção de configuração que garanta exatamente uma vez para um efeito externo.

## redis-por-tras-da-fila
- O Redis é o banco da fila: guarda os jobs, a ordem e os estados.
- Cada estado é uma estrutura diferente, e um script Lua move o job de uma para outra sem interrupção.
- Nunca edite essas chaves na mão.
- O prefixo separa ambientes que dividem o mesmo Redis.

## persistencia-do-redis-para-filas
- Para filas, use maxmemory-policy noeviction. Qualquer outra pode apagar jobs.
- Ligue o AOF com appendfsync everysec: em uma queda, você perde cerca de um segundo.
- Separe o Redis da fila do Redis do cache.
- Limpe jobs concluídos, ou a memória enche.

## seguranca-do-redis-nas-filas
- O Redis da fila nunca fica exposto na internet.
- Use usuário e senha próprios da aplicação, e TLS fora da rede privada.
- Os dados do job ficam em texto puro. Não coloque senha, token nem cartão.
- Quem escreve no Redis consegue mandar o worker trabalhar. Valide os dados do job.

## instalar-o-bull
- O Bull recebe só correções. Projeto novo começa com BullMQ.
- No Bull, uma única classe adiciona, processa e emite eventos.
- Use nomes de fila curtos e por assunto: emails, relatorios, pagamentos.

## producer-e-processor-no-bull
- queue.add cria o job. queue.process define quem executa.
- Lançar um erro marca o job como falho. Terminar normalmente marca como concluído.
- Concorrência alta serve para quem espera rede. Para CPU, use mais processos.

## eventos-e-repeticao-no-bull
- Eventos comuns só chegam no processo que executou. Com o prefixo global, chegam em todos.
- Um job repetível é identificado pelo nome, pelo cron e pelo jobId.
- Mudar o cron cria outra repetição. Remova a antiga, ou as duas rodam.

## falhas-e-limites-no-bull
- Concorrência é quantos ao mesmo tempo. Limiter é quantos por período.
- Repita erro passageiro. Erro que vai se repetir igual não merece nova tentativa.
- Job travado volta para a fila uma vez, por padrão. Na próxima, falha.
- Desligue com queue.close, que espera os jobs ativos.

## paineis-de-filas
- O Bull Board funciona com Bull e BullMQ e mostra jobs, dados e erros.
- Proteja o painel com login. Ele expõe os dados de todos os jobs.
- Repetir na mão repete também o efeito. Confirme que o job é idempotente.
- Obliterate apaga a fila inteira, sem volta.

## componentes-do-bullmq
- Queue adiciona, Worker executa, QueueEvents escuta de fora e FlowProducer cria árvores de jobs.
- O QueueScheduler não existe mais. O próprio Worker cuida de atrasos e travamentos.
- No BullMQ 6, instale também o ioredis: ele não vem mais junto.

## conexao-do-bullmq
- Cada Queue, Worker e QueueEvents abre pelo menos uma conexão.
- Queues podem dividir a mesma conexão. O Worker duplica a dele, porque fica bloqueado esperando.
- No producer, falhe rápido. No worker, use maxRetriesPerRequest null.
- Não use pool nem o keyPrefix do ioredis. O BullMQ tem a opção prefix.

## adicionar-jobs-no-bullmq
- add recebe nome, dados e opções. Use defaultJobOptions para não repetir as opções.
- Sem retenção definida, os jobs concluídos ficam no Redis para sempre.
- Prioridade 1 é a mais alta entre as definidas. Job sem prioridade passa na frente de todas.
- O jobId não aceita dois-pontos nem número inteiro.

## worker-do-bullmq
- O worker chama a sua função. O retorno vira resultado, e o erro vira falha.
- Concorrência ajuda quem espera rede. Para CPU, use processo separado ou mais máquinas.
- CPU presa impede a renovação da trava, e o job roda de novo.
- O limite por worker se multiplica pelas instâncias. O global vale para a fila toda.

## eventos-do-bullmq
- worker.on só enxerga o próprio worker. QueueEvents enxerga a fila inteira.
- QueueEvents recebe o id do job, e não o objeto.
- Evento serve para avisar e medir. O passo seguinte do negócio deve ser outro job.

## agendar-jobs-no-bullmq
- upsertJobScheduler cria ou atualiza a agenda. O id é a identidade dela.
- Várias instâncias podem chamar juntas: a agenda continua sendo uma.
- Defina o fuso com tz, ou o horário segue o do servidor.
- A opção repeat saiu no BullMQ 6. Ela é ignorada sem erro, e o job roda uma vez só.

## fluxos-no-bullmq
- O pai espera em waiting-children até o último filho concluir.
- getChildrenValues entrega ao pai o resultado de cada filho.
- Por padrão, um filho que falha deixa o pai esperando para sempre.
- Defina a reação à falha em cada filho, com failParentOnFailure ou ignoreDependencyOnFailure.

## rate-limit-no-bullmq
- Concorrência é quantos ao mesmo tempo. Limiter é quantos por período.
- O limite vale para a fila inteira, e não por worker.
- Ao receber 429, pause a fila com rateLimit e lance RateLimitError. Isso não conta como falha.
- Limites diferentes pedem filas diferentes.

## jobs-grandes-em-partes
- Divida o trabalho em lotes, e cada lote vira um job.
- Um id de lote permite acompanhar o total e repetir só o que falhou.
- Mande o intervalo de ids, e não os registros.
- Lote bom roda em segundos, e não em horas.

## novas-tentativas-no-bullmq
- attempts é o total de execuções, contando a primeira.
- Backoff exponencial dobra a espera e dá tempo de o outro lado se recuperar.
- Jitter embaralha os horários, para que todos não voltem juntos.
- Para erro que não vai mudar, lance UnrecoverableError.

## jobs-travados
- O worker renova uma trava enquanto trabalha. Sem renovação, o job é dado como travado.
- As causas comuns são processo morto à força e CPU presa.
- O job volta para a fila uma vez. Se travar de novo, falha.
- Stalled maior que zero merece alerta: algo rodou duas vezes.

## mensagens-venenosas-na-fila
- Um job venenoso falha sempre, não importa quantas vezes você tente.
- Limite as tentativas e, no fim, mova para uma fila de quarentena com o motivo.
- Corrija a causa antes de reprocessar.
- Quarentena sem alerta é só um lixo escondido.

## jobs-sem-duplicidade
- jobId e deduplication impedem entradas repetidas na fila.
- Nenhum dos dois impede que o mesmo job execute duas vezes.
- Quem protege o efeito é uma chave única no banco ou no provedor.
- Um jobId removido pela retenção pode entrar de novo.

## arquitetura-de-filas
- Separe em filas o que tem urgência, ritmo ou carga diferente.
- Workers de rede e de CPU pedem máquinas e concorrências diferentes.
- Antes de aumentar workers, veja se o banco e as APIs aguentam.
- O gargalo costuma estar em quem o worker chama, e não na fila.

## bullmq-com-nestjs
- BullModule.forRoot define a conexão, e registerQueue cria cada fila.
- Quem adiciona recebe a fila com InjectQueue.
- Quem processa é uma classe com Processor que estende WorkerHost.
- Rode a API e os workers em processos diferentes, com o mesmo código.

## redis-em-alta-disponibilidade
- Sentinel oferece um reserva pronto para assumir. Cluster divide os dados entre várias máquinas.
- No Cluster, ponha o prefixo entre chaves, para que a fila inteira fique no mesmo lugar.
- Uma fila não se divide: ela cabe inteira em um nó.
- Na troca, os últimos instantes podem se perder, e jobs ativos podem repetir.

## filas-multi-tenant
- Faça uma fila por domínio e coloque o tenantId nos dados.
- Milhares de filas pesam no Redis e são impossíveis de operar.
- Valide o job no worker: formato e se o recurso é mesmo daquele cliente.
- Um cliente grande pode atrasar os outros. Limite quantos jobs ele coloca por vez.

## observabilidade-de-filas
- A métrica mais honesta é a idade do job mais antigo, e não o tamanho da fila.
- Leve o correlationId da requisição dentro do job.
- Alerte quando o backlog cresce por minutos seguidos, quando há falhas demais e quando há stalled.
- O BullMQ exporta contagens para o Prometheus com uma chamada.

## desligar-workers
- worker.close para de pegar jobs novos e espera os ativos.
- O tempo que a plataforma dá precisa ser maior que o job mais longo.
- Job que não cabe nesse tempo deve ser dividido.
- Worker não recebe tráfego HTTP, então não precisa de readiness como uma API.

## bull-ou-bullmq
- Projeto novo: BullMQ.
- Projeto com Bull estável e simples: pode ficar, sem pressa.
- Precisa de fluxos, dedup, telemetria ou outra linguagem: migre.
- Se vários sistemas precisam receber o mesmo evento, talvez você queira um broker, e não uma fila de tarefas.

## migrar-para-o-bullmq
- Os formatos são incompatíveis. Use nomes de fila ou prefixo novos.
- Migre uma fila por vez, começando pela menos crítica.
- Garanta a idempotência antes de começar.
- O attemptsMade conta diferente: no BullMQ, um sucesso de primeira já vale 1.

## bullmq-6
- O ioredis não vem mais junto. Instale os dois.
- Repeat, debounce, job.discard e o estado paused saíram.
- As filas podem ficar no PostgreSQL, sem Redis.
- Antes de atualizar, procure por repeat no código: ele é ignorado em silêncio.

## cheat-sheet-de-bullmq
- Instale bullmq e ioredis. Queue adiciona, Worker executa, QueueEvents escuta.
- Defina attempts, backoff e retenção em todas as filas.
- No Redis: AOF ligado e noeviction.
- No worker: erro tratado, close no SIGTERM e efeito idempotente.
