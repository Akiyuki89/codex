> [!definicao]
>
> **Importar** é trazer para o seu Grafana uma página que outra pessoa montou. A comunidade publica milhares, e as mais usadas cobrem servidores, bancos e Kubernetes. Você informa um **número** e escolhe a sua fonte de dados.

> [!analogia] A receita da internet
>
> A receita pede “uma xícara de farinha” e “forno médio”. Se a **sua xícara** é maior e o **seu forno** é mais forte, o bolo sola. A receita não está errada. Ela foi escrita para outra cozinha, e você precisa **ajustar** antes de servir às visitas.

```animacao
receita-da-internet
```

## Importar pelo número

1. No menu, **Dashboards**, botão **New**, **Import dashboard**.
2. Digite o número, por exemplo `1860`, e clique em **Load**.
3. Escolha a fonte Prometheus e clique em **Import**.

O 1860 é o **Node Exporter Full**, o mais conhecido de todos: dezenas de quadros sobre um servidor Linux.

Na mesma tela dá para enviar um arquivo `.json` ou colar o texto. É o caminho para servidores sem internet.

## Chegou vazio

Acontece com frequência. O dashboard foi feito para os **nomes** da casa de outra pessoa. As causas, da mais comum para a menos:

| Causa | Como ver |
| --- | --- |
| O exporter não está instalado | a métrica não existe no Prometheus |
| O `job` tem outro nome | a consulta diz `job="node"`, e o seu é `maquinas` |
| A versão do exporter mudou nomes | métrica antiga no dashboard, nova no Prometheus |
| A fonte de dados errada | o seletor no alto da página |

O método: três pontinhos do quadro, **Explore**, e apague os filtros um a um até aparecer algo.

```promql
node_filesystem_avail_bytes{job="node"}
```

```text resposta
(vazio)
```

```promql
node_filesystem_avail_bytes{job="maquinas"} / 1e9
```

```text resposta
{instance="loja-1", job="maquinas", mountpoint="/"} => 6.528
{instance="loja-2", job="maquinas", mountpoint="/"} => 62.275
```

Os dados estavam lá, com outro nome. Há duas saídas: mudar as consultas do dashboard ou adotar o nome padrão no seu `prometheus.yml`. Se você pretende importar vários, a segunda poupa trabalho.

## O segredo do ${DS_PROMETHEUS}

O arquivo de um dashboard publicado não traz a fonte do autor. Traz uma **lacuna**:

```json exportado.json
{
  "__inputs": [
    { "name": "DS_PROMETHEUS", "type": "datasource", "pluginId": "prometheus" }
  ],
  "title": "Forno",
  "panels": [
    {
      "id": 1, "type": "stat", "title": "Forno ocupado",
      "datasource": { "type": "prometheus", "uid": "${DS_PROMETHEUS}" },
      "targets": [{ "refId": "A", "expr": "sum(pizzaria_forno_ocupado)" }]
    }
  ]
}
```

A tela de importar pergunta com que fonte preencher. Pela API, é você quem responde:

```json resposta
{
  "title": "Forno",
  "imported": true,
  "importedUrl": "/d/722570d4-6600-4dbc-af4d-2656b86e9ed6/forno"
}
```

A lacuna foi preenchida com a nossa fonte:

```json saída
{"type":"prometheus","uid":"prom"}
```

Se você mandar o arquivo pelo endereço comum de criar dashboards, sem essa etapa, a lacuna fica lá, e todos os quadros reclamam que a fonte não existe.

## Antes de adotar

Você está trazendo o trabalho de um desconhecido. Olhe:

- [ ] **Quando** foi atualizado, e quantas pessoas baixaram?
- [ ] As consultas fazem o que o **título** promete?
- [ ] Quantos quadros? Um dashboard com cem painéis pesa no Prometheus a cada abertura.
- [ ] Usa **plugins** que você não tem?
- [ ] Algum painel de texto carrega conteúdo de **outro site**?

## Depois de importar

**Salve uma cópia** com o nome da casa, em uma pasta sua, e apague o que não interessa. De quarenta quadros, a Sol olha seis. Um dashboard com esses seis será mais usado do que o original inteiro.

> [!nao] Importar dez de uma vez
>
> A lista fica cheia de páginas que ninguém conhece, e na hora do problema não se sabe qual abrir. Importe um, adapte, só então procure o próximo.

> [!atencao] Aprenda lendo
>
> Mesmo sem usar o dashboard, abra as consultas dele. As páginas populares foram melhoradas por centenas de pessoas e ensinam muito PromQL.
