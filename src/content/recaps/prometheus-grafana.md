## o-que-e-observabilidade
- Observabilidade é responder perguntas sobre o sistema sem abrir nem parar o programa.
- O programa precisa contar o que faz. Quem não emite dados não pode ser observado.
- Métrica diz que algo está errado e onde. Log e trace ajudam a chegar ao porquê.
- Boa investigação vai afunilando: sistema, rota, pedido, etapa.

## monitoramento-e-observabilidade
- Monitoramento responde a perguntas que você escreveu antes.
- Observabilidade deixa fazer perguntas novas com dados que já existem.
- Um não substitui o outro: o monitoramento avisa, a observabilidade explica.
- “O servidor está no ar” não quer dizer “o cliente consegue comprar”.
- Rótulos nos dados, como rota e motivo, são o que permite perguntar depois.

## metricas-logs-e-traces
- Métrica é número somado ao longo do tempo. Barata, e boa para avisar.
- Log é o registro de um acontecimento. Rico em detalhe, e pesa mais.
- Trace é o caminho de um pedido, etapa por etapa, com o tempo de cada uma.
- O trace_id escrito no log liga os dois.
- Comece por métricas e logs, e some traces quando houver vários serviços.

## prometheus-e-grafana-quem-faz-o-que
- O Prometheus busca métricas, guarda e responde a consultas.
- O Grafana desenha. Ele lê os dados de onde estão e, em geral, não os guarda.
- Quem avisa é o Alertmanager, com base nas regras do Prometheus.
- Exporter é o tradutor para programas que não falam a língua do Prometheus.
- Dá para usar um sem o outro.

## sli-slo-e-sla-na-pratica
- SLI é a medida: eventos bons divididos por eventos válidos.
- SLO é a meta interna para essa medida, em um prazo.
- SLA é a promessa ao cliente, com consequência se falhar.
- O que falta para 100% é o orçamento de erro, e ele pode ser gasto.
- Cada nove a mais corta por dez o tempo de falha permitido.

## quatro-sinais-de-ouro
- Latência: quanto demora. Separe a das respostas boas e a das falhas.
- Tráfego: quanto movimento chega.
- Erros: que parte dá errado.
- Saturação: quão cheio está o recurso que acaba primeiro.
- Os três primeiros mostram o que o cliente sente. O quarto avisa antes.

## metodos-red-e-use
- RED vale para serviços: taxa, erros e duração.
- USE vale para recursos: utilização, saturação e erros.
- Serviço é o que recebe pedidos. Recurso é o que pode acabar.
- RED diz que o cliente sofre. USE diz qual peça está no limite.
- Fila é o melhor sinal de saturação.

## arquitetura-do-prometheus
- É um único programa, sem banco externo e sem instalação complicada.
- Descobre os alvos, busca, guarda, responde consultas e avalia regras.
- O dado recente fica na memória, com cópia de segurança no diário, o WAL.
- A cada duas horas, o que está na memória vira um bloco no disco.
- Um Prometheus não conversa com outro. Cada um é independente.

## modelo-pull
- Pull: o Prometheus visita cada alvo no intervalo combinado.
- O alvo só precisa mostrar uma página de texto em /metrics.
- Visita que falha vira up igual a 0. É assim que se descobre a queda.
- Cada coleta é uma foto. O que acontece entre duas fotos não aparece em um gauge.
- Tarefa curta demais para ser visitada usa o Pushgateway.

## counter
- Counter só sobe, ou volta a zero quando o programa reinicia.
- O valor em si não interessa. O que interessa é a velocidade com que ele cresce.
- rate dá a média por segundo. increase dá o total no período.
- Os dois percebem o reinício e corrigem a conta.
- O nome termina em _total.

## gauge
- Gauge sobe e desce. O valor de agora já diz algo.
- É uma foto: o pico entre duas coletas não aparece.
- Para o período, use avg_over_time, max_over_time e min_over_time.
- Não use rate em gauge. Para a variação, há delta e deriv.
- Guardar a hora do último sucesso, e não os minutos passados, é o gauge mais útil.

## histogram-e-summary
- O histograma conta quantas medidas ficaram abaixo de cada limite.
- Os baldes são acumulados: cada um inclui os menores.
- O percentil é uma estimativa. Limite perto do valor importante, estimativa boa.
- Histograma pode ser somado entre máquinas. Summary, não.
- Na dúvida entre os dois, use histograma.

## histogramas-nativos
- Os limites são calculados por uma regra. Você não escolhe nada.
- O histograma inteiro vira uma única série, em vez de uma por balde.
- Liga-se com scrape_native_histograms no arquivo de configuração.
- A consulta perde o _bucket e o le.
- Dá para converter os histogramas antigos sem mexer nos programas.

## labels-e-series-temporais
- Série temporal é uma lista de pares de hora e valor.
- Nome da métrica mais os rótulos identificam uma série.
- Mudou um valor de rótulo, nasceu outra série.
- instance e job são colocados pelo próprio Prometheus.
- Rótulo bom é o que você usaria para filtrar ou agrupar.

## cardinalidade-no-prometheus
- Cardinalidade é quantas séries existem.
- Os valores dos rótulos se multiplicam entre si, e não se somam.
- O que cresce com clientes, pedidos ou endereços nunca é rótulo.
- Em nosso teste, um rótulo de usuário levou a memória às alturas.
- sample_limit recusa a visita inteira quando um alvo exagera.

## formato-de-exposicao
- Uma linha por série: nome, rótulos entre chaves, valor.
- HELP explica, TYPE diz o tipo. As duas vêm antes dos valores.
- promtool check metrics lê o texto e aponta deslizes.
- Sem o cabeçalho Content-Type certo, o Prometheus 3 recusa a página.
- Qualquer programa que devolve texto pode ser monitorado.

