> [!definicao]
>
> Um **processo** é um programa em execução. Uma **thread** é um fluxo de execução dentro dele. Threads do mesmo processo compartilham a memória.

Cada processo tem o próprio número (**PID**), memória, usuário, variáveis de ambiente e arquivos abertos.

## Listar

```bash
ps aux                  # todos os processos
ps aux --sort=-%mem     # os que mais usam memória primeiro
pgrep -a node           # só os que têm node no nome
pstree -p               # em árvore, com os PIDs
top                     # ao vivo
htop                    # ao vivo e mais fácil de ler
```

```text ps aux
USER   PID  %CPU  %MEM    VSZ    RSS STAT COMMAND
root   812   0.1   1.2  55200  12100 Ss   nginx: master process
app    920   3.2   4.8 980000  98000 Ssl  node server.js
```

- **`RSS`:** memória que está de fato na RAM.
- **`VSZ`:** memória virtual reservada. Não é uso real, então não se assuste com o número.
- **`%CPU`:** passa de 100% quando o processo usa mais de um núcleo. No `ps`, é a média desde o início do processo; no `top`, é o uso atual.

## Pai e filho

Todo processo é criado por outro, e o número do pai é o **PPID**. A árvore começa no PID 1, que em geral é o systemd.

```bash
ps -o pid,ppid,user,stat,cmd -p 920
```

Quando o pai termina antes, o filho é adotado, normalmente pelo PID 1.

## Estados

A coluna `STAT` mostra o que o processo está fazendo.

- **`R`:** rodando ou na fila da CPU.
- **`S`:** dormindo, à espera de algo. É o normal.
- **`D`:** esperando disco ou rede, sem poder ser interrompido.
- **`T`:** pausado.
- **`Z`:** zumbi.

> [!atencao] Muitos processos em D
>
> Costuma ser disco lento ou um compartilhamento de rede que parou de responder. Nem o `kill -9` tira o processo desse estado enquanto a espera não acaba.

## Zumbi

O processo já terminou, mas o pai ainda não leu o código de saída dele. Não usa CPU nem memória, só ocupa uma linha na tabela.

Um ou outro é normal. Se o número só cresce, o defeito está no **pai**. Não adianta matar o zumbi, porque ele já morreu: corrija ou reinicie o pai.

> [!sim] Tudo sobre um processo está no /proc
>
> `/proc/920/` tem a linha de comando, as variáveis, os limites e os arquivos abertos. O `ps` e o `top` leem dali.
