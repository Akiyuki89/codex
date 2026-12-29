> [!definicao]
>
> O **Prometheus** é **um programa só** que faz cinco trabalhos: descobre **quem** vigiar, **busca** os números, **guarda** em um banco próprio, **responde** a consultas e **avalia** regras de alerta. Esse banco próprio se chama **TSDB**, sigla em inglês para banco de dados de séries temporais.

> [!analogia] O zelador do prédio
>
> Seu Antônio tem a **lista dos apartamentos**, passa em todos no mesmo horário, **anota no caderno** a leitura de cada relógio, responde quando o síndico pergunta e **toca o interfone** se um número passou do combinado. Uma pessoa, cinco tarefas, um caderno.

```animacao
zelador-do-predio
```

## Os cinco trabalhos

**O caminho de um número por dentro**

```fluxo
Descoberta | quem devo visitar?
Coleta | busca /metrics
TSDB | guarda com a hora
PromQL | responde perguntas
Regras | calcula e avisa
```

1. **Descoberta.** A lista de alvos pode estar escrita no arquivo de configuração ou vir de fora, como do Kubernetes.
2. **Coleta**, ou *scrape*. A cada intervalo, uma visita a cada alvo.
3. **TSDB.** Guarda cada número junto com a **hora** e os **rótulos**.
4. **PromQL.** O motor que responde a tela, o Grafana e as regras.
5. **Regras.** Consultas que rodam sozinhas, de tempos em tempos. Se uma regra de alerta dispara, o Prometheus conta ao **Alertmanager**, e é ele quem manda a mensagem.

## O que fica no disco

Ligamos o Prometheus há alguns segundos, com a API da Nina recebendo pedidos:

```bash
ls dados
```

```text saída
chunks_head
lock
queries.active
wal
```

Não há bloco nenhum ainda. O que chegou agora vive em dois lugares:

- **Na memória**, em uma parte chamada ***head***. É por isso que consultas recentes são tão rápidas.
- **No `wal`**, sigla de *write-ahead log*. É um diário: cada número é anotado ali **antes** de tudo. Se a luz acabar, o Prometheus relê o diário ao voltar e reconstrói a memória.

A cada **duas horas**, a parte mais antiga da memória vira um **bloco**: uma pasta no disco que nunca mais é alterada. Mais tarde, blocos pequenos são juntados em maiores.

Vamos ver com dados de um dia inteiro, que preparamos à parte:

```bash
promtool tsdb list -r blocos | head -4
```

```text saída
BLOCK ULID                  MIN TIME                       MAX TIME                       DURATION     NUM SAMPLES  NUM CHUNKS   NUM SERIES   SIZE
01MB1YDHS4RYNG8J6JYM2S7H5Q  2026-12-28 16:00:00 +0000 UTC  2026-12-28 17:59:00 +0000 UTC  1h59m0.001s  120          1            1            701B
01MB1YDHXEB8SRE0EQQVZ3AA2B  2026-12-28 18:00:00 +0000 UTC  2026-12-28 19:59:00 +0000 UTC  1h59m0.001s  120          1            1            740B
01MB1YDJ1FE33K6JN9JH69S1CT  2026-12-28 20:00:00 +0000 UTC  2026-12-28 21:59:00 +0000 UTC  1h59m0.001s  120          1            1            706B
```

Cada linha é uma pasta. As colunas dizem de quando até quando ela vai e quantas amostras tem dentro. Para apagar dados velhos, o Prometheus só joga fora a pasta inteira, sem procurar linha por linha.

## O que ele sabe sobre si

```bash
curl -s localhost:9090/api/v1/status/tsdb | jq '.data.headStats'
```

```json saída
{
  "numSeries": 61,
  "numLabelPairs": 44,
  "chunkCount": 61,
  "minTime": 1798583002042,
  "maxTime": 1798583012042
}
```

`numSeries` é o número que mais importa para a saúde dele: quantas séries estão na memória neste momento. É ele que define quanta memória o Prometheus vai pedir.

## Por que é tão simples de instalar

Não há banco para criar, fila para configurar nem cluster para montar. Um arquivo executável e um arquivo de configuração. Isso foi **escolha**: na hora em que tudo cai, a ferramenta que avisa não pode depender do que caiu.

A mesma escolha traz limites:

| Vantagem | O preço |
| --- | --- |
| Não depende de ninguém | dois Prometheus não dividem os dados entre si |
| Disco local, muito rápido | o disco daquela máquina é o limite |
| Fácil de ligar | não vem com senha: quem alcança a porta, lê |
| Um processo só | uma consulta gigante atrapalha a coleta |

Quando um só não basta, há saídas: guardar uma cópia longe com `remote_write`, ou juntar vários com Thanos ou Mimir. Fica para o fim da trilha.

## O que ele não faz

- Não guarda **textos**. Log vai para o Loki.
- Não manda e-mail. Isso é do **Alertmanager**.
- Não faz painel bonito. Isso é do **Grafana**.
- Não serve para cobrança. Uma coleta pode se perder, e tudo bem.

> [!nao] Colocar os dados em um disco de rede
>
> O TSDB espera um disco **local** e rápido. Em pastas de rede do tipo NFS, ele pode corromper os blocos. A documentação avisa que não há suporte.

> [!atencao] Desligue com educação
>
> Ao ser encerrado com calma, ele fecha o diário. Um `kill -9` não perde quase nada, mas a volta demora: é preciso reler o diário inteiro, e em servidores grandes isso leva minutos.