## prometheus-com-docker-compose
- Um arquivo descreve a API e o Prometheus, e um comando liga os dois.
- Dentro do contêiner, localhost é o próprio contêiner. Use o nome do serviço.
- Sem volume, o histórico some quando o contêiner é recriado.
- Fixe a versão da imagem. Nunca use latest em servidor.
- Publique a porta só em 127.0.0.1.

## prometheus-no-linux-com-systemd
- São dois arquivos executáveis e um de configuração.
- Confira a soma SHA-256 antes de usar o que baixou.
- Crie um usuário próprio, sem senha e sem login.
- O systemd liga junto com a máquina e religa em caso de queda.
- Faça-o escutar só em 127.0.0.1.

## arquivo-prometheus-yml
- global define os padrões. scrape_configs diz quem visitar.
- rule_files aponta os arquivos de regras, e alerting diz para onde mandar os avisos.
- O recuo é feito com espaços. Tab é erro.
- promtool check config acha o erro sem ligar nada.
- Guarde o arquivo no Git, e as senhas fora dele.

## jobs-e-targets
- Job é o papel. Target é cada cópia que cumpre aquele papel.
- Vários alvos do mesmo programa ficam em um job só.
- 15 a 30 segundos servem para quase tudo.
- O tempo limite não pode passar do intervalo.
- Use a janela de consulta com ao menos quatro coletas dentro.

## service-discovery-no-prometheus
- Lista escrita à mão serve enquanto as máquinas são fixas.
- file_sd lê a lista de um arquivo e percebe mudanças sozinho.
- Há descobertas prontas para Docker, Kubernetes, DNS, Consul e nuvens.
- O que foi descoberto vem com rótulos que começam por __meta_.
- O alvo que some da lista deixa de ser visitado, e não vira alerta.

## relabeling
- relabel_configs age antes da visita e escolhe os alvos.
- metric_relabel_configs age depois da visita e escolhe as métricas.
- keep fica só com o que combina. drop joga fora o que combina.
- replace copia, corta e monta rótulos.
- A expressão precisa combinar com o texto inteiro, e não com um pedaço.

## retencao-no-prometheus
- O padrão é guardar 15 dias.
- Dá para limitar por tempo, por tamanho ou pelos dois. Vale o que chegar primeiro.
- Séries vezes amostras por dia vezes bytes: essa é a conta do disco.
- Os blocos velhos são apagados inteiros, e não valor por valor.
- Meses e anos de histórico pedem armazenamento externo.

## recarregar-o-prometheus
- Recarregar troca alvos e regras sem parar de coletar.
- Três jeitos: sinal HUP, pedido em /-/reload ou recarga automática.
- Arquivo com erro é recusado, e a configuração antiga continua valendo.
- Isso é perigoso em silêncio. Vigie prometheus_config_last_reload_successful.
- Opções da linha de comando só mudam com reinício.

## prometheus-operator-na-pratica
- O operator é um programa que escreve e recarrega a configuração por você.
- Prometheus, ServiceMonitor e PrometheusRule são objetos do Kubernetes.
- O ServiceMonitor aponta para um Service, pelos rótulos.
- Se o alvo não aparece, confira os rótulos e o nome da porta.
- O pacote kube-prometheus-stack instala tudo junto.

## o-que-e-um-exporter
- Exporter pergunta a um sistema e mostra as respostas em /metrics.
- Use para o que não é seu: banco, sistema operacional, equipamento.
- Se o código é seu, instrumente direto. Não precisa de tradutor.
- up igual a 1 diz que o exporter vive, e não o sistema por trás dele.
- Dê a ele um usuário que só lê.

## node-exporter
- Um programa só, um por máquina, na porta 9100.
- Uso de processador é 1 menos o tempo ocioso.
- Olhe MemAvailable, e não MemFree. O Linux usa a sobra como cache.
- Para o disco, a pergunta certa é quando enche, e não quanto tem.
- A pasta textfile mostra métricas dos seus scripts.

## cadvisor
- Node Exporter olha a máquina. cAdvisor olha cada contêiner.
- No Kubernetes, ele já vem dentro do kubelet.
- Memória: use working_set, que é o que conta para o limite.
- Processador no limite não derruba, freia. Chama-se throttling.
- Memória no limite derruba o contêiner na hora.

## kube-state-metrics
- cAdvisor mede consumo. kube-state-metrics conta a situação dos objetos.
- Compare o pedido com o entregue para achar réplica faltando.
- Reinício é contador. Use increase.
- Muitas métricas valem sempre 1, e a informação está nos rótulos.
- Um só por cluster basta.

## blackbox-exporter
- Ele testa por fora, sem saber nada do que há dentro.
- probe_success vale 1 quando o teste passou.
- O relabeling manda o endereço do site como parâmetro.
- Dá para avisar semanas antes de o certificado vencer.
- Teste a partir de outro lugar, e não da mesma máquina.

## exporters-de-postgresql-redis-e-nginx
- No PostgreSQL, crie um usuário com o papel pg_monitor, que só lê.
- Banco: conexões perto do limite, cache e bloqueios.
- Redis: memória, acertos e chaves expulsas.
- Nginx aberto só conta conexões e pedidos. Status e tempo vêm do log.
- Olhe pg_up, redis_up e nginx_up, além do up.

## instrumentar-api-em-nodejs
- A biblioteca oficial é a prom-client.
- Um middleware mede todas as rotas de uma vez.
- Use o modelo da rota, e não o endereço que chegou.
- collectDefaultMetrics traz memória, event loop e coleta de lixo.
- Some uma ou duas métricas de negócio.

