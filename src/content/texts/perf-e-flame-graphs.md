O `top` diz **qual processo** usa a CPU. O `perf` diz **qual função**.

## Como funciona

Ele olha a CPU dezenas de vezes por segundo e anota a pilha de chamadas daquele instante. Uma função que aparece em 40% das amostras usou cerca de 40% do tempo. É por isso que pesa pouco.

```bash
sudo perf top                                  # ao vivo
sudo perf record -F 99 -g -p 920 -- sleep 30   # grava 30 segundos
sudo perf report                               # mostra o resultado
```

- **`-F 99`:** 99 amostras por segundo.
- **`-g`:** grava a pilha inteira, e não só a função atual.
- **`-p`:** o processo. Use `-a` para a máquina toda.

O pacote é o `linux-tools-generic` no Ubuntu e o `perf` no Fedora.

## Flame graph

Uma pilha com milhares de amostras é difícil de ler em texto. O **flame graph** a transforma em um desenho.

```text
            ┌──────────┐
            │JSON.parse│
┌───────────┴──────────┴───┐┌────────┐
│      montarRelatorio     ││ gravar │
├──────────────────────────┴┴────────┤
│          tratarRequisicao          │
└────────────────────────────────────┘
```

- **Largura:** a parte do tempo em que a função apareceu. É o que importa.
- **Altura:** quem chamou quem. A de baixo chamou a de cima.
- **Topo:** a função que estava de fato usando a CPU.
- **Cor e ordem:** não têm significado no modelo clássico. O eixo horizontal **não** é o tempo passando.

Procure os **platôs**: topos largos. É ali que otimizar rende.

> [!nao] Otimizar pelo palpite
>
> Uma função "feia" que ocupa 1% do tempo dá, no máximo, 1% de ganho. Meça antes.

## No Node.js

```bash
node --cpu-prof server.js          # grava um .cpuprofile ao sair
node --perf-basic-prof server.js   # dá nome às funções JS no perf
```

O arquivo `.cpuprofile` abre na aba *Performance* do Chrome DevTools, já como um flame graph.

## CPU baixa e ainda lento?

O `perf` mostra o tempo **na CPU**. Se o processo passa o tempo esperando o banco, o gráfico sai quase vazio. Nesse caso, use traces, ou um perfil *off-CPU* com eBPF.
