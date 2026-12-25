> [!definicao]
>
> Uma **chamada de sistema** (*syscall*) é o pedido que um programa faz ao kernel para algo que ele não pode fazer sozinho, como abrir um arquivo ou usar a rede.

```animacao
chamada-de-sistema
```

## Por que existe essa fronteira

### Espaço do usuário

Onde rodam as aplicações. Cada uma só enxerga a própria memória, e não toca no hardware.

### Espaço do kernel

Acesso total. Confere cada pedido antes de atender: esse processo pode abrir esse arquivo?

---

É essa separação que impede um programa com defeito de derrubar a máquina inteira.

## As mais comuns

- **Arquivos:** `openat`, `read`, `write`, `close`.
- **Processos:** `clone`, `execve`, `wait4`, `exit_group`.
- **Memória:** `mmap`, `brk`.
- **Rede:** `socket`, `connect`, `accept4`, `sendto`.
- **Espera:** `epoll_wait`, a base do event loop do Node.js no Linux.

Você quase nunca as chama direto. A linguagem ou a biblioteca C faz isso por você.

## Veja acontecer

O `strace` mostra cada chamada de um programa:

```bash
strace -e trace=openat,read,write head -n 1 notas.txt
```

```text Resultado resumido
openat(AT_FDCWD, "notas.txt", O_RDONLY) = 3
read(3, "oi\n", 65536)                  = 3
write(1, "oi\n", 3)                     = 3
```

Abriu o arquivo e recebeu o número `3`. Leu 3 bytes dele. Escreveu os 3 bytes no `1`, que é a saída padrão.

Quando algo falha, o retorno é `-1` e o motivo:

- **`ENOENT`:** o arquivo não existe.
- **`EACCES`:** sem permissão.
- **`ECONNREFUSED`:** ninguém escuta na porta.
- **`EMFILE`:** o processo tem arquivos abertos demais.

São os mesmos nomes que aparecem nos erros do Node.js.

> [!sim] Por que buffer deixa rápido
>
> Cada travessia tem um custo. Ler 1 MB de um em um byte faz um milhão de chamadas. Em blocos de 64 KB, são 16.