## instrumentar-em-python-go-e-java
- As três bibliotecas têm Counter, Gauge e Histogram com a mesma ideia.
- Go já traz goroutines e coleta de lixo sem configuração.
- Em Java com Spring, use o Micrometer, que escreve no mesmo formato.
- Em Python com vários processos, é preciso o modo multiprocesso.
- O nome da métrica deve ser igual em todas as linguagens da casa.

## criar-um-exporter
- Procure um pronto antes de escrever o seu.
- Pergunte ao sistema na hora da visita, e não em um laço à parte.
- Se o sistema não responder, mostre up igual a 0 e nada mais.
- Nunca repita o último valor conhecido como se fosse atual.
- Ponha um tempo limite menor que o da visita.

## pushgateway
- Serve para tarefas curtas, que não ficam no ar para serem visitadas.
- Ela guarda o último valor até alguém apagar.
- Envie a hora do último sucesso, e alerte pela idade.
- Use honor_labels na coleta.
- Não use para driblar rede fechada nem para serviços que ficam no ar.

## nomes-de-metricas
- De quem é, o que mede e em que unidade, nessa ordem.
- Segundos e bytes, sempre. Quem converte é o painel.
- Contador termina em _total.
- Se somar todas as séries não faz sentido, falta separar em duas métricas.
- Trocar um nome publicado quebra painéis e alertas.

## vetor-instantaneo-e-de-intervalo
- Sem colchetes, você recebe o último valor de cada série.
- Com colchetes, recebe todos os valores guardados na janela.
- Funções como rate pedem a janela; gráficos e alertas pedem a foto.
- A foto aceita um valor de até 5 minutos atrás.
- Todo gráfico é uma sequência de fotos.

## filtrar-por-labels
- Igual, diferente, casa com, não casa com: são só quatro sinais.
- A expressão regular precisa casar com o valor inteiro.
- Vários filtros se somam, e todos precisam valer.
- Rótulo que não existe é tratado como vazio.
- Filtro errado não dá erro; devolve nada.

## rate-irate-e-increase
- rate dá a média por segundo na janela.
- increase dá quanto cresceu na janela inteira.
- irate usa só os dois últimos valores e treme muito.
- A janela deve caber quatro visitas, no mínimo.
- Reinício do servidor é descontado sozinho.

## agregacoes-em-promql
- Agregar é juntar várias séries em poucas.
- by diz o que fica; without diz o que sai.
- Para contador, primeiro rate, depois sum.
- A média esconde o servidor ruim; o máximo o mostra.
- count conta séries, e não acontecimentos.

## topk-e-quantile
- topk(3, …) fica com as três maiores séries.
- Com by, são as maiores de cada grupo.
- Em gráfico, a escolha é refeita a cada ponto.
- quantile compara séries entre si.
- histogram_quantile olha a distribuição dentro de um histograma.

## histogram-quantile
- A receita é histogram_quantile, sum by (le), rate.
- Sem o le no by, o resultado é vazio.
- O valor é uma estimativa dentro da faixa.
- Se o p95 encosta na última faixa, você está cego.
- Para um limite que interessa, conte quantos ficaram abaixo dele.

## operacoes-entre-metricas
- Duas séries formam par quando têm os mesmos rótulos.
- Quem não acha par some, sem aviso.
- on escolhe os rótulos do par; ignoring descarta alguns.
- group_left permite muitos de um lado e um do outro.
- Comparação filtra; com bool, devolve 0 ou 1.

## offset-em-promql
- offset 1w olha o mesmo instante, uma semana antes.
- Ele vai colado no seletor, depois da janela.
- Dividir hoje pela semana passada mostra o que é incomum.
- Compare com o mesmo dia da semana, e não com ontem.
- Só funciona se os dados antigos ainda estiverem guardados.

## predict-linear
- Ela traça uma reta pelos valores da janela e a estica.
- O segundo número é quantos segundos à frente.
- Valor previsto abaixo de zero quer dizer que enche antes.
- Serve para gauges que andam em linha reta.
- Combine com um limite para não alertar à toa.

## subqueries-em-promql
- Uma subquery refaz uma consulta várias vezes no passado.
- A forma é [período:passo], colada depois da expressão.
- Serve para max_over_time e avg_over_time de um rate.
- O custo é o número de repetições.
- Usada sempre? Vire recording rule.

## recording-rules
- Uma recording rule roda uma consulta e guarda o resultado como métrica.
- O nome segue nível:métrica:operação.
- As regras de um grupo rodam em ordem.
- Grave somas de taxas; não grave percentis para somar depois.
- O histórico começa quando a regra é criada.

## erros-comuns-em-promql
- Consulta errada quase nunca dá mensagem de erro.
- Vazio não é zero, e alerta sobre vazio não dispara.
- Rode de dentro para fora, uma camada por vez.
- As horas do PromQL estão em UTC.
- Média de porcentagens não é porcentagem.

## escrever-regra-de-alerta
- Um alerta é uma consulta com um limite.
- Se a consulta devolve linhas, cada linha é um alerta.
- Ele passa por inativo, pendente e disparado.
- O Prometheus decide; quem envia é o Alertmanager.
- Confira o arquivo com promtool antes de recarregar.

## for-labels-e-annotations
- for evita avisar por um soluço.
- keep_firing_for evita o abre e fecha.
- labels identificam e encaminham; annotations explicam.
- Nunca ponha o valor em um label.
- Um bom texto diz o que houve, quanto e o que fazer.

## instalar-o-alertmanager
- O Prometheus descobre; o Alertmanager avisa.
- Ele é um programa separado, na porta 9093.
- O arquivo tem uma rota e pelo menos um destino.
- Mande um alerta de teste antes de confiar.
- Vários Prometheus podem usar o mesmo Alertmanager.

