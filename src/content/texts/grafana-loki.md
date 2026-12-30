> [!definicao]
>
> O **Loki** é um banco de dados de **logs**, as linhas de texto que os programas escrevem enquanto funcionam. Ele recebe as linhas de todas as máquinas, guarda e deixa procurar por **labels** (rótulos), do mesmo jeito que o Prometheus faz com números.

> [!analogia] O arquivo de caixas de papelão
>
> Um arquivo antigo não tem uma lista de cada palavra de cada papel. Tem **caixas com etiquetas**: “loja 1, março”. Você pega a caixa certa e folheia. É barato e rápido, desde que as etiquetas sejam **poucas e boas**. Uma caixa para cada papel seria só uma pilha de papelão.

```animacao
caixas-de-papelao
```

## Métrica, log e trace

- A **métrica** diz *quanto*: 9% dos pedidos falham.
- O **log** conta *o que aconteceu*: “banco não respondeu”.
- O **trace** mostra *onde o tempo foi gasto*.

A métrica avisa, e o log explica. Com os mesmos rótulos nos dois, passar de um ao outro é um clique.

## O jeito diferente

Outros buscadores de log indexam **cada palavra**. A busca é rápida, e o índice fica quase do tamanho dos dados.

O Loki indexa **só os labels**. As linhas ficam comprimidas em blocos, os *chunks*, em um armazenamento barato como o S3. Na hora da busca, ele escolhe os blocos pelos labels e lê o texto deles.

A consequência prática: consulta com bons labels e período curto é rápida. “Procure *erro* em tudo, no último mês” lê tudo.

## Um Loki pequeno

Um programa só, gravando em disco. Serve para estudar e para uma empresa pequena:

```yaml loki.yaml
auth_enabled: false

server:
  http_listen_port: 3100

common:
  path_prefix: /tmp/loki
  replication_factor: 1
  ring:
    instance_addr: 127.0.0.1
    kvstore:
      store: inmemory

schema_config:
  configs:
    - from: 2026-01-01
      store: tsdb
      object_store: filesystem
      schema: v13
      index:
        prefix: index_
        period: 24h

storage_config:
  filesystem:
    directory: /tmp/loki/chunks

compactor:
  working_directory: /tmp/loki/compactor
  retention_enabled: true
  delete_request_store: filesystem

limits_config:
  retention_period: 336h
```

O **`retention_period`** de 336 horas são 14 dias. Sem `retention_enabled`, o Loki guarda **para sempre**, até o disco acabar.

```bash
loki -config.file=loki.yaml -verify-config
```

```text saída
msg="config is valid"
```

`auth_enabled: false` quer dizer **sem separar clientes**, e não há senha nenhuma. Não deixe a porta 3100 aberta para a rede.

## Procurar

O **Alloy** já está enviando os logs da pizzaria. No Grafana, em **Explore**, escolha a fonte Loki. Pela linha de comando, com o `logcli`:

```bash
logcli query --limit 3 '{servico="pizzaria", nivel="erro"}'
```

```text saída
{"hora": "22:00:24", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 96, "motivo": "banco não respondeu", "trace_id": "a31ba5d46920df925566e7821722ca69"}
{"hora": "22:00:23", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 50, "motivo": "banco não respondeu", "trace_id": "21fd25cd2b83e8bdabe0777cfd554e84"}
{"hora": "22:00:22", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 80, "motivo": "banco não respondeu", "trace_id": "e7336ada0b8906e20bad5f58644a2472"}
```

A parte entre chaves escolhe as **caixas**. Ela é obrigatória. O resto está em [LogQL](/conceitos/logql).

## Labels: poucos e bons

Cada combinação de labels cria um **stream**, uma sequência separada com os seus próprios blocos. Quantos há agora?

```bash
logcli series --analyze-labels '{}'
```

```text saída
Total Streams:  2
Unique Labels:  4
Label Name    Unique Values  Found In Streams
nivel         2              2
servico       1              2
loja          1              2
service_name  1              2
```

Dois streams: um com as linhas comuns e um com os erros. Agora, um experimento. O mesmo programa, com o número do trace como label:

```text saída
Total Streams:  300
Unique Labels:  3
Label Name    Unique Values  Found In Streams
trace_id      300            300
service_name  1              300
servico       1              300
```

**Trezentas linhas, trezentos streams.** Uma caixa de papelão para cada folha. Com milhões de pedidos por dia, o Loki passa o tempo abrindo caixas, e cai.

| Bom label | Mau label |
| --- | --- |
| serviço, ambiente, loja | id do cliente, id do pedido |
| nível (info, erro) | endereço IP |
| namespace, cluster | trace_id |

O que é único fica **dentro da linha**. Dá para procurar ali do mesmo jeito. Para campos muito usados, há a **structured metadata**: dados presos a cada linha, sem virar label.

## Quando crescer

| Tamanho | Como rodar |
| --- | --- |
| até algumas dezenas de GB por dia | um programa só, com os blocos no S3 |
| mais do que isso | peças separadas, em Kubernetes |

> [!nao] Gravar tudo no nível debug
>
> O custo do Loki é o **volume**. Cada linha “entrou na função” paga aluguel por 14 dias. Em produção, comece em `info`, e pense se um milhão de linhas “200 OK” não seria melhor como métrica.

> [!atencao] Um label a menos
>
> Antes de criar um, pergunte: “vou **sempre** filtrar por isso?”. Se for só às vezes, deixe na linha.
