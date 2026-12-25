```text free -h
        total  used  free  shared  buff/cache  available
Mem:     16Gi   8Gi   1Gi   0.2Gi         7Gi        7Gi
Swap:     4Gi   0Gi   4Gi
```

Quase não há memória `free`. É um problema? **Não.**

## Memória livre é memória parada

O Linux usa a RAM que sobra como **cache de disco** (*page cache*). Se um programa precisar, o kernel devolve na hora.

- **`free`:** RAM sem uso nenhum. Quase sempre baixa, e tudo bem.
- **`buff/cache`:** cache que pode ser liberado.
- **`available`:** o que dá para usar sem recorrer à swap. **É este o número que importa.**

> [!nao] Limpar o cache "para liberar memória"
>
> Escrever em `drop_caches` só faz o próximo acesso ao disco ficar lento. O cache já seria liberado se alguém precisasse.

## Swap

Quando a RAM aperta, o kernel move para o disco páginas pouco usadas. Isso é a **swap**, muito mais lenta que a RAM.

```bash
swapon --show    # onde está e quanto usa
vmstat 1         # si = entrando do disco, so = saindo para o disco
```

Ter swap **ocupada** não é problema. Ter `si` e `so` altos **o tempo todo** é: a máquina passa mais tempo trocando páginas do que trabalhando.

## OOM killer

Se a memória acaba de verdade, o kernel escolhe um processo e o mata para salvar o resto. O escolhido costuma ser o que mais usa memória, e muitas vezes é o banco de dados.

```bash
journalctl -k | grep -iE "out of memory|oom"
```

```text Resultado
Out of memory: Killed process 920 (node) total-vm:4980000kB, anon-rss:3900000kB
```

O processo morre com SIGKILL, então a aplicação **não registra nada**. O sinal é o código 137 ou um serviço que reinicia sem explicação.

> [!sim] Proteger o que é essencial
>
> No serviço do banco, `OOMScoreAdjust=-900` faz dele a última escolha. Melhor ainda é limitar os outros com `MemoryMax`.

## Vazamento ou uso normal?

```bash
ps -o pid,rss,etime,cmd -p 920      # memória agora, em KB
pidstat -r -p 920 60                # acompanha a cada minuto
```

Um processo que sobe e **estabiliza** está aquecendo o cache dele. Um que sobe sem parar até morrer tem um vazamento.

## Fica para o contêiner

O `free` dentro de um contêiner mostra a memória do **host**. O limite real está em `/sys/fs/cgroup/memory.max`, e o uso em `memory.current`.
