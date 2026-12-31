> [!definicao]
>
> As **variáveis** ficam guardadas na aplicação e chegam ao programa quando ele liga, em `process.env`.

> [!analogia] O bilhete da professora
>
> Cada aluno recebe um **bilhete na entrada**. Mudou o bilhete no meio da aula? Quem já entrou está com o velho. Só na próxima entrada vem o novo.

```animacao
bilhete-da-entrada-square
```

## Já vêm prontas

| Nome | Valor |
| --- | --- |
| `PORT` | `80` |
| `HOST` | `0.0.0.0` |
| `NODE_ENV` | `production` |

## Cadastrar

```bash
squarecloud app env set WEB_URL=https://recados.exemplo.com LOG_LEVEL=info
squarecloud app env list
squarecloud app env remove LOG_LEVEL
squarecloud app restart
```

Pelo painel, o caminho é **Settings** da aplicação, na parte de variáveis. No primeiro envio, o formulário também tem esse campo.

## Várias de uma vez

```bash
squarecloud app env set --from-file .env.producao
```

O arquivo fica só no seu computador, fora do Git.

## set e replace

| Comando | As que você não citou |
| --- | --- |
| `env set` | Continuam |
| `env replace` | São **apagadas** |

## E o arquivo .env no zip?

Funciona, porque ele não é barrado, e é por isso que é perigoso. Ele fica no disco da aplicação, vai em todo backup e em todo zip que você passar para alguém. Ponha `.env` no `squarecloud.ignore` e use o comando.

> [!sim] Confira o que chegou, sem mostrar o valor
>
> `console.log("banco configurado:", Boolean(process.env.DATABASE_URL))`.

> [!nao] `env replace` com um arquivo incompleto
>
> Some a `DATABASE_URL`, e a API não liga. Prefira `set`.

> [!atencao] Front não lê daqui
>
> `VITE_` e `NEXT_PUBLIC_` entram no build, que roda no seu computador. Cadastrar na Square Cloud não muda o site.
