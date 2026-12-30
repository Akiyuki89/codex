> [!definicao]
>
> **Dimensionar** é escolher o tamanho da máquina **antes** de ela faltar. Para o Prometheus, bastam três números: quantas **séries** ativas, de quanto em quanto tempo se **coleta** e por quantos dias se **guarda**.

> [!analogia] A caixa d'água da casa
>
> Ninguém compra a caixa pelo palpite. Conta quantas **pessoas** moram, quanto cada uma **gasta por dia** e quantos **dias** quer aguentar sem a rua. Multiplica e põe uma folga. Aqui é a mesma conta, com séries no lugar de pessoas.

```animacao
caixa-dagua-da-casa
```

## A conta do disco

```text
amostras por segundo = séries ÷ intervalo
disco = amostras por segundo × bytes por amostra × segundos guardados
```

Só falta um número: quantos **bytes** ocupa uma amostra? Cada uma tem hora e valor, 16 bytes sem compressão. Medi nos oito dias da pizzaria, depois de **compactados**:

```text saída
em blocos de 2 horas    1.7 bytes por amostra
depois de compactar     1.3 bytes por amostra
```

Bate com a documentação oficial, que fala em **1 a 2 bytes**. Use 2 e já terá uma folga. Números que mudam pouco se comprimem melhor do que os que pulam o tempo todo.

## Uma calculadora

```py tamanho.py
import sys

series, intervalo, dias = map(int, sys.argv[1:4])
por_segundo = series / intervalo
disco = por_segundo * 2 * dias * 86400 / 1e9
memoria = series * 6 / 1e6

print(f"{por_segundo:.0f} amostras/s   disco {disco:.0f} GB   memória {memoria:.1f} GB")
```

Os 6 kB por série vêm do artigo sobre [memória](/conceitos/memoria-do-prometheus), com folga para consultas. Três tamanhos de empresa, com 15 segundos e 30 dias:

```text saída
    20000 séries: 1333 amostras/s   disco 7 GB   memória 0.1 GB
   300000 séries: 20000 amostras/s   disco 104 GB   memória 1.8 GB
  2000000 séries: 133333 amostras/s   disco 691 GB   memória 12.0 GB
```

Agora mude **uma** coisa por vez, a partir do caso do meio:

```text saída
como estava        20000 amostras/s   disco 104 GB   memória 1.8 GB
coleta a cada 60s  5000 amostras/s   disco 26 GB   memória 1.8 GB
guardar 90 dias    20000 amostras/s   disco 311 GB   memória 1.8 GB
metade das séries  10000 amostras/s   disco 52 GB   memória 0.9 GB
```

Repare na coluna da memória. Só o corte de **séries** mexe nela.

## Quantas séries eu tenho?

Já com o Prometheus no ar, meça em vez de supor:

```promql
prometheus_tsdb_head_series
rate(prometheus_tsdb_head_samples_appended_total[5m])
```

Ainda não tem? Estime por peça:

| Peça | Séries, mais ou menos |
| --- | --- |
| um Node Exporter | 500 a 1.500 |
| uma cópia de API com histogramas | 200 a 2.000 |
| cAdvisor, por contêiner | 50 a 100 |
| kube-state-metrics, por pod | 20 a 50 |

Multiplique e **some 50%**. Sempre aparece mais.

## O resto da máquina

- **Disco**: SSD. São muitas gravações pequenas e leituras espalhadas. Pasta de rede (NFS) não é suportada e pode corromper os dados.
- **Processador**: dois a quatro núcleos resolvem a maioria. Regras e consultas gastam mais do que a coleta.
- **Rede**: raramente é o gargalo.

Deixe **20% do disco livre**, porque a compactação precisa de espaço para trabalhar. E ponha um limite: `--storage.tsdb.retention.size`.

## Quando uma máquina não basta

Um Prometheus bem cuidado passa de **alguns milhões** de séries. Antes de dividir:

1. **Corte** o que ninguém usa. Quase sempre há bastante.
2. **Aumente** a máquina. Memória é mais barata que complexidade.
3. **Divida por assunto**: um Prometheus por time, região ou cluster.
4. Só então, um armazenamento **distribuído**, como [Thanos](/conceitos/thanos), [Mimir](/conceitos/grafana-mimir) ou [VictoriaMetrics](/conceitos/victoriametrics).

O passo 3 tem outra vantagem: se um cai, os outros continuam vendo.

## Os alertas do tamanho

- [ ] Disco do Prometheus cheio em menos de **sete dias**
- [ ] Memória acima de 75% do limite por uma hora
- [ ] Séries ativas crescendo mais de 20% em uma semana

> [!nao] Comprar para cinco anos
>
> A conta muda a cada serviço novo. Dimensione para **um ano**, com alertas, e refaça. Aumentar o disco costuma levar minutos.

> [!atencao] Retenção é decisão de uso
>
> Pergunte quem olhou dados com mais de 15 dias no último mês. Muitas vezes, ninguém. Guarde pouco no detalhe, e o resumo por mais tempo.