## rotas-e-receivers
- A rota de cima é o destino de quem não casou com nada.
- As de baixo são testadas em ordem, e a primeira que casa vence.
- continue: true faz testar as próximas também.
- Uma rota herda o que não redefine.
- Teste com amtool config routes test.

## agrupar-silenciar-e-inibir
- Agrupar junta alertas parecidos em uma mensagem.
- group_wait espera a primeira; group_interval, as novidades; repeat_interval, a repetição.
- Silenciar é calar de propósito, por um tempo.
- Inibir cala um alerta quando outro mais grave explica.
- Todo silêncio precisa de prazo e motivo.

## alertas-no-slack-email-e-pagerduty
- Telefone para o que não pode esperar; chat para o resto.
- E-mail serve para resumo, e não para urgência.
- A mensagem padrão é ruim; escreva um modelo.
- A senha fica em arquivo separado, fora do Git.
- send_resolved avisa quando acabou.

## alertar-pelo-sintoma
- Sintoma é o que o cliente sente.
- Causa é o que você descobre depois, no painel.
- Poucos alertas de sintoma cobrem muitas causas.
- A exceção é o que vai virar sintoma com hora marcada.
- Se não há o que fazer agora, não é alerta.

## alertas-por-error-budget
- O orçamento é quanto se pode falhar no mês sem quebrar a promessa.
- Burn rate é a velocidade com que ele está sendo gasto.
- Burn rate 1 gasta tudo exatamente no fim do período.
- Rápido acorda gente; lento abre uma tarefa.
- Duas janelas juntas evitam alerta atrasado e alerta que não apaga.

## testar-alertas-com-promtool
- promtool test rules roda regras contra dados inventados.
- Você escreve as séries e o que espera em cada minuto.
- Teste também o caso em que não deve disparar.
- Uma hora de dados é testada em milésimos de segundo.
- Coloque no CI, junto do check rules.

## fadiga-de-alertas
- Alerta ignorado é pior do que alerta inexistente.
- Meça quantos tocam e quantos levaram a uma ação.
- Teste o limite contra o passado antes de ligar.
- Apagar regra é trabalho útil.
- Uma meta comum é no máximo dois chamados por plantão.

## o-que-e-o-grafana
- O Grafana desenha; quem guarda os dados é outro.
- Ele conversa com dezenas de fontes ao mesmo tempo.
- Um dashboard é uma página; um painel é cada quadro dela.
- A versão OSS é gratuita e completa para aprender.
- Se o Grafana cair, nenhum dado se perde.

## instalar-o-grafana
- A porta é a 3000, e a primeira entrada é admin com senha admin.
- Troque a senha antes de qualquer outra coisa.
- O volume em /var/lib/grafana guarda tudo que você criar.
- Toda configuração pode ser uma variável que começa com GF_.
- Não deixe a porta aberta para a internet.

## interface-do-grafana
- O menu da esquerda leva a tudo.
- O relógio no alto muda o período da página inteira.
- Ctrl+K busca qualquer coisa pelo nome.
- Arrastar o mouse em um gráfico dá zoom no tempo.
- O idioma e o fuso ficam nas suas preferências.

## prometheus-como-data-source
- A fonte se cadastra em Connections, no menu.
- O endereço é visto pelo servidor do Grafana, e não pelo seu navegador.
- No Docker, use o nome do serviço, como http://prometheus:9090.
- Informe o intervalo de coleta do Prometheus.
- Save & test diz na hora se funcionou.

## primeiro-dashboard-no-grafana
- Comece pela pergunta, e não pelo gráfico.
- Três painéis bastam: movimento, erros e demora.
- Escreva a unidade em todos eles.
- Use $__rate_interval no lugar de um tempo fixo.
- Salve com um nome que diga de quem é e do que trata.

## importar-dashboards
- O site grafana.com/dashboards tem milhares deles.
- Basta o número da página para importar.
- No data costuma ser nome de rótulo diferente.
- Leia as consultas antes de adotar.
- Use como ponto de partida, e não como resposta final.

## pastas-times-e-permissoes-no-grafana
- São três papéis: Viewer, Editor e Admin.
- A permissão fica na pasta e vale para tudo dentro dela.
- Dê acesso a times, e não a pessoas.
- Todo mundo entra como Viewer.
- Permissão de ver a fonte é diferente de permissão de ver a página.

## explore-no-grafana
- Dashboard é para acompanhar; Explore é para descobrir.
- Mude a consulta à vontade: nada fica salvo.
- Quebre por um rótulo de cada vez até achar o culpado.
- Split mostra duas consultas lado a lado, no mesmo horário.
- O endereço da página guarda a investigação inteira.

## series-temporais-no-grafana
- Linha mostra como algo mudou ao longo do tempo.
- Taxas, quantidades e porcentagens começam em zero.
- Empilhe só o que faz sentido somar.
- Buraco na linha é informação; não o esconda.
- Mais de oito linhas viram espaguete.

## stat-e-gauge
- Stat mostra um número; Gauge mostra o quanto falta para o limite.
- Calculation decide qual número: o último, o maior, a média.
- Gauge sem mínimo e máximo não quer dizer nada.
- O risquinho de fundo do Stat mostra a tendência.
- Cor só quando ela significa alguma coisa.

## tabelas-no-grafana
- Tabela serve para comparar várias medidas de várias coisas.
- Use Format Table e Type Instant na consulta.
- Esconda as colunas que ninguém lê.
- Override muda a unidade de uma coluna só.
- Uma barra na célula vale mais do que o número sozinho.

## heatmap-no-grafana
- Cada coluna é um momento; cada linha, uma faixa de tempo.
- Quanto mais viva a cor, mais pedidos caíram ali.
- Na consulta, Format precisa ser Heatmap.
- Dois grupos separados aparecem como duas faixas.
- Ele é bom para investigar, e ruim para a primeira tela.

