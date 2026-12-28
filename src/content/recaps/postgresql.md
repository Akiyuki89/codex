## o-que-e-postgresql
- É um banco relacional de código aberto, sem dono e sem licença paga.
- Segue o padrão SQL de perto e aceita extensões.
- Sai uma versão grande por ano, mantida por cinco anos.
- Serve do projeto pequeno ao sistema de milhões de usuários.

## arquitetura-do-postgresql
- Cada conexão ganha um processo só dela.
- Os dados passam por uma memória compartilhada antes do disco.
- Toda mudança é anotada no diário antes de ir para a tabela.
- Ajudantes trabalham ao fundo: limpam, gravam e arquivam.

## instalar-o-postgresql
- Com Docker, um comando põe o banco no ar.
- O psql é o cliente de terminal, e vale aprender.
- A string de conexão reúne usuário, senha, endereço, porta e banco.
- Sem volume, apagar o contêiner apaga os dados.

## database-schema-e-tabela
- A instalação tem bancos, o banco tem schemas, o schema tem tabelas.
- Uma consulta não atravessa de um banco para outro.
- Entre schemas, atravessa sem problema.
- O search_path diz em que schema procurar quando você não informa.

## roles-no-postgresql
- Role é um nome que pode ter poderes. Serve de pessoa ou de grupo.
- Com LOGIN, ele entra. Sem LOGIN, é só um grupo.
- Um role pode ser membro de outro e herdar o que ele pode.
- A aplicação nunca deve entrar como superusuário.

## tipos-numericos-e-de-texto-no-postgresql
- Dinheiro é NUMERIC. Nunca FLOAT.
- Identificador que pode crescer é BIGINT.
- Para texto, use TEXT. Ele não é mais lento que VARCHAR.
- Limite de tamanho com motivo vira um CHECK.

## datas-e-fusos-no-postgresql
- Use TIMESTAMPTZ para tudo o que aconteceu num instante.
- Ele guarda o instante em UTC e mostra no fuso da sessão.
- DATE serve para o que é só um dia, como aniversário.
- AT TIME ZONE converte para a hora de um lugar.

## uuid-arrays-e-enums
- UUID é um código que não se repete no mundo.
- Lista serve para valores simples que sempre andam juntos.
- Enum limita as opções, mas é chato de encolher.
- Intervalo guarda começo e fim num valor só.

## sql-essencial-no-postgresql
- Aspas simples são texto. Aspas duplas são nomes.
- Nomes sem aspas viram minúsculos.
- Dois-pontos duplos convertem tipos.
- Cada comando de estrutura também cabe numa transação.

## returning
- Funciona em INSERT, UPDATE, DELETE e MERGE.
- Evita uma segunda consulta para buscar o id.
- Com old e new, mostra o antes e o depois.
- Dentro de um CTE, alimenta o próximo comando.

## copy-no-postgresql
- COPY carrega arquivos muito mais rápido que INSERT um a um.
- No psql, a versão com barra lê o arquivo da sua máquina.
- ON_ERROR ignore pula as linhas quebradas.
- Carregue numa tabela de passagem e confira antes de juntar.

## tabelas-e-restricoes
- Use GENERATED ALWAYS AS IDENTITY no lugar de SERIAL.
- Dê nome às regras: o erro fica legível.
- Escolha o que acontece com os filhos quando o pai some.
- Crie você mesmo o índice da chave estrangeira.

## restricoes-avancadas-no-postgresql
- WITHOUT OVERLAPS impede períodos que se cruzam.
- EXCLUDE é a versão geral, com qualquer comparação.
- Regra adiável só é conferida no COMMIT.
- DOMAIN dá nome a um tipo com regra embutida.

## lateral-join
- LATERAL deixa a subconsulta enxergar a linha ao lado.
- É ótimo para os N mais recentes de cada um.
- Com o índice certo, cada volta é instantânea.
- LEFT JOIN LATERAL mantém quem não tem nada.

## chaves-naturais-ou-artificiais
- Natural é um dado do mundo real, como CPF ou placa.
- Artificial é um número criado só para identificar.
- O que vem do mundo real muda. Prefira a artificial.
- Mantenha a natural com UNIQUE ao lado.

