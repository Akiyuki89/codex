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
