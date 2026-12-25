> [!definicao]
>
> Toda chamada gRPC termina com um **código**. `OK` é 0, e os outros 16 dizem **que tipo** de problema houve.

> [!analogia] As respostas do balcão
>
> "O formulário está **errado**." "O formulário está certo, mas **a loja já fechou**." "O sistema **caiu**, volte em um minuto." São três recusas, e você faz algo diferente em cada uma.

## Os que você mais usa

| Código | Quando | O cliente deve |
| --- | --- | --- |
| `INVALID_ARGUMENT` | Dado inválido, em qualquer momento | Corrigir |
| `NOT_FOUND` | Não existe | Parar |
| `ALREADY_EXISTS` | Já foi criado | Usar o existente |
| `FAILED_PRECONDITION` | O estado não permite | Mudar o estado antes |
| `ABORTED` | Conflito com outra operação | Recomeçar do início |
| `UNAUTHENTICATED` | Não sei quem é você | Entrar de novo |
| `PERMISSION_DENIED` | Sei, e você não pode | Parar |
| `RESOURCE_EXHAUSTED` | Passou da cota ou do tamanho | Esperar ou reduzir |
| `UNAVAILABLE` | Fora do ar agora | **Repetir com espera** |
| `DEADLINE_EXCEEDED` | Não deu tempo | Repetir, se for seguro |
| `INTERNAL` | Bug no servidor | Avisar a equipe |

Os outros são `CANCELLED`, `UNKNOWN`, `OUT_OF_RANGE`, `UNIMPLEMENTED` e `DATA_LOSS`.

## Os três que confundem

Cancelar um pedido:

| Situação | Código |
| --- | --- |
| O id veio vazio | `INVALID_ARGUMENT` |
| O pedido já foi entregue | `FAILED_PRECONDITION` |
| Alguém alterou o pedido no mesmo instante | `ABORTED` |

## De gRPC para HTTP

| gRPC | HTTP |
| --- | --- |
| `INVALID_ARGUMENT`, `FAILED_PRECONDITION` | 400 |
| `UNAUTHENTICATED` | 401 |
| `PERMISSION_DENIED` | 403 |
| `NOT_FOUND` | 404 |
| `ALREADY_EXISTS`, `ABORTED` | 409 |
| `RESOURCE_EXHAUSTED` | 429 |
| `INTERNAL`, `UNKNOWN` | 500 |
| `UNAVAILABLE` | 503 |
| `DEADLINE_EXCEEDED` | 504 |

> [!nao] Exceção sem tratar
>
> No Node, há dois finais ruins. Em um método comum, o cliente recebe `UNKNOWN: Unknown error`. Em um método `async`, a promise rejeitada fica **sem ninguém**: o cliente espera até o prazo, e o Node, por padrão, **encerra o processo**. Ponha `try/catch` em todo método, ou envolva todos com uma função só.