## uuid-ou-identity
- Número é menor, mais rápido e fácil de ler.
- UUID pode ser criado fora do banco, sem combinar com ninguém.
- Se for UUID, use a versão 7, que nasce em ordem.
- Id difícil de adivinhar não substitui a permissão.

## desnormalizacao
- Normalize primeiro. Desnormalize com um motivo medido.
- Toda cópia precisa de um dono que a mantenha em dia.
- O preço no item do pedido não é cópia: é história.
- Tente índice e view materializada antes.

## nomes-e-convencoes-no-banco
- Minúsculas com sublinhado, sempre.
- Escolha plural ou singular e não misture.
- A chave estrangeira leva o nome da tabela e _id.
- Comentários ficam guardados no próprio banco.

## cte-no-postgresql
- Usada uma vez, a CTE é dissolvida na consulta.
- Usada duas ou mais, é calculada uma vez e guardada.
- MATERIALIZED e NOT MATERIALIZED forçam a escolha.
- INSERT, UPDATE e DELETE também cabem no WITH.

## distinct-on-e-top-n
- DISTINCT ON fica com a primeira linha de cada grupo.
- O ORDER BY decide qual é a primeira.
- O ORDER BY deve começar pelas colunas do ON.
- Para dois ou mais de cada, use row_number ou LATERAL.

## generate-series
- Cria uma linha para cada número ou data do intervalo.
- Resolve o relatório que pula os dias sem venda.
- Fabrica milhões de linhas de teste num comando.

## savepoints
- SAVEPOINT marca um ponto para onde dá para voltar.
- ROLLBACK TO desfaz só o que veio depois dele.
- É a saída quando um erro travaria a transação toda.
- Milhares deles na mesma transação pesam.

## niveis-de-isolamento-no-postgresql
- READ COMMITTED tira uma foto nova a cada comando.
- REPEATABLE READ tira uma foto só, no primeiro comando.
- Mudar o que outro já mudou dá erro no REPEATABLE READ.
- Ninguém lê dado não confirmado, em nível nenhum.

## serializable-no-postgresql
- O resultado equivale a rodar as transações em fila.
- Pega o conflito em que cada um muda uma linha diferente.
- O preço é repetir a transação quando o banco pedir.
- Todas as que participam da regra precisam usar o nível.

## mvcc
- UPDATE não apaga: escreve uma versão nova ao lado.
- Quem começou antes continua vendo a versão antiga.
- Por isso ler não trava gravar, nem gravar trava ler.
- As versões velhas viram lixo, que o vacuum recolhe.

## locks-no-postgresql
- Todo comando pega travas sozinho. A maioria convive bem.
- ALTER TABLE costuma pedir a trava mais forte, que barra até leitura.
- Quem espera forma fila, e a fila barra quem vem depois.
- Use lock_timeout em toda migração.

## select-for-update
- FOR UPDATE lê e trava as linhas até o fim da transação.
- Outra transação que queira as mesmas linhas espera.
- SKIP LOCKED pula as travadas: é a base de uma fila.
- NOWAIT desiste na hora em vez de esperar.

## deadlocks-no-postgresql
- Acontece quando cada um segura o que o outro quer.
- O PostgreSQL detecta em cerca de um segundo e cancela um.
- A cura é travar sempre na mesma ordem.
- O programa deve repetir a transação cancelada.

## lock-otimista-e-pessimista
- Pessimista tranca antes, porque espera conflito.
- Otimista deixa todos trabalharem e confere ao salvar.
- O otimista usa uma coluna de versão no WHERE.
- Zero linhas alteradas quer dizer que alguém passou na frente.

## b-tree
- É o índice que CREATE INDEX cria, se você não disser outro.
- Cada página aponta para centenas de outras. Por isso é tão baixa.
- As folhas ficam ligadas em ordem, e intervalos são rápidos.
- Serve para igualdade, comparação, ordenação e prefixo.

