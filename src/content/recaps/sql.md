## o-que-e-sql
- SQL é a linguagem para conversar com bancos de dados relacionais.
- Você descreve o resultado que quer. O banco decide o caminho.
- Com poucas palavras se cria, lê, muda e apaga dados.
- A base é a mesma em quase todo banco, com sotaques diferentes.

## tabelas-linhas-e-colunas
- Uma tabela guarda um assunto só: clientes, produtos, pedidos.
- Cada linha é uma coisa. Cada coluna é uma característica dela.
- Toda coluna tem um tipo, e o banco recusa o que não combina.
- A linha não tem ordem fixa: quem quer ordem pede ORDER BY.

## sgbds-e-dialetos
- SGBD é o programa que guarda os dados e entende o SQL.
- O padrão SQL é comum, mas cada programa tem o próprio sotaque.
- Limite de linhas, datas e juntar textos são o que mais muda.
- Na dúvida sobre qual aprender, o PostgreSQL segue bem o padrão.

## ambiente-para-praticar-sql
- Um comando do Docker já deixa um PostgreSQL pronto para brincar.
- A Loja tem clientes, produtos, categorias, pedidos, itens e funcionários.
- Cole o script uma vez e todos os exemplos da trilha funcionam.
- Banco de estudo pode ser quebrado à vontade: apague e recomece.

## palavras-chave-do-sql
- Cada comando termina com ponto e vírgula.
- Texto vai entre aspas simples. Aspas duplas são para nomes.
- Maiúsculas nas palavras do SQL são costume, não obrigação.
- Comente com dois hífens até o fim da linha.

## tipos-de-dados-no-sql
- O tipo diz o que a coluna aceita e o que se pode fazer com ela.
- Dinheiro é NUMERIC, nunca FLOAT.
- CPF, CEP e telefone são texto: você não soma telefones.
- Data vai em coluna de data, não em texto.

## null-no-sql
- NULL quer dizer valor desconhecido ou ausente.
- Comparar qualquer coisa com NULL dá desconhecido, nem verdade nem mentira.
- Pergunte com IS NULL e IS NOT NULL.
- NOT IN com um NULL na lista não devolve nada.

## operadores-do-sql
- Comparação responde sim ou não: igual, diferente, maior, menor.
- AND exige os dois lados. OR aceita um só.
- AND é lido antes de OR. Na dúvida, use parênteses.
- BETWEEN inclui as duas pontas, e isso engana em data com hora.

## select-e-filtros
- SELECT escolhe as colunas. WHERE escolhe as linhas.
- Ler não muda nada: SELECT é seguro para explorar.
- Peça só as colunas de que precisa, em vez de asterisco.
- Antes de UPDATE ou DELETE, teste o mesmo WHERE num SELECT.

## order-by-e-limit
- Sem ORDER BY, a ordem das linhas não é garantida.
- ASC é crescente, e é o padrão. DESC é decrescente.
- LIMIT sem ORDER BY devolve linhas quaisquer.
- Desempate por uma coluna única, ou a ordem muda sozinha.

## distinct-e-aliases
- DISTINCT remove linhas repetidas do resultado, não da tabela.
- Ele olha a linha inteira pedida, não só a primeira coluna.
- AS dá apelido a colunas e tabelas, só naquela consulta.
- DISTINCT para esconder repetição de JOIN é sinal de erro.

## ordem-de-execucao-do-select
- Escreve-se SELECT primeiro. Lê-se FROM primeiro.
- A ordem é FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY e LIMIT.
- O apelido nasce no SELECT, por isso o WHERE não o conhece.
- WHERE filtra linhas. HAVING filtra grupos já prontos.

## familias-do-sql
- DDL mexe na estrutura: CREATE, ALTER e DROP.
- DML mexe nos dados: INSERT, UPDATE e DELETE.
- DCL cuida das permissões, e TCL, das transações.
- DROP apaga a tabela. DELETE apaga linhas. Não confunda.

## create-table
- CREATE TABLE define colunas, tipos e regras.
- IDENTITY faz o banco numerar as linhas sozinho.
- DEFAULT preenche o que não foi informado.
- Comece com quase tudo NOT NULL e libere só o que pode faltar.

## alter-e-drop-table
- ALTER TABLE muda colunas e regras sem recriar a tabela.
- Coluna nova obrigatória precisa de um valor padrão para as linhas antigas.
- DROP com CASCADE leva junto tudo o que depende da tabela.
- Renomear coluna quebra o programa que ainda usa o nome velho.

