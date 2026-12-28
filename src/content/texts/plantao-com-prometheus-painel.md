> [!definicao]
>
> Um **painel como código** é escrito por um programa e guardado no Git, junto do serviço. Se o Grafana sumir, outro sobe com o mesmo painel. Se alguém mudar um gráfico, a mudança tem autor e motivo.

> [!analogia] O painel do carro
>
> Velocidade, combustível e temperatura à frente, em letras grandes. As outras oitenta medidas existem, e o **mecânico** as lê com outro aparelho. Um carro que mostrasse as oitenta no volante bateria no primeiro cruzamento.

```animacao
painel-do-carro-prometheus
```

## Três linhas, três perguntas

| Linha | Pergunta | Gráficos |
| --- | --- | --- |
| 1 | Está tudo bem? | Orçamento do mês, falhas agora, movimento |
| 2 | Desde quando? | Proporção de falhas e tempo de resposta |
| 3 | Por quê? | Motivos das falhas |

Quem abre o painel às três da manhã lê de cima para baixo e pode parar na primeira linha que responder.

## O gerador

O JSON do Grafana é longo e repetitivo. Um programa curto o escreve:

```js grafana/gerar.mjs
// node grafana/gerar.mjs   Escreve o painel. Quem quiser mudar um gráfico muda aqui, e não na tela.
import { writeFileSync } from 'node:fs'

const fonte = { type: 'prometheus', uid: 'prometheus' }
const alvo = (expr, legendFormat = '') => ({ datasource: fonte, expr, legendFormat })
let proximo = 1

const painel = (tipo, titulo, pergunta, [x, y, w, h], alvos, unidade, extra = {}) => ({
  id: proximo++, type: tipo, title: titulo, description: pergunta, datasource: fonte,
  gridPos: { x, y, w, h },
  targets: alvos.map((a, i) => ({ ...a, refId: String.fromCharCode(65 + i) })),
  fieldConfig: { defaults: { unit: unidade, ...extra.campo }, overrides: [] },
  options: extra.opcoes ?? {},
})
const degraus = (...passos) => ({ mode: 'absolute', steps: passos.map(([value, color]) => ({ value, color })) })
const comLimite = (valor) => ({
  thresholds: degraus([null, 'green'], [valor, 'red']),
  custom: { thresholdsStyle: { mode: 'line' }, fillOpacity: 10 },
})

const paineis = [
  // Primeira linha: está tudo bem? Dá para responder da porta da sala.
  painel('stat', 'Orçamento do mês', 'Quanto ainda podemos falhar em 30 dias?', [0, 0, 8, 5],
    [alvo('recarga:erros:orcamento_restante')], 'percentunit',
    { campo: { thresholds: degraus([null, 'red'], [0, 'orange'], [0.5, 'green']) } }),
  painel('stat', 'Falhas agora', 'Quanto falhou nos últimos 5 minutos?', [8, 0, 8, 5],
    [alvo('recarga:erros:proporcao_5m')], 'percentunit',
    { campo: { decimals: 2, thresholds: degraus([null, 'green'], [0.001, 'orange'], [0.0144, 'red']) } }),
  painel('stat', 'Movimento', 'Tem gente usando?', [16, 0, 8, 5],
    [alvo('sum(rate(recargas_total[5m]))')], 'reqps'),
  // Segunda linha: desde quando?
  painel('timeseries', 'Proporção de falhas', 'Passou da linha vermelha, o telefone toca.', [0, 5, 12, 8],
    [alvo('recarga:erros:proporcao_5m', '5 min'), alvo('recarga:erros:proporcao_1h', '1 h')], 'percentunit',
    { campo: comLimite(0.0144) }),
  painel('timeseries', 'Tempo de resposta', 'Quem espera, e quanto?', [12, 5, 12, 8],
    [0.5, 0.99].map((q) => alvo(
      `histogram_quantile(${q}, sum by (le) (rate(recarga_duracao_segundos_bucket[5m])))`, `p${q * 100}`)), 's',
    { campo: comLimite(0.3) }),
  // Terceira linha: por quê?
  painel('timeseries', 'Motivos das falhas', 'O que mudou?', [0, 13, 24, 8],
    [alvo('sum by (motivo) (rate(recargas_total{resultado="erro"}[5m]))', '{{motivo}}')], 'reqps',
    { campo: { custom: { stacking: { mode: 'normal' }, fillOpacity: 40 } } }),
]

writeFileSync(new URL('paineis/recarga.json', import.meta.url), JSON.stringify({
  uid: 'recarga', title: 'Recarga de bilhetes', schemaVersion: 41, editable: false,
  refresh: '30s', time: { from: 'now-3h', to: 'now' }, tags: ['gerado'], panels: paineis,
}, null, 2))
```