## barras-e-histograma-no-grafana
- Bar gauge compara valores de agora na mesma escala.
- Bar chart compara categorias, com uma ou mais barras em cada.
- Histogram mostra quantas vezes cada valor apareceu.
- Barras sempre começam em zero.
- Pizza, só na cozinha: barras são mais fáceis de comparar.

## unidades-limites-e-cores
- A unidade fica em Standard options, no campo Unit.
- Percent (0.0-1.0) e Percent (0-100) são diferentes.
- Threshold é o ponto em que a cor muda.
- Vermelho quer dizer aja; não use para enfeitar.
- Nunca dependa só da cor.

## legendas-no-grafana
- O campo Legend da consulta define o nome de cada série.
- Chaves duplas buscam um rótulo, como {{instance}}.
- A legenda pode ser uma tabela com máximo e último valor.
- Se há uma série só, esconda a legenda.
- Nome igual para a mesma coisa em todos os quadros.

## transformacoes-no-grafana
- Transformação muda os dados depois que chegam, antes do desenho.
- As mais usadas são juntar, organizar e calcular.
- Elas rodam em ordem, de cima para baixo.
- O trabalho é feito no navegador, e não no Prometheus.
- Se dá para fazer em PromQL, faça em PromQL.

## escolher-o-grafico-certo
- Primeiro a pergunta, depois o desenho.
- Quando? Linha. Quanto agora? Número. Qual é o maior? Barras.
- Valores exatos de várias coisas? Tabela.
- Como se distribui? Mapa de calor ou histograma.
- Ligado ou desligado ao longo do tempo? State timeline.

## organizar-um-dashboard
- Uma página responde a uma pergunta.
- O mais importante fica no alto, à esquerda.
- Do geral para o detalhe, de cima para baixo.
- O detalhe fica em linhas fechadas ou em abas.
- O que ninguém olhou em três meses sai.

## variaveis-em-dashboards
- Variável é uma lacuna que a pessoa preenche no alto da página.
- label_values busca as opções no Prometheus.
- Com várias escolhas, a consulta usa =~ no lugar de =.
- A escolha vai no endereço, então o link já vem filtrado.
- $__rate_interval é uma variável que vem pronta.

## paineis-e-linhas-repetidos
- Repetir é criar uma cópia do painel para cada valor da variável.
- A opção fica em Repeat options, no editor do painel.
- Edita-se só o original; as cópias acompanham.
- Uma linha repetida leva todos os quadros de dentro dela.
- Fixe o mínimo e o máximo, ou as cópias enganam.

## anotacoes-no-grafana
- Anotação marca no gráfico o momento de um evento.
- A esteira de entrega pode criar uma a cada deploy.
- Uma consulta também gera anotações, como em reinícios.
- As marcas aparecem em todos os gráficos de tempo da página.
- Anote mudanças, e não tudo que acontece.

## links-entre-dashboards
- Dashboard link fica no alto; panel link, no quadro; data link, no ponto.
- O data link sabe em que série você clicou.
- Leve sempre o período junto.
- A variável de destino vai no endereço, com var- na frente.
- Um link para o runbook vale mais do que dez quadros.

## alertas-do-grafana
- O Grafana avalia a consulta e avisa, sem precisar do Alertmanager.
- Serve para qualquer fonte, não só o Prometheus.
- Uma regra tem consulta, condição, espera e destino.
- Resposta vazia é o estado No Data, e ele também avisa.
- Escolha um dos dois sistemas e fique nele.

## provisionamento-do-grafana
- Provisionar é configurar por arquivos lidos ao iniciar.
- Há uma pasta para cada coisa: fontes, dashboards, alertas e plugins.
- O dashboard em arquivo não pode ser salvo pela tela.
- Mudou o arquivo, a página muda em segundos.
- Um YAML errado impede o Grafana de subir.

## dashboards-como-codigo-no-grafana
- Um dashboard é um JSON, e um programa pode escrevê-lo.
- Funções evitam repetir unidade, limites e cores.
- O SDK oficial atende Go, TypeScript, Python, Java e PHP.
- Dá para testar: nenhum painel sem título ou sem unidade.
- Git Sync liga uma pasta do Grafana a um repositório.

## grafana-com-terraform
- O provider grafana fala com a API do Grafana.
- Serve também para o Grafana Cloud, onde não há arquivos.
- plan mostra o que mudaria; apply muda.
- Mexeu pela tela, o próximo plan acusa.
- O token fica em variável de ambiente, nunca no arquivo.

## plugins-do-grafana
- Há três tipos: fontes de dados, painéis e aplicativos.
- Todo plugin roda com acesso ao seu Grafana.
- A assinatura diz quem fez e que ninguém alterou.
- No Docker, declare os plugins em vez de instalar à mão.
- Fixe a versão, ou o próximo início traz outra.

## paineis-de-biblioteca-no-grafana
- Painel de biblioteca é um quadro guardado uma vez e usado em várias páginas.
- Mudou nele, mudou em todas.
- Antes de salvar, o Grafana mostra quem será afetado.
- Unlink transforma em cópia independente.
- As variáveis precisam existir em cada página que o usa.

## grafana-loki
- Loki guarda logs e os encontra por labels, como o Prometheus.
- Ele não indexa o texto, só os labels.
- Um coletor, como o Alloy, envia as linhas.
- Poucos labels, com poucos valores.
- Id de cliente ou de pedido fica dentro da linha.

## logql
- A consulta começa pelos labels, entre chaves.
- |= procura um texto; != exclui.
- | json abre a linha, e cada campo vira filtro.
- count_over_time e rate transformam linhas em números.
- Filtre o texto antes de abrir o JSON.