## insert
- Diga as colunas, e depois os valores na mesma ordem.
- Várias linhas num INSERT só é muito mais rápido.
- INSERT com SELECT copia de outra tabela.
- Se uma linha do lote falhar, nenhuma entra.

## update-e-delete
- UPDATE muda, DELETE apaga. Os dois obedecem ao WHERE.
- Sem WHERE, atingem a tabela inteira, sem perguntar.
- Primeiro SELECT com o mesmo WHERE, depois o comando.
- Dentro de uma transação dá para conferir antes de confirmar.

## upsert-e-merge
- UPSERT é inserir ou atualizar num passo só.
- Precisa de uma regra de unicidade para saber o que já existe.
- EXCLUDED é a linha que tentou entrar.
- Procurar antes e inserir depois falha com dois pedidos juntos.

## chave-primaria
- A chave primária identifica uma linha sem deixar dúvida.
- Ela nunca repete e nunca é nula.
- Cada tabela tem uma só, mas ela pode juntar várias colunas.
- Prefira um número sem significado a um dado que pode mudar.

## chave-estrangeira
- A chave estrangeira guarda a chave de uma linha de outra tabela.
- O banco não deixa apontar para quem não existe.
- Também não deixa apagar quem ainda é apontado, a não ser que você diga o que fazer.
- Crie um índice nela: quase nenhum banco cria sozinho.

## not-null-unique-e-check
- NOT NULL obriga. UNIQUE impede repetição. CHECK confere uma condição.
- A regra vale para qualquer programa que gravar ali.
- Validar no formulário ajuda o usuário. Validar no banco protege o dado.
- UNIQUE costuma aceitar vários NULL.

## relacionamentos-entre-tabelas
- Um para muitos: a chave fica do lado de muitos.
- Muitos para muitos: precisa de uma tabela no meio.
- Um para um: a chave fica em um dos lados, com UNIQUE.
- Na dúvida, faça a pergunta nos dois sentidos.

## normalizacao
- Cada informação mora em um único lugar.
- 1FN: um valor por célula. 2FN: depende da chave inteira. 3FN: só da chave.
- Repetição gera contradição quando alguém corrige só um lado.
- O preço da venda se copia de propósito: é história, não repetição.

## funcoes-de-agregacao
- Agregar é resumir muitas linhas em um valor.
- COUNT com asterisco conta linhas. COUNT de uma coluna pula os NULL.
- SUM de nenhuma linha é NULL, não zero.
- FILTER conta só as linhas que cumprem uma condição.

## agregacao-com-group-by
- GROUP BY junta linhas com o mesmo valor em um montinho.
- Cada montinho vira uma linha no resultado.
- Toda coluna do SELECT está no GROUP BY ou dentro de uma função.
- Cliente sem pedido só aparece com LEFT JOIN.

## having
- WHERE escolhe linhas antes de agrupar.
- HAVING escolhe grupos depois da conta pronta.
- Se dá para filtrar no WHERE, filtre no WHERE: é mais rápido.
- Serve bem para caçar duplicados.

## rollup-e-cube
- ROLLUP dá os subtotais em escada até o total geral.
- CUBE dá os subtotais de todas as combinações.
- GROUPING SETS deixa você escolher quais quer.
- A função GROUPING diz se a linha é total ou se o valor era nulo.

## join
- JOIN junta linhas de duas tabelas que combinam.
- ON diz como combinam: em geral, chave estrangeira igual à primária.
- Quem não tem par fica de fora no INNER JOIN.
- Uma linha com três pares aparece três vezes.

## left-right-e-full-join
- LEFT mantém todos da esquerda, com ou sem par.
- Sem par, as colunas do outro lado vêm NULL.
- Para achar quem não tem par, filtre pelo NULL do outro lado.
- Condição sobre a direita vai no ON, senão o LEFT vira INNER.

## cross-join-e-self-join
- CROSS JOIN combina cada linha com todas as outras.
- As linhas se multiplicam: mil por mil dá um milhão.
- Self join é a tabela ligada a ela mesma, com dois apelidos.
- Serve para funcionário e chefe, ou para achar pares parecidos.

## join-com-varias-tabelas
- Cada JOIN acrescenta uma tabela ao que já foi montado.
- Juntar dois lados de muitos multiplica as linhas.
- Linhas multiplicadas dobram as somas, sem dar erro.
- A cura é somar cada lado antes e só depois juntar.