## tipos-de-indice-no-postgresql
- B-tree responde a igual, maior e menor. É o padrão.
- GIN responde “contém”: listas, JSON e textos.
- GiST responde “cruza” e “perto de”.
- BRIN é minúsculo e serve a tabelas enormes em ordem de chegada.

## indices-parciais-e-de-expressao
- Parcial guarda só as linhas que cumprem um WHERE.
- De expressão guarda o resultado de uma função.
- A consulta precisa repetir a mesma condição ou expressão.
- Parcial com UNIQUE cria regras com exceção.

## covering-index
- Se o índice tem todas as colunas pedidas, a tabela nem é aberta.
- INCLUDE leva colunas de carona, sem entrar na ordem.
- Depende do vacuum em dia para funcionar bem.
- Índice com carona demais vira uma segunda tabela.

## seletividade-e-scans
- Filtro seletivo deixa passar poucas linhas, e o índice brilha.
- Se passa muita coisa, ler tudo em sequência é mais barato.
- O bitmap é o meio-termo: anota as páginas e visita em ordem.
- Para confirmar, compare os dois planos em vez de discutir.

## criar-indice-em-producao
- CREATE INDEX comum impede gravações enquanto roda.
- CONCURRENTLY deixa gravar, e demora mais.
- Se falhar, sobra um índice inválido: apague e repita.
- Ele não pode rodar dentro de uma transação.

## plano-de-execucao
- Leia de dentro para fora: o passo mais recuado acontece primeiro.
- Compare as linhas previstas com as reais.
- Multiplique o tempo e as linhas pelo número de voltas.
- Buffers mostra quanto veio da memória e quanto do disco.

## algoritmos-de-join-no-postgresql
- Nested Loop: para cada linha, procura a outra. Ótimo com poucas.
- Hash Join: monta um fichário da menor e passa a maior por ele.
- Merge Join: anda junto por duas listas já em ordem.
- Você não escolhe. Mas entender explica por que ficou lento.

## estatisticas-do-planner
- O planejador decide com base em uma amostra dos dados.
- ANALYZE atualiza a amostra. O autovacuum faz isso sozinho.
- Depois de uma carga grande, rode você mesmo.
- Colunas que andam juntas pedem CREATE STATISTICS.

## pg-stat-statements
- Soma o tempo e as chamadas de cada consulta parecida.
- Ordene pelo tempo total, não só pelo tempo médio.
- Uma rápida chamada um milhão de vezes pode ser a pior.
- Precisa ser carregado na inicialização do servidor.

## receita-para-query-lenta
- Descubra primeiro se está lenta ou se está esperando.
- Pegue o plano real, com os valores reais.
- Ataque o passo que mais pesa, um de cada vez.
- Meça de novo e guarde o antes e o depois.

## paginas-e-tuplas
- A tabela é um arquivo dividido em páginas de 8 kB.
- O banco sempre lê e grava a página inteira.
- Valores grandes são comprimidos e guardados à parte.
- Atualizar coluna sem índice pode ser bem mais barato.

## vacuum
- Libera o espaço das linhas mortas para ser reutilizado.
- Normalmente não devolve o espaço ao disco.
- Não impede ninguém de ler nem de gravar.
- Também evita que a contagem de transações dê a volta.

## autovacuum
- Roda sozinho quando a sujeira passa de um limite.
- O limite padrão é 20% da tabela, tarde demais para as gigantes.
- Ajuste por tabela, sem mexer em todas.
- Nunca desligue. Se incomoda, deixe-o mais frequente e mais leve.

## bloat-e-repack
- Bloat é o espaço vazio que sobra dentro da tabela.
- Um pouco é normal e até ajuda.
- REPACK CONCURRENTLY, do PostgreSQL 19, reescreve sem travar.
- Reescrever sem corrigir a causa só adia o problema.

## jsonb
- JSONB é o formato que você quer: compacto e pesquisável.
- Uma seta devolve JSON, e duas devolvem texto.
- Dá para mudar um campo sem reescrever o documento na aplicação.
- Campo que não existe devolve NULL, sem erro.

