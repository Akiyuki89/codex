```bash
kubectl logs POD --previous
kubectl get pod POD -o jsonpath='{.status.containerStatuses[0].lastState.terminated}'
```

> [!analogia]
>
> É o carro que liga e morre. Girar a chave mais dez vezes não ajuda: olhe **o painel no instante em que apaga**.

## O código de saída

| Código | Quer dizer | Olhe |
| --- | --- | --- |
| **0** | Terminou bem | O comando não fica rodando: talvez seja um Job |
| **1** | Erro da aplicação | O log: variável faltando, banco fora |
| **126** | Sem permissão para executar | `chmod +x`, ou o usuário |
| **127** | O shell não achou o comando | O script de início |
| **128**, `StartError` | O executável não existe na imagem | `command` errado |
| **137** | Morto à força | [Memória](/conceitos/oomkilled-e-evicted), ou liveness |
| **139** | Falha de segmentação | Biblioteca nativa, `musl` ou `glibc` |
| **143** | Recebeu SIGTERM | Alguém mandou parar: veja a liveness |

## O log está vazio

- Morreu antes de escrever: comando errado, arquivo que não existe.
- `exec format error`: imagem de **outro processador**, como ARM em x86.
- A aplicação escreve em arquivo, e não no `stdout`.

## Entrar para olhar

Ele cai antes de você entrar? Troque o comando em uma cópia:

```bash
kubectl debug POD -it --copy-to=teste --container=api -- sh
```

> [!atencao] A liveness é a culpada?
>
> Os eventos mostram `Liveness probe failed` e `Killing`, e o log está normal. A aplicação só demora para ligar: use uma `startupProbe`.