## grafana-tempo
- Trace é a história de um pedido; span é cada etapa.
- O Tempo guarda traces enviados por OpenTelemetry.
- A barra mais comprida mostra onde o tempo foi.
- TraceQL procura por demora, erro ou atributo.
- Em volume alto, guarde todos os erros e uma parte do resto.

## grafana-alloy
- Alloy é o coletor que fica perto do programa e envia tudo.
- A configuração são componentes ligados uns aos outros.
- A página na porta 12345 mostra o caminho desenhado.
- Substitui o Promtail e o Grafana Agent, que acabaram.
- Tire campos e linhas inúteis antes de enviar.

## opentelemetry-com-prometheus
- OpenTelemetry mede; o Prometheus guarda e consulta.
- O Prometheus 3 recebe OTLP direto, com uma opção ao iniciar.
- Os nomes mudam: pontos viram _ e a unidade entra no fim.
- service.name vira o label job.
- Já usa a biblioteca do Prometheus? Não precisa trocar.

## exemplars
- Exemplar é um exemplo real anexado a uma métrica.
- Ele costuma guardar o número de um trace.
- O programa grava, o Prometheus guarda e o Grafana mostra.
- No Prometheus é preciso ligar exemplar-storage.
- O formato precisa ser OpenMetrics.

## grafana-com-postgresql-e-cloudwatch
- O Grafana lê bancos SQL e nuvens, sem copiar os dados.
- Crie um usuário que só lê, e só o necessário.
- $__timeFilter aplica o período escolhido na tela.
- Consulta pesada em produção derruba a loja.
- No CloudWatch, cada consulta custa dinheiro.

## observar-o-front-end-com-faro
- Faro roda no navegador e conta o que o cliente viveu.
- Captura erros de JavaScript, lentidão e eventos seus.
- Os dados passam pelo Alloy e vão ao Loki e ao Tempo.
- O receptor fica aberto na internet, então ponha limites.
- Não envie nome, e-mail nem o que foi digitado.

## kubernetes-de-ponta-a-ponta
- São quatro camadas: aplicação, pod, nó e cluster.
- kube-state-metrics conta o que o Kubernetes queria e o que tem.
- Comece pelo cliente: ele está sendo afetado?
- Os logs do pod que morreu precisam estar fora dele.
- Use os mesmos labels em métricas e logs.

## grafana-cloud
- É o mesmo conjunto, operado pela Grafana Labs.
- Você envia os dados; não mantém servidores.
- A conta vem de séries ativas e de gigabytes.
- O plano grátis basta para estudar e para projetos pequenos.
- Meça as suas séries antes de decidir.

## nomear-metricas-sem-dor
- Um nome ruim fica caro no dia em que alguém o usa.
- Nome diz o que e em que unidade; label diz qual deles.
- O mesmo conceito com o mesmo label em todos os serviços.
- promtool check metrics revisa sozinho.
- Para renomear, publique os dois nomes por um tempo.

## evitar-cardinalidade-alta
- Cada combinação de labels é uma série que ocupa memória.
- Pergunte quantos valores o label pode ter em um ano.
- Troque o valor livre por uma lista fechada.
- sample_limit corta o alvo que passou do combinado.
- Um alerta avisa quando as séries crescem de repente.

## dashboards-demais
- Página demais é o mesmo que página nenhuma.
- Cada dashboard precisa de um dono e de uma pergunta.
- Três níveis bastam: visão geral, serviço e detalhe.
- Um script acha os que consultam métricas que não existem.
- Arquive primeiro; apague meses depois.

## alertas-que-ninguem-le
- Alerta sem ação ensina a ignorar todos.
- Para cada um, pergunte o que a pessoa vai fazer.
- Rode a regra no passado antes de ligá-la.
- Conte por mês quantas vezes cada um tocou.
- Apagar alerta é trabalho, e dos bons.

## padronizar-entre-times
- Padrão bom cabe em uma página.
- O ganho é um dashboard e um alerta que servem para todos.
- Entregue uma biblioteca pronta, e não um documento.
- Um teste na esteira confere o contrato.
- Exceção é permitida, com motivo escrito.

## documentar-com-runbooks
- Runbook é a página que diz o que fazer quando um alerta toca.
- Escreva para quem nunca viu o sistema, às 3h da manhã.
- Primeiro o impacto, depois como parar o sangramento.
- O link vai dentro do alerta, em runbook_url.
- Quem atende corrige a página no dia seguinte.

## percentis-sem-engano
- A média mistura todos e não descreve ninguém.
- p95 é o tempo que 95 de cada 100 não ultrapassam.
- Separe por rota antes de calcular qualquer coisa.
- Nunca tire a média de percentis.
- Com poucos pedidos, o p99 é só um cliente.

## metricas-de-negocio
- Métrica de negócio conta o que a empresa faz, não o que o servidor gasta.
- Ela pega problemas que nenhuma métrica técnica vê.
- Compare com a mesma hora da semana passada.
- Prometheus é para acompanhar; o fechamento vem do banco.
- Quatro ou cinco bastam.

## target-fora-do-ar
- up igual a 0 quer dizer: não consegui coletar.
- O programa pode estar ótimo e o caminho, quebrado.
- A coluna Error, em Status e Target health, diz o motivo.
- Teste de dentro da máquina do Prometheus, e não da sua.
- Alvo que sumiu da lista não gera up igual a 0.

## metricas-que-somem
- Vazio quer dizer não sei; zero quer dizer nenhum.
- Quando o alvo cai, as séries dele somem na hora.
- Uma série só nasce quando o label é usado pela primeira vez.
- rate precisa de pelo menos duas amostras na janela.
- Compare a consulta em pedaços, de dentro para fora.

## consultas-lentas-no-prometheus
- O custo é o número de amostras lidas, não o tamanho do texto.
- stats=all mostra quantas foram.
- Filtre cedo e olhe períodos menores.
- Recording rule troca milhares de amostras por uma linha pronta.
- O log de consultas aponta a culpada.