## consultas-em-jsonb
- O operador de contenção pergunta se o documento tem aquele pedaço.
- jsonb_array_elements transforma a lista em linhas.
- JSON_TABLE entrega uma tabela com colunas e tipos.
- json_agg faz o caminho de volta, de linhas para lista.

## indices-em-jsonb
- Um campo só, muito buscado, pede índice de expressão.
- Buscas variadas por contenção pedem GIN.
- A consulta precisa usar o operador que o índice conhece.
- GIN pesa nas gravações. Crie com motivo.

## jsonb-ou-coluna
- Filtra, soma ou liga com outra tabela? Coluna.
- Varia de linha para linha e só é exibido? JSONB.
- O modelo misto resolve a maioria dos casos.
- Dá para promover um campo a coluna depois.

## materialized-views-no-postgresql
- O REFRESH comum bloqueia quem está lendo.
- CONCURRENTLY deixa ler, e exige um índice único.
- O PostgreSQL não atualiza sozinho: agende.
- Guarde a hora da última atualização e mostre na tela.

## plpgsql
- Acrescenta variáveis, IF, laços e tratamento de erro ao SQL.
- DO executa um bloco sem criar função.
- RAISE manda mensagens ou interrompe com erro.
- Se um SQL só resolve, ele é mais rápido que um laço.

## triggers-no-postgresql
- Por linha dispara mil vezes em mil linhas. Por comando, uma.
- REFERENCING entrega todas as linhas mudadas de uma vez.
- Um gatilho genérico com JSONB audita qualquer tabela.
- Vários no mesmo momento rodam em ordem alfabética.

## generated-columns
- O valor vem de uma conta com colunas da mesma linha.
- VIRTUAL calcula ao ler e não ocupa espaço. É o padrão.
- STORED calcula ao gravar e aceita índice.
- Ninguém consegue gravar um valor errado nela.

## particionamento-de-tabelas
- Você consulta uma tabela só, e o banco abre as partes certas.
- Apagar um mês vira descartar uma parte, na hora.
- Só ajuda a consulta que filtra pela chave da partição.
- Não é para toda tabela grande. Índice vem antes.

## tipos-de-particao
- RANGE divide por faixas, como meses. É o mais usado.
- LIST divide por valores fixos, como país ou estado.
- HASH espalha por igual, sem significado.
- A chave certa é a que aparece no WHERE.

## manutencao-de-particoes
- Crie as próximas partes com folga e de forma automática.
- DETACH tira uma parte sem apagar os dados.
- DROP de uma parte é instantâneo e não deixa lixo.
- Um índice na tabela-mãe vale para todas as partes.

## permissoes-no-postgresql
- É preciso poder entrar no banco, no schema e na tabela.
- GRANT ON ALL TABLES só vale para as que já existem.
- ALTER DEFAULT PRIVILEGES cobre as futuras.
- O dono da tabela pode tudo. Separe o dono da aplicação.

## row-level-security
- A política é um filtro que o banco põe em toda consulta.
- USING decide o que se vê. WITH CHECK, o que se grava.
- O dono da tabela e o superusuário passam por cima.
- Com pool de conexões, defina o usuário dentro da transação.

## pg-hba-e-tls
- O pg_hba.conf é lido de cima para baixo. A primeira linha que combina decide.
- Use scram-sha-256 para senhas. O md5 está de saída.
- hostssl aceita só conexões cifradas.
- No cliente, verify-full garante que o servidor é quem diz ser.

## multi-tenant-no-postgresql
- Tabelas compartilhadas com tenant_id é o ponto de partida comum.
- Schema por cliente complica migrações quando são centenas.
- Banco por cliente isola mais e custa mais.
- Com tabelas compartilhadas, use RLS como segunda trava.

## pg-dump-e-pg-restore
- pg_dump grava um retrato coerente sem parar o banco.
- O formato custom permite restaurar só uma parte.
- Usuários ficam de fora: use pg_dumpall para os globais.
- Backup que nunca foi restaurado é só esperança.

## pitr
- Junta uma cópia completa com o diário de tudo que veio depois.
- Permite voltar a qualquer instante, não só à hora da cópia.
- Restaure sempre ao lado, nunca por cima.
- Use uma ferramenta pronta, como pgBackRest, para o dia a dia.

