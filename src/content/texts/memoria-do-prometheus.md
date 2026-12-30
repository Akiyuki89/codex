> [!definicao]
>
> O Prometheus mantém na **memória** as séries que estão recebendo dados e as amostras das últimas horas, a parte chamada *head*. De duas em duas horas, passa os dados mais antigos para o disco. Por isso o consumo depende de **quantas séries** existem agora, e quase nada de quantos meses estão guardados.

> [!analogia] A bancada e o depósito
>
> O marceneiro trabalha na **bancada**: é onde tudo está à mão, e o espaço é caro. O pronto vai para o **depósito**, enorme e barato. Aumentar o depósito não libera a bancada. O que lota a bancada é **quantos móveis se faz ao mesmo tempo**.

```animacao
bancada-e-deposito
```

## Quanto custa uma série?

Medi, com um programa que expõe séries inventadas, em um Prometheus novo, depois de um minuto coletando:

```text saída
séries      memória   por série
10768        116 MB     11.0 kB
50768        194 MB      3.9 kB
100768       303 MB      3.1 kB
```

Com poucas séries, o que se vê é o tamanho do **próprio programa**. Conforme crescem, o custo por série se aproxima do real. Em produção ele é maior: há mais amostras acumuladas, labels compridos e **consultas**. Uma regra prática para começar é de **4 a 8 kB por série ativa**, contando a folga.

Assim, 500 mil séries pedem algo entre 2 e 4 GB.

## Os números que importam

```promql
prometheus_tsdb_head_series
process_resident_memory_bytes{job="prometheus"}
```

O primeiro é a causa, e o segundo, a consequência. Ponha os dois no mesmo painel.

## O desenho de serra

A memória sobe por horas e cai um pouco, em ciclos. É normal: ela enche até a **compactação**, de duas em duas horas, e então baixa. Problema é quando o **vale** sobe a cada dia.

## Três causas de estouro

| Sinal | Causa | Saída |
| --- | --- | --- |
| sobe em degrau, em um minuto | label novo com muitos valores | achar e [descartar](/conceitos/evitar-cardinalidade-alta) |
| pico curto, quando alguém abre uma página | consulta enorme | [encolher a consulta](/conceitos/consultas-lentas-no-prometheus) |
| vale que cresce devagar | mais alvos, mais serviços | dimensionar |

## Morto e não volta

O caso mais aflitivo: o Prometheus é morto por falta de memória, reinicia, usa **ainda mais** memória ao iniciar e é morto de novo.

O motivo é o **WAL**, o diário em disco. Ao iniciar, ele relê tudo o que ainda não foi compactado. Se a explosão está no diário, ela volta junto.

1. **Dê memória** por algumas horas. É o caminho sem perda de dados.
2. **Corte a origem** antes de subir: comente o job culpado, ou ponha um `sample_limit`.
3. Em último caso, com o Prometheus parado, **mova** a pasta `wal` para outro lugar. Você perde as últimas horas, e só elas.

O tempo de releitura aparece no log, em `WAL replay completed`. Com milhões de séries, são minutos. Não o mate por impaciência: em Kubernetes, ajuste a *startup probe*.

## Diminuir

- [ ] **Descarte** métricas que ninguém consulta
- [ ] **Encurte** o número de faixas nos histogramas, ou use [histogramas nativos](/conceitos/histogramas-nativos)
- [ ] **Colete** a cada 30 ou 60 segundos o que muda devagar
- [ ] **Divida**: um Prometheus por área
- [ ] Limite o tamanho das consultas com `--query.max-samples`

Reduzir a **retenção** está fora da lista de propósito. Ela poupa disco, e não memória.

> [!nao] Limite justo demais
>
> Em contêiner, um limite de memória igual ao uso normal mata o Prometheus na primeira consulta grande. Deixe ao menos **metade** de folga.

> [!atencao] Go e o limite do contêiner
>
> O Prometheus já ajusta o coletor de lixo ao limite do contêiner. Se a memória sobe perto do teto sem ser morto, pode ser só ele aproveitando o espaço que tem.
