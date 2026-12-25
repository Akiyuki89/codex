> [!definicao]
>
> **eBPF** permite rodar programas pequenos **dentro do kernel**, sem mudar o código dele nem carregar módulos.

```fluxo
Você escreve um programa curto
Verificador: recusa o que pode travar ou acessar memória indevida
Compilador JIT: traduz para código da máquina
Gancho: roda quando o evento acontece
Mapa: guarda os números para você ler
```

O **verificador** é a diferença para um módulo: um programa que poderia travar a máquina nem chega a ser carregado.

## Para que serve

- **Observabilidade:** medir latência de disco, conexões e syscalls com pouco custo.
- **Rede:** o Cilium usa eBPF para a rede e a segurança do Kubernetes.
- **Segurança:** ferramentas como Falco e Tetragon vigiam o comportamento dos processos.

## bpftrace — perguntas em uma linha

```bash
# quais arquivos estão sendo abertos, e por quem
sudo bpftrace -e 'tracepoint:syscalls:sys_enter_openat {
  printf("%s %s\n", comm, str(args.filename)); }'

# quem mais faz chamadas de sistema
sudo bpftrace -e 'tracepoint:raw_syscalls:sys_enter { @[comm] = count(); }'
```

## Ferramentas prontas

O pacote `bpfcc-tools`, do projeto BCC, já traz as perguntas mais comuns. No Ubuntu e no Debian, os nomes terminam em `-bpfcc`.

- **`execsnoop`:** cada processo criado, inclusive os que duram milissegundos.
- **`opensnoop`:** cada arquivo aberto.
- **`biolatency`:** a distribuição da latência do disco.
- **`tcpretrans`:** cada retransmissão de TCP.
- **`runqlat`:** quanto tempo as tarefas esperam pela CPU.

> [!sim] CPU alta e nenhum culpado no top
>
> Um script pode criar milhares de processos que nascem e morrem entre duas atualizações do `top`. O `execsnoop` mostra todos.

## strace ou eBPF?

O `strace` para o programa a cada chamada e pode deixá-lo muitas vezes mais lento. O eBPF soma os números dentro do kernel e pesa bem menos. Em produção, prefira o eBPF.

> [!atencao] Precisa de root e de um kernel recente
>
> A maioria das ferramentas exige privilégios altos. Em contêineres comuns e em algumas plataformas gerenciadas, elas não funcionam.