## like-e-curingas
- O sinal de porcentagem vale por qualquer quantidade de letras.
- O sublinhado vale por exatamente uma letra.
- No PostgreSQL, ILIKE ignora maiúsculas e minúsculas.
- Curinga no começo impede o uso do índice comum.

## regex-no-sql
- Regex descreve o formato de um texto, letra por letra.
- Colchetes dizem quais caracteres valem. Chaves dizem quantos.
- Circunflexo é o começo, e cifrão é o fim.
- Sem começo e fim, basta um pedaço combinar.

## regex-na-pratica-no-sql
- Limpar: regexp_replace troca o que combina por outra coisa.
- Extrair: regexp_substr devolve o pedaço que combina.
- Validar: um CHECK com regex barra o formato errado na entrada.
- Validar e-mail por regex é só um filtro: a prova é enviar a mensagem.

## subqueries
- Subquery é um SELECT dentro de outro, entre parênteses.
- Pode devolver um valor, uma lista ou uma tabela inteira.
- Com igual, ela só pode devolver uma linha. Com IN, várias.
- Quando fica comprida, vire-a em CTE.

## exists-e-subqueries-correlacionadas
- EXISTS responde sim ou não e para no primeiro que achar.
- Correlacionada é a subquery que usa a linha de fora.
- NOT EXISTS é o jeito seguro de dizer que não tem.
- NOT IN com NULL na lista não devolve nada.

## union-intersect-e-except
- UNION empilha dois resultados. JOIN põe lado a lado.
- UNION tira repetidos. UNION ALL mantém tudo e é mais rápido.
- INTERSECT fica com o que está nos dois.
- EXCEPT fica com o que está no primeiro e não no segundo.

## cte
- CTE é uma subquery com nome, escrita antes da consulta.
- Só existe durante aquela consulta.
- Uma CTE pode usar a anterior, como passos de receita.
- É para clareza: não a trate como cache nem como tabela.

## cte-recursiva
- Tem duas partes: o ponto de partida e o passo que se repete.
- O passo usa o resultado da rodada anterior.
- Para quando uma rodada não traz nada novo.
- Ponha uma trava contra ciclos, ou ela não termina.

## case-coalesce-e-nullif
- CASE devolve um valor conforme a condição.
- A primeira condição verdadeira vence, então a ordem importa.
- COALESCE devolve o primeiro valor que não é nulo.
- NULLIF evita divisão por zero.

## funcoes-de-texto-no-sql
- Juntar com barras duplas e um NULL no meio dá NULL.
- CONCAT e CONCAT_WS ignoram os NULL.
- TRIM tira espaços das pontas, a causa de muita busca que não acha.
- A contagem de letras começa no 1, não no 0.

## conversao-e-numeros
- CAST converte de um tipo para outro, ou dá erro se não der.
- ROUND arredonda, TRUNC corta, CEIL sobe e FLOOR desce.
- Em porcentagem, multiplique por 100.0 para não zerar.
- Arredonde só no fim da conta.

## funcoes-de-data-no-sql
- Data menos data dá dias. Data mais INTERVAL dá outra data.
- DATE_TRUNC corta para o começo do mês, da semana ou da hora.
- EXTRACT tira uma parte: ano, mês, dia da semana.
- Filtre por intervalo, sem aplicar função na coluna.

## window-functions
- GROUP BY espreme as linhas. A janela mantém todas.
- OVER diz para quais linhas a função deve olhar.
- PARTITION BY divide em grupos. ORDER BY dá a ordem dentro deles.
- Não dá para filtrar no WHERE: use uma CTE por fora.

## ranking-no-sql
- ROW_NUMBER numera sem repetir, mesmo com empate.
- RANK repete no empate e pula o próximo número.
- DENSE_RANK repete no empate e não pula.
- Para os primeiros de cada grupo, numere e filtre por fora.

## lag-lead-e-acumulados
- LAG espia a linha anterior, e LEAD, a seguinte.
- SUM com ORDER BY na janela vira soma acumulada.
- A moldura diz quantas linhas entram na conta.
- Escreva ROWS na moldura: o padrão junta os empates.

## indices
- Sem índice, o banco lê a tabela inteira para achar uma linha.
- Com índice, ele desce uma árvore em poucos passos.
- A chave primária e as colunas UNIQUE já nascem com um.
- Cada índice acelera a leitura e pesa um pouco em cada gravação.

## indice-composto
- O índice composto ordena pela primeira coluna e desempata pela segunda.
- Serve para quem filtra pela primeira, ou pelas duas.
- Quem filtra só pela segunda quase não aproveita.
- Regra prática: igualdade primeiro, intervalo ou ordem depois.