## series-mais-pesadas
- Comece pela página TSDB status, no menu Status.
- Depois pergunte qual label multiplica a métrica.
- count by __name__ separa por métrica; by job, por origem.
- Séries que nascem e morrem o dia todo pesam mais do que parecem.
- Antes de descartar, veja se alguém consulta.

## memoria-do-prometheus
- A memória depende das séries ativas, e pouco da retenção.
- Conte alguns kilobytes por série, e deixe folga.
- As duas últimas horas ficam na memória.
- Consultas grandes causam picos em cima disso.
- Reiniciar não cura; ele relê tudo ao voltar.

## observar-o-prometheus
- O silêncio dos alertas pode ser um defeito do sistema de alertas.
- O Prometheus publica métricas sobre ele mesmo.
- Um alerta que toca sempre prova que o caminho funciona.
- Alguém de fora precisa notar quando ele para.
- Regra que falha não grita: conta em uma métrica.

## relogio-e-atraso-no-prometheus
- Na coleta comum, vale o relógio do Prometheus.
- O relógio do alvo importa quando ele manda a hora junto.
- Amostra muito velha ou do futuro é recusada.
- node_time_seconds mostra a diferença de cada máquina.
- O último ponto do gráfico quase sempre está incompleto.

## investigar-um-incidente
- Primeiro devolva o serviço, depois procure a causa.
- Pergunte quem, desde quando, onde e o que mudou.
- Compare o doente com o saudável ao lado.
- Cada consulta deve descartar metade das hipóteses.
- Anote hora e resultado enquanto investiga.

## post-mortem-sem-culpados
- Post-mortem é um texto para aprender, e não para punir.
- Descreva o que a pessoa sabia na hora em que decidiu.
- O impacto vai em números de cliente.
- Poucas ações, cada uma com dono e prazo.
- Escreva em até cinco dias, enquanto se lembra.

## tls-e-autenticacao-no-prometheus
- Por padrão, não há senha nem criptografia.
- O arquivo web-config.yml liga as duas coisas.
- A senha é guardada como hash, nunca em texto.
- Quem coleta e quem consulta precisa receber a senha também.
- A rede fechada continua sendo a primeira proteção.

## nao-expor-o-metrics-na-internet
- A página de métricas conta muito sobre o sistema.
- O lugar mais limpo para ela é uma porta só interna.
- Se ela divide a porta com a API, bloqueie no proxy.
- Responder 404 diz menos do que 403.
- Teste de fora, e deixe o teste rodando.

## segredos-nos-data-sources
- Senhas vão em secureJsonData, nunca em jsonData.
- A API nunca devolve o valor de um segredo salvo.
- No disco ele fica cifrado com a secret_key.
- A secret_key de fábrica é pública; troque antes de usar.
- Usuário só de leitura limita o dano de qualquer descuido.

## dados-pessoais-em-metricas-e-logs
- E-mail, CPF, telefone e IP são dados pessoais.
- Em label de métrica, nunca.
- Em log, só o necessário, de preferência um número interno.
- O melhor lugar para tirar é no programa; o coletor é a rede de segurança.
- Prazo curto de guarda é proteção também.

## login-unico-no-grafana
- Login único usa a conta que a pessoa já tem.
- Quem sai da empresa perde o acesso em um lugar só.
- OAuth e LDAP são gratuitos; SAML é da edição paga.
- O papel pode vir do grupo da pessoa.
- Guarde uma conta de emergência fora do login único.

## papeis-no-grafana
- Viewer lê, Editor muda painéis, Admin cuida da casa.
- Dê permissão a times e pastas, não a pessoas e painéis.
- Quase todo mundo deveria ser Viewer.
- Esconder o painel não esconde o dado da fonte.
- Permissão por data source é da edição paga.

## contas-de-servico-no-grafana
- Conta de serviço é a identidade de um programa.
- Uma por uso, com o menor papel que resolve.
- O token aparece uma vez só, na criação.
- Dê prazo; um token eterno é uma porta esquecida.
- Vazou? Apague o token primeiro e investigue depois.

## auditoria-no-grafana
- Cada salvamento de dashboard vira uma versão com autor.
- Dá para comparar e voltar para uma versão antiga.
- O log do servidor mostra pedidos e logins recusados.
- Mande esse log para fora da máquina.
- O registro completo de auditoria é da edição paga.

## dimensionar-o-prometheus
- Séries, intervalo e retenção definem quase tudo.
- O disco segue as amostras; a memória segue as séries.
- Conte de um a dois bytes por amostra.
- Um servidor comum aguenta milhões de séries.
- Escale primeiro para cima, depois para os lados.

## alta-disponibilidade-do-prometheus
- Rode dois Prometheus iguais, coletando os mesmos alvos.
- Eles não se conhecem nem trocam dados.
- O Alertmanager junta os avisos repetidos.
- Tire o label de réplica antes de enviar o alerta.
- Os dados do tempo parado não voltam sozinhos.

## federacao-no-prometheus
- O endereço /federate entrega o último valor das séries.
- O servidor de cima coleta só os totais.
- Escolha as séries com match, de preferência recording rules.
- honor_labels preserva os labels de origem.
- Para levar tudo, use remote write ou Thanos.

## remote-write
- O Prometheus envia o que coleta, quase na hora.
- O diário em disco segura os dados se o destino cair.
- Ele aguenta cerca de duas horas de queda.
- Escolha o que enviar com write_relabel_configs.
- Vigie a fila e as amostras recusadas.

