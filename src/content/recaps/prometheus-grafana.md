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
