```bash
docker ps -a
# STATUS: Exited (137) 2 minutes ago

docker inspect -f '{{.State.ExitCode}} oom={{.State.OOMKilled}}' api
```

| Código | Quem falhou | Comum quando |
| --- | --- | --- |
| **0** | Ninguém | O programa terminou |
| **1** | A aplicação | Exceção não tratada, variável faltando |
| **125** | O Docker | Opção errada, nome já em uso, porta ocupada |
| **126** | O comando existe, mas não executa | Falta `chmod +x` |
| **127** | O comando não existe | Nome errado, ou não está na imagem |
| **137** | SIGKILL (128 + 9) | Falta de memória, `docker kill` ou `stop` que passou do tempo |
| **139** | SIGSEGV (128 + 11) | Falha em código nativo |
| **143** | SIGTERM (128 + 15) | `docker stop` em quem não trata o sinal |

> [!dominio]
>
> Acima de 128, tire 128: o que sobra é o número do **sinal**.

## 137: memória ou não?

```ramos
Exited (137)
OOMKilled true: passou do limite de memória
OOMKilled false: alguém mandou SIGKILL
```

> [!atencao] 137 sozinho não prova nada
>
> Um `docker stop` que esperou 10 segundos à toa também termina em 137. Olhe o `OOMKilled` antes de sair aumentando a memória.

> [!atencao] `no such file or directory` em um script que existe
>
> O script foi salvo com fim de linha do Windows. O sistema procura um `/bin/sh\r`, que não existe. Salve com `LF` e veja [Finais de linha](/conceitos/finais-de-linha).