## rpo-e-rto-no-banco
- RPO é quanto dado se pode perder. RTO, quanto tempo parado.
- Réplica não é backup: o erro também é copiado.
- Três cópias, dois lugares diferentes, uma fora de casa.
- Marque no calendário o dia de restaurar de verdade.

## wal
- Toda mudança é escrita no diário antes de ir para a tabela.
- O COMMIT só responde depois que o diário chega ao disco.
- Depois de uma queda, o banco relê o diário e refaz.
- Réplicas e PITR também se alimentam dele.

## checkpoints
- No checkpoint, as páginas alteradas da memória vão para o disco.
- Ele define de onde a recuperação começa.
- Muito frequente, gasta disco à toa. Muito raro, demora a voltar.
- Aumente max_wal_size se eles acontecem antes da hora.

## replicacao-fisica
- A réplica recebe o diário do principal e repete tudo.
- Ela aceita leituras, e nunca gravações.
- Há um atraso, quase sempre de milissegundos.
- É a cópia da instalação inteira, na mesma versão.

## replicacao-sincrona
- Assíncrona é rápida e pode perder as últimas transações.
- Síncrona não perde, e soma a viagem de rede a cada COMMIT.
- Com uma réplica só, se ela cair, as gravações param.
- Tenha duas e exija a confirmação de qualquer uma.

## replication-slots
- O slot impede o principal de apagar o que a réplica não leu.
- Sem ele, uma réplica que caiu pode não conseguir voltar.
- Slot abandonado guarda diário até encher o disco.
- Ponha um limite e um alerta.

## replicacao-logica
- Quem tem os dados publica. Quem quer recebe assina.
- Escolhe tabelas, colunas e até linhas.
- Funciona entre versões diferentes. É ótima para atualizar.
- Mudanças de estrutura não são copiadas.

## failover-e-switchover
- Switchover é planejado. Failover é na emergência.
- Promover a réplica é rápido. Decidir é a parte difícil.
- O principal antigo não pode voltar achando que ainda manda.
- pg_rewind recoloca o antigo como réplica.

## patroni
- Um agente por servidor cuida do PostgreSQL dele.
- A liderança é uma chave com prazo num cofre comum, como o etcd.
- Quem não renova a chave perde o posto e se rebaixa.
- O cofre precisa de três nós ou mais.

## roteamento-de-conexoes
- Vários endereços na string já resolvem casos pequenos.
- O HAProxy pergunta a cada servidor quem é o principal.
- Uma porta para gravar, outra para ler.
- A aplicação precisa saber reconectar.

## pool-de-conexoes-no-postgresql
- Abrir uma conexão é caro: ela cria um processo no servidor.
- O pool mantém algumas abertas e as empresta.
- Quem pega precisa devolver, mesmo quando dá erro.
- Mais conexões não quer dizer mais velocidade.

## pgbouncer
- Fica entre a aplicação e o banco, falando a mesma língua.
- No modo transação, a conexão só fica presa enquanto há trabalho.
- O que vale para a sessão inteira não funciona nesse modo.
- É pequeno, leve e resolve o excesso de conexões.

## tamanho-do-pool
- O banco só trabalha de verdade em poucas coisas ao mesmo tempo.
- Comece com cerca de duas vezes os núcleos do servidor do banco.
- Conexão a mais vira disputa, e tudo fica mais lento.
- Meça a espera no pool antes de aumentar.

## memoria-do-postgresql
- shared_buffers é a memória comum. Comece com 25% da máquina.
- work_mem vale por operação, e não por conexão. Cuidado.
- maintenance_work_mem acelera índices e vacuum.
- effective_cache_size não reserva nada: é só uma dica.

## configuracao-do-postgresql
- ALTER SYSTEM grava a mudança. O reload a aplica.
- Alguns parâmetros só mudam reiniciando.
- Dá para ajustar por banco, por usuário ou por transação.
- Mude pouco, anote o motivo e meça.

