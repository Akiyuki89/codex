> [!definicao]
>
> O **log** é tudo que o seu programa escreve com `console.log` e `console.error`, junto com avisos do Heroku. O **rollback** troca a versão no ar por uma anterior.

> [!analogia] A câmera da portaria
>
> Ela grava por cima quando a fita enche. Se algo aconteceu semana passada e ninguém copiou, **não há mais imagem**. E ela mostra três pessoas: o visitante, o porteiro e o morador.

```animacao
camera-da-portaria-heroku
```

## Ler

```bash
heroku logs --tail
heroku logs --num 500
heroku logs --dyno web --tail
```

Uma linha típica:

```text
2026-12-31T12:00:00+00:00 heroku[router]: at=error code=H12 desc="Request timeout" method=GET path="/recados"
2026-12-31T12:00:01+00:00 app[web.1]: Error: Connection terminated unexpectedly
```

| Começo | Quem fala |
| --- | --- |
| `heroku[router]` | A porta de entrada: recebeu o pedido e diz o que houve |
| `app[web.1]` | O seu programa |
| `heroku[web.1]` | O dyno: ligou, dormiu, caiu |

## Guardar por mais tempo

Use um add-on de log ou um **drain**, que envia cada linha para outro lugar:

```bash
heroku drains:add https://exemplo.com/entrada-de-logs
```

## Voltar

```bash
heroku releases
heroku releases:info v51
heroku rollback v51
```

Se hoje está na v52, o rollback cria a **v53**, com o pacote e as variáveis da v51. A release phase roda também.

## Voltar ou consertar?

| Situação | Faça |
| --- | --- |
| A versão nova quebrou tudo | Rollback agora, investigue depois |
| Um detalhe errado | `git revert` e novo deploy |
| A migração apagou uma coluna | Conserte para a frente: o código velho não acha a coluna |

Depois de um rollback, o Git continua com o código ruim. O próximo push publica o defeito de novo, se você não reverter lá também.

> [!sim] Escreva log com contexto
>
> `console.error("criar recado", erro.message)` ajuda. `console.log("aqui")` não.

> [!nao] Escrever senha ou corpo inteiro do pedido no log
>
> Ele vai para telas, add-ons e cópias que você não controla.

> [!atencao] Horário em UTC
>
> O log das 12:00 aconteceu às 9:00 em Brasília.
