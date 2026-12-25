Para o kernel, "contêiner" não existe. O que existe é um **processo comum** com três recursos aplicados:

```ramos
Contêiner
Namespaces: o que ele enxerga
cgroups: quanto ele pode usar
OverlayFS: quais arquivos ele tem
```

Por isso o processo de um contêiner aparece no `ps` do host, com outro PID.

## Os arquivos: camadas

A imagem é uma pilha de camadas **só para leitura**. Ao iniciar, o **OverlayFS** põe uma camada de escrita por cima.

- **Ler:** busca de cima para baixo.
- **Alterar:** copia o arquivo para a camada de escrita e muda a cópia.
- **Apagar o contêiner:** a camada de escrita vai junto.

Dez contêineres da mesma imagem dividem as mesmas camadas no disco. E o que precisa durar fica em um **volume**, fora delas.

## Contêiner ou máquina virtual?

| | Contêiner | Máquina virtual |
| --- | --- | --- |
| **Kernel** | O do host, compartilhado | Um próprio |
| **Início** | Milissegundos a segundos | Segundos a minutos |
| **Tamanho** | Megabytes | Gigabytes |
| **Isolamento** | Bom | Mais forte |
| **Sistema** | Linux sobre Linux | Qualquer um |

No Windows e no macOS, o Docker roda uma VM Linux pequena por trás. O kernel que os contêineres usam é o dessa VM.

> [!atencao] Um kernel para todos
>
> Uma falha no kernel afeta o host e todos os contêineres. Para rodar código de desconhecidos, use uma VM ou um isolamento extra, como gVisor ou Kata Containers.

## O PID 1 dentro do contêiner

O programa principal vira o PID 1, e isso traz duas surpresas:

- **Sinais:** o PID 1 ignora o SIGTERM se não tiver um tratamento para ele. O `docker stop` espera 10 segundos e mata.
- **Zumbis:** cabe a ele recolher os filhos órfãos, e quase nenhuma aplicação faz isso.

A solução é tratar o SIGTERM no código e usar `docker run --init`, que põe um processo pequeno cuidando dessas duas tarefas.

> [!nao] Rodar como root dentro do contêiner
>
> Sem o namespace de usuário, o root de dentro é o **mesmo** UID 0 de fora. Defina um `USER` no Dockerfile e evite o `--privileged`.
