O `uptime` mostra três números que confundem muita gente:

```text uptime
load average: 6.20, 3.10, 1.50
```

> [!definicao]
>
> O **load average** é a média de tarefas **rodando, na fila da CPU ou presas em espera não interrompível** (em geral disco), nos últimos 1, 5 e 15 minutos.

Portanto, **não** é a porcentagem de uso da CPU.

```animacao
load-average-e-nucleos
```

## Como interpretar

Compare com o número de núcleos, que o `nproc` mostra:

- **Abaixo de `nproc`:** há folga.
- **Perto de `nproc`:** a capacidade está ocupada.
- **Muito acima:** há fila.

Compare também os três entre si. No exemplo, `6.20, 3.10, 1.50` está **subindo**: o problema é recente.

> [!atencao] Load alto com CPU baixa
>
> É possível, e comum. As tarefas estão no estado `D`, esperando o disco. Procure o problema no armazenamento, e não na CPU.

## Onde o tempo de CPU vai

```bash
mpstat -P ALL 1    # por núcleo
```

- **`%usr`:** código das aplicações.
- **`%sys`:** trabalho do kernel.
- **`%iowait`:** CPU ociosa enquanto espera o disco.
- **`%steal`:** tempo que o hypervisor deu a outra VM. Alto, indica host disputado ou créditos esgotados.
- **`%idle`:** livre.

> [!nao] "A CPU está em 12%, então não é CPU"
>
> Em 8 núcleos, 12% pode ser **um** núcleo a 100%. Se a aplicação usa uma thread principal, como o Node.js, ela já está no limite. Olhe por núcleo.

## Quem está usando

```bash
pidstat 1             # por processo
pidstat -t -p 920 1   # por thread de um processo
pidstat -w 1          # trocas de contexto
```

No `top`, a tecla `1` mostra os núcleos, `P` ordena por CPU e `M`, por memória.

## Trocas de contexto

Cada vez que a CPU passa de uma tarefa para outra, ela gasta tempo e perde parte do que estava no cache. Threads demais fazem a máquina gastar tempo trocando, em vez de trabalhar.

- **Voluntária (`cswch/s`):** a tarefa parou para esperar algo.
- **Involuntária (`nvcswch/s`):** foi interrompida porque o tempo dela acabou. Muitas indicam disputa por CPU.

Em contêineres, veja também o *throttling* do cgroup: o limite pode ser atingido com o host ocioso.