## quando-nao-criar-indice
- Tabela pequena não precisa: ler tudo já é rápido.
- Coluna com poucos valores ajuda pouco.
- Função na coluna e curinga no começo desligam o índice.
- Índice sem uso só custa: procure e apague.

## explain-no-sql
- EXPLAIN mostra o caminho escolhido, sem executar.
- EXPLAIN ANALYZE executa e mede o tempo de verdade.
- Seq Scan lê tudo. Index Scan vai direto.
- Compare as linhas previstas com as reais.

## views
- A view guarda a consulta, não os dados.
- Está sempre atualizada, porque roda de novo a cada uso.
- Serve para simplificar, padronizar uma regra e esconder colunas.
- Não deixa nada mais rápido por si só.

## views-materializadas
- Guarda o resultado pronto, como uma tabela.
- Ler é muito rápido, mas os dados são da última atualização.
- É você quem decide quando atualizar.
- Boa para relatório pesado que tolera minutos de atraso.

## transacoes
- A transação junta vários comandos em um pacote só.
- COMMIT confirma tudo. ROLLBACK desfaz tudo.
- Se a luz cair no meio, é como se nada tivesse começado.
- Faça transações curtas: elas seguram travas enquanto duram.

## acid
- Atomicidade: tudo ou nada.
- Consistência: as regras valem no começo e no fim.
- Isolamento: um não enxerga a bagunça do outro.
- Durabilidade: confirmou, está salvo, mesmo se faltar luz.

## isolamento-de-transacoes
- Cada nível escolhe entre ver tudo atualizado e ver tudo parado.
- READ COMMITTED é o padrão de muitos bancos e serve para quase tudo.
- REPEATABLE READ congela a foto do começo ao fim.
- SERIALIZABLE garante o mesmo efeito de rodar uma por vez.

## sql-injection
- O ataque acontece quando texto do usuário é colado dentro do comando.
- A defesa é uma só: parâmetros, sempre.
- Nome de coluna não aceita parâmetro: use uma lista fixa de permitidos.
- O usuário do banco deve ter o mínimo de poder, para limitar o estrago.

## grant-e-revoke
- GRANT dá um poder. REVOKE tira.
- Cada programa e pessoa recebe só o que precisa.
- Dê a permissão a um papel e ponha as pessoas nele.
- Ninguém trabalha no dia a dia como superusuário.

## auditoria-e-exclusao-logica
- Auditoria responde quem, quando, o quê e como era antes.
- Exclusão lógica marca a linha como apagada em vez de tirá-la.
- Quem usa exclusão lógica precisa filtrar em toda consulta.
- Dado pessoal pode ter de ser apagado de verdade, por lei.

## dados-sensiveis-no-banco
- O dado mais seguro é o que você não guardou.
- Senha vira hash lento, e ninguém consegue lê-la de volta.
- O que precisa ser lido depois é criptografado, com a chave fora do banco.
- Mascare na tela e no ambiente de testes.

## funcoes-no-banco
- A função recebe valores e devolve um resultado, dentro de uma consulta.
- Evita repetir a mesma fórmula em dez lugares.
- Pode devolver um valor ou uma tabela inteira.
- Função por linha em tabela grande pode ficar lenta.

## stored-procedures
- A procedure executa uma tarefa. A função calcula um valor.
- Chama-se com CALL, fora do SELECT.
- Pode confirmar aos poucos, com COMMIT dentro dela.
- Boa para tarefas em lote perto dos dados.

## triggers
- O gatilho roda sozinho em INSERT, UPDATE ou DELETE.
- BEFORE pode mudar a linha antes de gravar. AFTER reage depois.
- Bom para data de alteração e histórico.
- É invisível: quem lê o código do programa não o vê.

## logica-no-banco-ou-na-aplicacao
- Regra que protege o dado mora no banco.
- Regra que muda com o negócio mora no código.
- Conta sobre muitos dados se faz perto deles.
- O pior é ter a mesma regra nos dois lugares, diferente.

## paginacao-no-sql
- OFFSET é simples, mas lê e joga fora tudo o que pulou.
- Paginação por cursor continua de onde parou, sempre rápida.
- A ordem precisa terminar numa coluna que não repete.
- Contar o total de páginas pode custar mais do que a página.