## disco-e-planner
- random_page_cost padrão ainda pensa em disco giratório.
- Em SSD, use perto de 1.1 e o banco usará mais os índices.
- Consultas pesadas podem se dividir entre vários processos.
- Desde o 18, o banco lê o disco sem ficar parado esperando.

## visoes-de-estatisticas
- pg_stat_activity mostra quem está fazendo o quê agora.
- pg_stat_user_tables mostra leituras, gravações e lixo.
- pg_stat_user_indexes revela índices que ninguém usa.
- Os números somam desde a última vez que foram zerados.

## locks-e-conexoes-presas
- A culpada costuma ser uma transação aberta e esquecida.
- pg_blocking_pids diz quem segura quem.
- Cancele a consulta antes de derrubar a conexão.
- Um limite de tempo evita que aconteça de novo.

## painel-do-postgresql
- Mostre conexões, latência, travas, atraso, disco e lixo.
- Alerte pelo que exige ação, e não por qualquer oscilação.
- Disco enchendo é o alerta mais importante de todos.
- Guarde histórico: o normal só se descobre comparando.

## rds-e-aurora-postgresql
- O provedor cuida da máquina, dos backups e da troca na queda.
- Consultas, índices e modelagem continuam com você.
- Aurora troca o disco por um armazenamento distribuído próprio.
- Você não ganha superusuário nem acesso ao servidor.

## operar-rds-postgresql
- Parâmetros moram num grupo, e alguns pedem reinício.
- Snapshot é uma foto que fica. Backup automático tem prazo.
- Restaurar cria sempre um banco novo, com outro endereço.
- Para trocar de versão, prefira o modo azul e verde.

## seguranca-no-rds
- O banco fica em sub-rede privada, sem endereço público.
- O security group aceita só o grupo da aplicação.
- A criptografia do disco é escolhida na criação.
- Exija TLS com rds.force_ssl.

## extensoes-do-postgresql
- Uma extensão acrescenta tipos, funções e índices.
- Muitas já vêm junto, basta CREATE EXTENSION.
- Ela vale só no banco em que foi criada.
- Na nuvem, confira se está na lista do provedor.

## busca-textual-e-pg-trgm
- Busca textual entende palavras, plurais e relevância.
- Trigramas acham parecidos, mesmo com erro de digitação.
- Os dois usam índice GIN e ficam rápidos.
- Um buscador dedicado só compensa em casos maiores.

## pgvector
- Um embedding é o sentido de um texto em forma de números.
- Textos parecidos ficam perto um do outro.
- Um operador calcula a distância, e o ORDER BY traz os vizinhos.
- O índice HNSW é rápido e aproximado.

## postgis-e-timescaledb
- PostGIS entende pontos, linhas e áreas no mapa.
- Longitude vem antes da latitude.
- TimescaleDB particiona por tempo sozinho e comprime.
- Para pouco volume, partições comuns já servem.

## leitura-e-escrita-separadas
- O principal grava, e as réplicas dividem as leituras.
- A réplica está sempre um instante atrasada.
- Quem acabou de gravar deve ler do principal, ou esperar.
- Tente índice e cache antes. É mais simples.

## sharding-no-postgresql
- Cada servidor guarda uma parte dos dados.
- A chave decide tudo: escolha a que aparece em toda consulta.
- Consulta que cruza servidores fica lenta e limitada.
- É o último recurso. Poucos sistemas precisam.

## outbox-e-inbox-no-postgresql
- O evento é gravado numa tabela, na mesma transação do dado.
- Um trabalhador lê essa tabela e publica depois.
- A mesma mensagem pode chegar duas vezes. Isso é normal.
- A inbox anota os ids já tratados e ignora o repetido.

## cdc-no-postgresql
- As mudanças são lidas do WAL, e não das tabelas.
- Pega até o que foi alterado na mão.
- O slot segura o diário: vigie o disco.
- Quem ouve passa a depender das suas tabelas. Pense na outbox.

## event-sourcing-e-cqrs-no-postgresql
- Em vez do estado atual, guarda-se cada fato que aconteceu.
- O estado é calculado lendo os fatos em ordem.
- CQRS separa a tabela de gravar da tabela de ler.
- É poderoso e trabalhoso. Use onde a história importa.

