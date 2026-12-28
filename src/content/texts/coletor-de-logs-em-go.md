> [!definicao]
>
> Um **log** é o diário de um programa: uma linha com a hora, quem falou, a gravidade e o que aconteceu. Um **coletor de logs** junta as linhas de muitos programas num lugar só, para alguém poder perguntar “o que houve às 3 da manhã?”.

> [!analogia] O porto e o recibo
>
> Navios chegam sem parar. O porto tem **um número certo de docas**: quem chega com tudo cheio espera um pouco ou volta depois. A carga desce, vai para o depósito, e **só então** o capitão ganha o recibo. Com o recibo na mão, ele pode partir tranquilo. Sem recibo, a carga ainda é dele.

```animacao
porto-e-recibo-go
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Enxurrada | Chega mais do que cabe, a memória acaba e tudo cai | Vagas contadas e um “volte já” rápido |
| Disco lento | Cada pedido espera o disco sozinho | Quem está na fila é gravado numa ida só |
| Queda no meio | Uma linha confirmada some, ou sobra meia linha | Conferência em cada lote e corte do pedaço quebrado |
| Contagem sem fim | Um contador para cada nome enche a memória | Um anel de 60 minutos e um limite de nomes |
| Busca pesada | Procurar uma palavra lê gigabytes | Pular o que é de outra hora e ler em paralelo |

Repare que o perigo da enxurrada piora sozinho. É quando um sistema quebra que ele mais escreve log. O coletor precisa funcionar melhor **justo na pior hora**.

## O caminho de uma linha

**Do programa ao depósito**

```fluxo
O programa junta 200 linhas e manda num POST
O coletor dá uma vaga, ou responde 429
Cada linha é conferida
O lote entra na fila
Uma goroutine grava todos os lotes que esperavam
O disco confirma
O programa recebe 200 e pode esquecer o lote
```

## As pastas

```arvore
coletor/
├── go.mod
├── coletor.service
├── cmd/
│   └── coletor/
│       └── main.go  # encaixa as peças e liga
├── internal/
│   ├── registro/  # as regras: linha válida, contagem
│   ├── coleta/  # a ordem dos passos e as portas
│   ├── disco/  # os segmentos
│   └── web/  # HTTP
└── carga/
    ├── ingenuo/  # a versão para comparar
    ├── gerador/  # finge ser muitos servidores
    └── medir.sh
```

A pasta `internal` tem um significado para o Go: ninguém de fora deste módulo consegue importar o que está nela.

```text go.mod
module exemplo.com/coletor

go 1.27
```

Não há dependências para baixar. O projeto usa o Go 1.27, por causa do `encoding/json/v2`, que é mais rápido e mais rigoroso que o anterior.

## Experimente

```bash
go run ./cmd/coletor -pasta /var/tmp/logs
```

Em outro terminal, mande uma linha. A segunda linha do comando troca a hora pela de agora:

```bash
curl http://127.0.0.1:8088/linhas -d \
  "{\"quando\":\"$(date --iso-8601=seconds)\",\"servico\":\"loja\",\"nivel\":\"erro\",\"texto\":\"caiu\"}"
```

```text
{"gravadas":1}
```

E pergunte:

```bash
curl 'http://127.0.0.1:8088/linhas?servico=loja&texto=caiu'
curl 'http://127.0.0.1:8088/contagem?minutos=5'
```

## Aonde queremos chegar

Medimos contra uma versão ingênua, que também só responde depois de gravar no disco:

| Situação | Ingênua | Deste projeto |
| --- | --- | --- |
| 64 clientes, 200 linhas por lote | de 130 a 205 mil linhas/s | de 750 a 885 mil |
| 256 clientes, 10 linhas por lote | de 14 a 19 mil linhas/s | de 420 a 640 mil |

O [artigo de desempenho](/conceitos/coletor-de-logs-em-go-desempenho) traz o programa de medição e também o que **piorou**.

> [!atencao] Você não precisa construir o seu
>
> Para a empresa, use Loki, OpenSearch ou o serviço da sua nuvem. Eles têm vários servidores, painéis e anos de correções. Este projeto ensina o que acontece **dentro** deles: fila limitada, segmento, conferência e janela de tempo aparecem em quase todo banco de dados.