## thanos
- O Thanos não substitui o Prometheus, fica em volta dele.
- O sidecar mora ao lado de cada um e envia os blocos.
- O Query recebe a pergunta e consulta todos.
- Réplicas viram uma linha só na resposta.
- O histórico fica em armazenamento de objetos.

## grafana-mimir
- O Mimir recebe por remote write e guarda em objetos.
- Cada inquilino só vê os próprios dados.
- Começa em um processo e se divide depois.
- Traz limites por inquilino contra explosões.
- Compensa em escala grande ou com muitos times.

## victoriametrics
- É um banco de métricas em um único programa.
- Aceita remote write e também coleta sozinho.
- Responde PromQL, com algumas contas diferentes.
- Costuma gastar menos memória e disco.
- Compare com os seus dados antes de mudar.

## metricas-de-longo-prazo-no-s3
- O S3 guarda arquivos a poucos centavos por gigabyte.
- O Prometheus não escreve nele sozinho.
- Dados antigos podem ser resumidos sem perder a história.
- O resumo deixa a consulta longa rápida, e não o disco menor.
- Quem apaga é o compactador, e não uma regra do balde.

## grafana-em-alta-disponibilidade
- O Grafana guarda tudo em um banco próprio.
- De fábrica é SQLite, um arquivo que não se divide.
- Com PostgreSQL ou MySQL, várias cópias trabalham juntas.
- Todas precisam da mesma secret_key.
- Os alertas pedem uma configuração a mais.

## backup-de-dashboards
- Backup é o que você já restaurou uma vez.
- A API entrega cada dashboard em JSON.
- Copie também pastas, alertas e contatos.
- Senhas não saem na exportação; guarde-as no cofre.
- Se tudo nasce do Git, o Git já é o backup.

## observabilidade-completa-de-uma-api
- Uma pasta no Git descreve o observatório inteiro.
- Cada peça tem um arquivo de configuração curto.
- Dois alertas de sintoma valem mais do que vinte de causa.
- O projeto termina quando uma falha provocada avisa.
- Comece pequeno; as outras peças entram depois.

## cheat-sheet-de-promql
- Contador sempre passa por rate ou increase.
- Primeiro rate, depois sum.
- Em histogramas, mantenha o le ao somar.
- A janela deve ter ao menos quatro coletas.
- Vazio não é zero.

## metricas-do-prometheus
- São números com nome e rótulos, que o Prometheus busca na aplicação, em geral em `/metrics`.
- Cada combinação de rótulos é uma série. Nunca use o id do usuário como rótulo.
- Não guarda casos individuais. Para isso, há logs e traces.

## promql
- Filtra, calcula taxas e agrupa as séries.
- Primeiro `rate`, depois `sum`. Na ordem inversa, um reinício estraga a conta.
- A janela precisa de ao menos duas coletas. Quatro vezes o intervalo dá folga.

## alertas-no-prometheus
- A regra é uma consulta com um tempo mínimo. O Alertmanager agrupa e envia.
- Alerte pelo sintoma que o usuário sente, e não pela causa provável.
- Remova o alerta que não leva a uma ação, e monitore o Prometheus de fora.

## paineis-no-grafana
- Reúnem consultas em gráficos, e variáveis reaproveitam a mesma tela.
- Mostre percentis: a média esconde os casos lentos.
- Painel não substitui alerta, porque depende de alguém olhando.

## plantao-com-prometheus
- O projeto vigia um serviço de recarga de bilhetes e decide o que merece acordar alguém.
- Quatro perigos guiam o desenho: alarme falso, falha lenta que ninguém vê, ligação sem pista e métrica que explode.
- Regras, painel e rotas de aviso são arquivos, testados antes de ir ao ar.
- Numa semana simulada, o alerta comum tocou 52 vezes, e o deste projeto, 3, uma para cada incidente real.

## plantao-com-prometheus-arquitetura
- O serviço só conta o que aconteceu, e não decide o que é grave.
- A regra de negócio fala com um medidor, e não com o Prometheus.
- Os motivos possíveis são uma lista fechada, e por isso as séries são contadas.
- Todo contador nasce em zero, para que o primeiro erro apareça.

## plantao-com-prometheus-promessa
- Prometer 99,9% é admitir 43 minutos de falha total em trinta dias.
- O orçamento de erro transforma a discussão sobre qualidade em um número que se gasta.
- Cada conta é gravada pronta em cinco janelas de tempo, de cinco minutos a três dias.
- A soma vem antes da divisão, para um servidor vazio não pesar como um cheio.

## plantao-com-prometheus-alertas
- O alerta mede o ritmo do gasto, e não o tamanho do erro num instante.
- A janela longa prova que é sério, e a curta prova que ainda está acontecendo.
- O aviso leva o motivo principal, o movimento, o painel e o roteiro.
- Falha lenta vira tarefa para a manhã, e não ligação de madrugada.

## plantao-com-prometheus-painel
- Cada gráfico responde a uma pergunta, escrita nele.
- A primeira linha diz se está tudo bem, a segunda diz desde quando, e a terceira, por quê.
- O painel nasce de um arquivo, e ninguém o edita pela tela.
- Um teste pergunta ao Prometheus se cada gráfico tem dados.

## plantao-com-prometheus-desempenho
- Cinco alertas viveram a mesma semana, com três incidentes e 24 solavancos.
- O alerta comum tocou 52 vezes, e o do projeto, 3.
- Esperar dez minutos com `for` calou os solavancos e também uma falha de doze horas.
- Um rótulo com o número do cartão levou a memória de 102 MB para 1,3 GB.

## plantao-com-prometheus-testes-e-entrega
- O promtool avança três dias de dados inventados em um instante.
- Há teste para o que deve tocar e para o que deve ficar quieto.
- O ensaio completo quebra o serviço e espera a ligação chegar.
- Todo alerta tem dono, roteiro e uma data para ser revisto.
