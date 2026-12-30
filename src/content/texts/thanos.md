> [!definicao]
>
> O **Thanos** é um conjunto de programas que dá ao Prometheus três coisas que lhe faltam: uma visão **única** de vários servidores, a união das **réplicas** e um histórico **longo e barato**. Os seus Prometheus continuam onde estão.

> [!analogia] A rede de bibliotecas
>
> Cada bairro tem a sua, com os livros novos. Os antigos vão para um **depósito** central. Você pede no balcão de qualquer uma, e o **atendente** procura em todas e no depósito. Se duas têm o mesmo livro, você recebe um exemplar, e não dois.

```animacao
rede-de-bibliotecas
```

## As peças

| Peça | Faz |
| --- | --- |
| **Sidecar** | fica ao lado de cada Prometheus; responde por ele e envia os blocos prontos ao balde |
| **Store Gateway** | responde pelos dados que já estão no balde |
| **Query** | recebe PromQL, pergunta a todos e junta |
| **Compactor** | organiza o balde: junta blocos, resume e apaga o que venceu |

É **um** programa só, `thanos`, com um subcomando para cada peça. Comece com as três primeiras. O balde é um armazenamento de objetos, como o Amazon S3.

## Montar

Dois Prometheus iguais, com `replica: a` e `replica: b`, como no artigo de [alta disponibilidade](/conceitos/alta-disponibilidade-do-prometheus). Ao lado de cada um:

```bash
thanos sidecar \
  --prometheus.url=http://localhost:9091 \
  --tsdb.path=/prometheus \
  --objstore.config-file=balde.yml \
  --grpc-address=:10911
```

O depósito e o balcão:

```bash
thanos store --objstore.config-file=balde.yml --grpc-address=:10931

thanos query \
  --http-address=:10902 \
  --query.replica-label=replica \
  --endpoint=localhost:10911 \
  --endpoint=localhost:10921 \
  --endpoint=localhost:10931
```

`--query.replica-label` diz qual label separa cópias iguais.

## Uma pergunta, uma resposta

Quantas vagas tem o forno? Sem juntar as cópias:

```text saída
localhost:8000  replica=a  => 12
localhost:8000  replica=b  => 12
```

Juntando, que é o normal:

```text saída
localhost:8000  replica=-  => 12
```

Desliguei a cópia A e perguntei de novo:

```text saída
localhost:8000  replica=-  => 12
```

Quem olha o gráfico não nota nada. Se uma das cópias tem um buraco, o Query usa os pontos da outra.

## O passado

Pedi os pedidos da última hora do dia **18**. Os dois Prometheus acabaram de nascer e não têm esse dado:

```text saída
2393 pedidos
```

A resposta veio do balde, pelo Store Gateway. Para quem consulta, é tudo uma coisa só.

## No Grafana

O Query fala a mesma língua do Prometheus. Crie um data source do tipo **Prometheus** e aponte para o endereço dele, na porta 10902. Todos os seus painéis continuam iguais.

## Os cuidados do sidecar

- `min-block-duration` e `max-block-duration` do Prometheus **iguais**, em 2 horas. Quem junta blocos passa a ser o Compactor.
- `external_labels` únicos em cada Prometheus. O Thanos se recusa a trabalhar sem eles.
- Só **um** Compactor por balde. Dois ao mesmo tempo estragam os dados.
- Os blocos sobem de duas em duas horas. Se a máquina se perde, vão junto as últimas horas que não subiram. Por isso há duas cópias.

## Alertas ficam onde estão

Cada Prometheus continua avaliando os **próprios** alertas, perto dos dados. O Thanos tem um *Ruler* para regras que precisam da visão de todos. Use com moderação: ele depende da rede inteira estar bem.

## Vale para você?

- Tem vários Prometheus e quer vê-los **juntos**? Sim.
- Quer guardar **meses**, gastando pouco? Sim.
- Tem um só e 15 dias bastam? **Não**. É mais uma coisa para cuidar.

> [!nao] O sidecar precisa ser alcançado
>
> O Query abre conexão **até** cada sidecar. Se as lojas ficam atrás de um roteador que não deixa entrar, use o *Receive*, a peça do Thanos que aceita [remote write](/conceitos/remote-write).

> [!atencao] Comece pelo Query
>
> Dá para usar só sidecar e Query, sem balde nenhum. Você ganha a visão única e as réplicas em uma tarde, e decide sobre o histórico depois.