O que olhar:

- **`painel(…)` recebe a pergunta** como parâmetro obrigatório. Se você não sabe a pergunta, não crie o gráfico.
- **A linha vermelha** vem do mesmo 0,0144 do alerta. Quem vê a curva cruzar a linha sabe que o telefone vai tocar.
- **`histogram_quantile` por último.** Primeiro se somam os degraus de todas as cópias, e só então se calcula o p99.
- **`editable: false`** evita que alguém arrume o painel na tela e perca tudo na próxima publicação.

## A ligação com o Grafana

```yaml grafana/provisioning/datasources/prometheus.yml
apiVersion: 1
datasources:
  - name: Prometheus
    uid: prometheus
    type: prometheus
    url: http://prometheus:9090
    isDefault: true
    editable: false
    jsonData: { timeInterval: 15s, httpMethod: POST }
```

```yaml grafana/provisioning/dashboards/paineis.yml
apiVersion: 1
providers:
  - name: codigo
    type: file
    allowUiUpdates: false
    options: { path: /paineis }
```

Na partida, o Grafana lê as duas pastas e monta tudo sozinho. Ninguém clica em “adicionar fonte de dados”.

O `uid: prometheus` está escrito nos dois lados. Sem ele, o Grafana sorteia um código por instalação, e o painel procura uma fonte **que não existe**.

## Mudar um gráfico

**Da ideia ao painel**

```fluxo
Testar a consulta no Explore do Grafana
Escrever a pergunta e a consulta em gerar.mjs
Rodar node grafana/gerar.mjs
Revisar a diferença no Git
Publicar: o Grafana relê o arquivo sozinho
```

O Explore é o rascunho. Ali vale tudo, e nada fica.

## O gráfico vazio

Uma métrica muda de nome, e o painel mostra “No data”. Num dia calmo, ninguém nota. Por isso o teste lê o JSON e pergunta ao Prometheus por **cada consulta**:

```bash testes/plantao.sh
sem_dado() {  # gráficos que voltam vazios
  jq -r '.panels[].targets[].expr' grafana/paineis/recarga.json |
    while read -r expr; do [[ $(pergunta "$expr") != vazio ]] || echo "$expr"; done
}
todos_com_dado() { [[ -z $(sem_dado) ]]; }
ate 120 todos_com_dado
confere "todo gráfico do painel encontra dados" "$(sem_dado)" ""
```

Na primeira vez que rodou, ele acusou o orçamento do mês. A regra só fazia a conta a cada cinco minutos, e o painel ficava vazio logo depois de ligar. Passamos para um minuto.

> [!nao] Um painel com quarenta gráficos
>
> Ele nasce de boas intenções: cada incidente deixa um gráfico de lembrança. No fim, ninguém acha nada. Um painel por **público**: este é o do plantão. O dos processadores e o das vendas são outros, com links entre si.

> [!atencao] JSON gerado também vai para o Git
>
> Guardar o gerador **e** o resultado parece repetição. Serve para a revisão mostrar o efeito da mudança, e para o servidor não precisar de Node.js. Um passo na esteira roda o gerador e reclama se o arquivo guardado estiver diferente.