## pivot-no-sql
- Pivot vira valores de uma coluna em várias colunas.
- FILTER ou CASE dentro da soma resolve em qualquer banco.
- As colunas do resultado precisam ser conhecidas antes.
- Se as colunas mudam sempre, gire na aplicação.

## sequencias-e-lacunas-no-sql
- Ilha é um trecho sem falhas. Lacuna é o buraco entre elas.
- Data menos a posição na fila dá o mesmo valor na mesma ilha.
- Agrupe por esse valor e cada grupo é uma sequência.
- Para listar o que falta, gere a lista completa e compare.

## json-no-sql
- Os bancos relacionais atuais guardam e consultam JSON.
- Bom para o que varia de linha para linha.
- O que você filtra e soma sempre merece coluna própria.
- Também dá para montar JSON a partir das tabelas.

## sql-que-escala
- Teste com um volume parecido com o real.
- Traga menos linhas, menos colunas e faça menos viagens.
- Meça antes de mexer, e mude uma coisa por vez.
- Uma consulta clara é mais fácil de acelerar do que uma esperta.

## cheat-sheet-de-funcoes-sql
- Texto, número, data, nulos, agregação, janela e JSON em tabelas.
- Os resultados foram tirados de um PostgreSQL 19.
- A última tabela mostra o nome em outros bancos.

## cheat-sheet-de-sql
- Consulta, gravação, estrutura, regras, transações e permissões.
- Os moldes prontos cobrem os pedidos mais comuns.
- A lista do fim é para reler antes de gravar em produção.

## livro-caixa-em-sql
- O projeto transfere, estorna, tira extrato, fecha o mês e aponta movimentos estranhos.
- Cinco perigos guiam o desenho: dinheiro inventado, pedido repetido, fila na mesma linha, soma sem fim e erro escondido.
- Tudo é SQL, quase todo no padrão que outros bancos de dados também entendem.
- Medimos com dois milhões de movimentos, e a prova final é uma conta que precisa dar zero.

## livro-caixa-em-sql-arquitetura
- As tabelas guardam fatos e as regras que nenhum programa pode quebrar.
- As views dão nomes do dia a dia aos dados, e os relatórios só falam com elas.
- As dependências andam num sentido só: o relatório conhece a tabela, e a tabela não conhece o relatório.
- As permissões transformam o combinado em regra: o caixa anota, e não apaga.

## livro-caixa-em-sql-partidas-dobradas
- Todo dinheiro que entra numa conta saiu de outra, inclusive o depósito.
- Uma linha com os dois lados torna impossível gravar só a metade.
- Dinheiro fica em centavos, com número inteiro.
- O saldo guardado na conta é uma cópia para consulta rápida, e o livro é a verdade.

## livro-caixa-em-sql-transferencias
- Olhar o saldo e depois gastar abre uma brecha, em que dois envios gastam o mesmo dinheiro.
- A conta é travada antes de ser olhada, e quem chega depois espera.
- Travar sempre do menor número para o maior evita que dois envios cruzados se prendam.
- Uma conta que recebe todas as tarifas vira fila, e dividi-la em dezesseis desfaz a fila.

## livro-caixa-em-sql-extrato
- A função de janela calcula o saldo de cada linha numa passada só.
- O fechamento guarda o saldo de cada conta no primeiro dia do mês.
- O extrato parte da última foto e soma só o que veio depois.
- O fechamento confere se o banco inteiro soma zero e se cancela sozinho se não somar.

## livro-caixa-em-sql-suspeitas
- Rajada é quando a quinta saída vem menos de dez minutos depois da primeira.
- Valor fora do costume se mede contra a própria pessoa, e não contra todo mundo.
- Picadinho são vários envios logo abaixo de um limite, para o mesmo destino.
- Suspeita não é culpa: a consulta aponta, e uma pessoa decide.

## livro-caixa-em-sql-desempenho
- O extrato caiu de segundos para cerca de 17 milésimos, em dois passos.
- Dividir a conta de tarifas fez cerca de seis vezes mais envios por segundo.
- A versão sem travas é tão rápida quanto a nossa, e deixa contas devendo.
- Fechar um mês de vinte mil contas leva menos de um segundo.

## livro-caixa-em-sql-testes-e-entrega
- Cada teste provoca um perigo e confere se o banco disse não pelo motivo certo.
- Cinquenta caixas transferem ao mesmo tempo, e a auditoria precisa dar zero.
- A maior parte do código é SQL padrão, e uma tabela mostra o que trocar em cada banco.
- A auditoria diária é o alarme mais valioso deste sistema.