## migracoes-sem-parada
- Durante o deploy, a versão velha e a nova convivem.
- Primeiro acrescente, depois migre, só então remova.
- Toda migração começa com lock_timeout.
- Preencha dados antigos em lotes pequenos.

## saga-e-banco-por-servico
- Cada serviço é dono do próprio banco. Os outros pedem por API ou evento.
- Uma transação não atravessa dois bancos.
- A saga faz passo a passo e desfaz com ações contrárias.
- Se tudo cabe num banco só, fique num banco só.

## cheat-sheet-do-psql
- Comandos com barra são do psql. Os outros são SQL.
- Os moldes seguem as práticas da trilha.
- Guarde também a cola de diagnóstico para os dias ruins.

## cheat-sheet-de-diagnostico-postgresql
- Uma consulta para cada pergunta, em ordem de urgência.
- Todas só leem. As que derrubam algo estão marcadas.
- Cada resposta leva ao artigo com o conserto.

## agenda-com-postgresql
- O projeto marca, remarca e cancela consultas, mostra horários livres e envia lembretes.
- Cinco perigos guiam o desenho: horário cruzado, clínica curiosa, tabela gigante, lembrete perdido e pergunta lenta.
- A regra mais importante mora no banco, onde nenhum programa consegue pular por cima dela.
- Medimos tudo com dois milhões de consultas, em três desenhos de tabela.

## agenda-com-postgresql-arquitetura
- Regra que depende só do pedido fica no domínio, em funções puras.
- Regra que depende das outras linhas fica no banco, porque só ele vê todas ao mesmo tempo.
- As portas falam de consultas e horários, sem citar SQL.
- O dia da consulta é o do relógio da parede da clínica, e não o do servidor.

## agenda-com-postgresql-horarios
- Conferir e depois gravar deixa uma brecha: na medição, cinquenta pessoas marcaram o mesmo horário.
- A restrição de exclusão recusa dois períodos que se sobrepõem para o mesmo profissional.
- Sozinha, ela é correta e lenta na disputa, porque os pedidos esperam uns pelos outros em círculo.
- Uma trava por profissional e dia organiza a fila, e a restrição continua como última barreira.

## agenda-com-postgresql-isolamento
- Com segurança por linha, a clínica errada recebe zero linhas, e não um erro que alguém ignora.
- A clínica da vez vale só dentro da transação, porque as conexões são reaproveitadas.
- As partições não recebem permissão, pois a regra da tabela mãe não vale na porta dos fundos.
- A restrição de horários enxerga todas as clínicas, inclusive o que quem pediu não pode ver.

## agenda-com-postgresql-particoes
- Cada mês é uma tabela, e o banco abre só as que a pergunta precisa.
- A partição nasce solta e depois é encaixada, para a agenda não parar.
- O grande ganho está em jogar fora um mês antigo, e não em ler mais rápido.
- Horários livres saem de uma subtração: o expediente menos o que está ocupado.

## agenda-com-postgresql-lembretes
- O lembrete é gravado na mesma transação da consulta, então não existe um sem o outro.
- SKIP LOCKED faz cada trabalhador pular o que outro já está pegando.
- Pegar um aviso é adiá-lo por um minuto: se o trabalhador cair, ele volta sozinho.
- Nenhuma trava fica aberta enquanto o serviço de mensagens pensa.

## agenda-com-postgresql-desempenho
- Os índices deram o grande salto na leitura, e as partições quase não mudaram esse tempo.
- A versão com partições perdeu no histórico do paciente e ocupou o dobro do disco.
- A fila em lotes, sem segurar trava, enviou cerca de 50 vezes mais que o FOR UPDATE simples.
- Soltar um mês antigo gravou de 50 a 270 vezes menos no diário do banco, conforme a rodada.

## agenda-com-postgresql-testes-e-entrega
- Os testes criam um banco novo com as mesmas migrações da produção.
- O programa testado entra com o papel limitado, e não com o do dono.
- A entrega migra primeiro e só depois liga os trabalhadores.
- Ao desligar, o trabalhador termina o que pegou antes de sair.
