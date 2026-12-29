> [!definicao]
>
> **Retenção** é por quanto tempo o Prometheus **guarda** os números antes de apagar. O padrão é de **15 dias**. Você muda por tempo, por espaço em disco ou pelos dois.

> [!analogia] A gravação da câmera
>
> A câmera da pizzaria grava por cima: quando o cartão enche, **o dia mais antigo some** para dar lugar ao de hoje. Você decide o tamanho do cartão ou quantos dias quer. Só não dá para guardar tudo para sempre em um cartão pequeno.

```animacao
gravacao-da-camera
```

## Mudando o prazo

```yaml prometheus.yml
global:
  scrape_interval: 15s

storage:
  tsdb:
    retention:
      time: 30d
      size: 20GB

scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:8000"]
```

Guarde 30 dias **ou** 20 GB, o que chegar primeiro.

Muitos exemplos antigos usam opções na linha de comando, `--storage.tsdb.retention.time=30d`. Ainda funcionam, mas as versões atuais as marcam como **obsoletas** e pedem o arquivo.

## Quanto disco eu preciso?

A conta tem três partes:

```text
disco = séries × amostras por dia × dias × bytes por amostra
```

As três primeiras você conhece. E a última? A documentação fala em 1 a 2 bytes. Vamos medir. Geramos um dia de dados com 300 séries, coletadas a cada 15 segundos, e pedimos ao Prometheus para guardar:

```text saída
valores guardados:  1.728.000
tamanho em texto:   63.096.294 bytes
tamanho no disco:   5.315.931 bytes
bytes por valor:    3,08
```

Perto de 3 bytes, contra 36 do texto. Ficou acima do que diz a documentação porque sorteamos os números, e o sorteio é o pior caso: não há repetição para aproveitar. Métricas de verdade mudam bem menos, e o Prometheus ainda junta os blocos pequenos com o tempo.

O segredo é guardar só a **diferença** entre um valor e o seguinte. Como a hora avança sempre o mesmo tanto e o número muda pouco, quase não há o que escrever.

Um caso típico, com 100 mil séries, coleta a cada 15 segundos e 30 dias:

```text saída
1.5 bytes por valor: 26 GB
3 bytes por valor: 52 GB
```

Some uma folga de 20%. O diário (`wal`) e a junção de blocos usam espaço temporário.

## Medindo no seu

Com o Prometheus ligado há algumas horas, ele mesmo responde. Valores que entram por segundo:

```promql
rate(prometheus_tsdb_head_samples_appended_total[1h])
```

Bytes por valor, em média:

```promql
rate(prometheus_tsdb_compaction_chunk_size_bytes_sum[1d])
  /
rate(prometheus_tsdb_compaction_chunk_samples_sum[1d])
```

Espaço ocupado agora pelos blocos:

```promql
prometheus_tsdb_storage_blocks_bytes
```

## Como ele apaga

O histórico é dividido em **blocos**, pastas que cobrem um período. O Prometheus só apaga blocos **inteiros**, quando o pedaço mais novo deles já passou do prazo.

Por isso o espaço não volta aos poucos. Volta em degraus. E um prazo de 15 dias pode ocupar um pouco mais do que isso, até o bloco vencer por completo.

## Encheu. E agora?

1. **Procure o exagero.** Quase sempre é uma métrica com séries demais, e não o prazo.
2. **Descarte o que ninguém consulta**, com `metric_relabel_configs`.
3. **Aumente o intervalo** do que muda devagar.
4. Só então diminua o prazo ou aumente o disco.

Não apague pastas à mão com o Prometheus ligado. Se for inevitável, desligue antes e apague a pasta inteira do bloco mais antigo.

## Quando 15 dias não bastam

“Como foi a Black Friday do ano passado?” pede mais de um ano. Um Prometheus só, com disco local, não é o lugar para isso. Duas saídas:

- **Guardar só o resumo.** Uma regra calcula o total por hora, e esse número pequeno vai para longe.
- **Mandar para fora**, com `remote_write` para Mimir, Thanos ou VictoriaMetrics, que usam armazenamento barato na nuvem.

> [!nao] Prazo de um ano “por garantia”
>
> A maioria das consultas olha as últimas horas. Um histórico enorme no mesmo disco deixa a volta após uma queda mais lenta e o backup, mais difícil.

> [!atencao] Limite por tamanho não conta tudo
>
> O valor de `size` vale para os blocos e o diário. Deixe sobrar espaço no disco para a junção de blocos, que escreve o novo antes de apagar os antigos. Use no máximo 80% do disco.
