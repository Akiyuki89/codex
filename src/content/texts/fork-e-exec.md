No Linux, criar um processo tem **dois passos**. Primeiro, o processo atual se copia. Depois, a cópia troca de programa.

```animacao
fork-e-exec
```

- **`fork`:** cria um filho quase idêntico. No Linux, por baixo, é a chamada `clone`.
- **`exec`:** substitui o programa do processo atual por outro. O PID **continua o mesmo**.
- **`wait`:** o pai espera o filho e lê o código de saída.

É isso que o shell faz a cada comando seu:

```fluxo
Você digita ls
Bash faz fork: nasce um filho, cópia do Bash
O filho faz exec: vira o ls
ls termina: devolve o código 0
Bash faz wait: lê o código e mostra o prompt
```

## Copiar tudo não é caro?

Não, por causa do ***copy-on-write***. Pai e filho começam dividindo as mesmas páginas de memória. O kernel só copia uma página quando um dos dois **escreve** nela.

O Redis usa isso para salvar um snapshot: o filho grava a cópia no disco enquanto o pai continua atendendo.

## O que o filho herda

- Variáveis de ambiente.
- Pasta atual e usuário.
- **Arquivos abertos**, e é assim que o pipe e o redirecionamento funcionam: o shell ajusta a entrada e a saída entre o `fork` e o `exec`.

O que o filho muda **não volta** para o pai. Por isso um script não consegue mudar a pasta nem as variáveis do seu terminal, a não ser com `source`. E é por isso que o `cd` é um comando interno do shell.

## exec no shell

```bash entrypoint.sh
#!/bin/sh
set -e
./migrar.sh
exec node server.js
```

> [!sim] O exec no entrypoint do Docker
>
> Sem ele, o shell fica como PID 1 e não repassa o SIGTERM. O `docker stop` espera 10 segundos e mata tudo. Com `exec`, o Node ocupa o lugar do shell e recebe o sinal.
