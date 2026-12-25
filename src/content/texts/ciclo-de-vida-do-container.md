```animacao
vida-do-container
```

| Estado | O que quer dizer |
| --- | --- |
| `created` | Existe, mas nunca iniciou |
| `running` | O processo principal está vivo |
| `paused` | Congelado, ainda na memória |
| `restarting` | Morreu e está voltando |
| `exited` | O processo terminou |
| `dead` | A remoção falhou no meio. Raro |

## O que cada ação guarda

| | Memória | Arquivos do container | Volume |
| --- | --- | --- | --- |
| `pause` | Fica | Fica | Fica |
| `stop` | Perde | Fica | Fica |
| `rm` | Perde | **Perde** | Fica |

> [!dominio]
>
> **Rodando não quer dizer funcionando.** O estado só conta que o processo existe. Se ele responde, quem diz é o [healthcheck](/conceitos/healthcheck-no-docker).

## Container descartável

Em produção, containers são recriados o tempo todo: deploy, falha, troca de máquina. A aplicação precisa aguentar.

- **Inicia sozinha:** nada de passo manual depois de subir.
- **Pode iniciar duas vezes:** preparar o ambiente de novo não estraga nada.
- **Não guarda estado:** sessão no Redis, arquivo no storage, dado no banco.
- **Para com educação:** trata o SIGTERM.

> [!sim] O teste
>
> `docker rm -f api` e crie de novo. Se algo se perdeu, estava no lugar errado.
