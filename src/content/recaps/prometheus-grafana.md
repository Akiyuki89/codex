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
