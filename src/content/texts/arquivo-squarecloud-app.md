> [!definicao]
>
> O **squarecloud.app** é um arquivo de texto que a Square Cloud lê antes de ligar o seu projeto.

> [!analogia] A etiqueta da mala
>
> Nome, destino, "este lado para cima". Sem etiqueta, a mala **nem embarca**. Com a etiqueta dentro da mala, ninguém lê.

```animacao
etiqueta-da-mala-square
```

## Exemplo comentado

```properties squarecloud.app
MAIN=index.js
MEMORY=512
VERSION=recommended
DISPLAY_NAME=Recados API
DESCRIPTION=API do mural de recados
SUBDOMAIN=recados-api
AUTORESTART=true
```

| Linha | Significa |
| --- | --- |
| `MAIN` | O arquivo que liga o programa |
| `MEMORY` | Memória reservada, em MB |
| `VERSION` | `recommended` ou `latest`, a versão da linguagem |
| `DISPLAY_NAME` | Nome no painel: até 32 letras, sem acento |
| `SUBDOMAIN` | O começo do endereço: `recados-api.squareweb.app` |
| `AUTORESTART` | Religa se o programa cair |
| `START` | Comando para ligar, quando `MAIN` não basta |
| `RUNTIME` | A linguagem, quando não há `MAIN` |

## Quando usar START

Para programas que ligam por comando, e não por arquivo:

```properties squarecloud.app
RUNTIME=nodejs
START=npm run start
MEMORY=1024
VERSION=recommended
DISPLAY_NAME=Recados Web
SUBDOMAIN=recados-web
AUTORESTART=true
```

## Regras que derrubam o envio

| Errado | Certo |
| --- | --- |
| `MEMORY = 512` | `MEMORY=512` |
| `VERSION=24` | `VERSION=recommended` |
| `DISPLAY_NAME=Olá, João` | `DISPLAY_NAME=Ola Joao` |
| Arquivo em `projeto/api/` dentro do zip | Arquivo na raiz do zip |

## A linha ID

Depois do primeiro envio, a CLI escreve uma linha `ID=...` no arquivo. É ela que diz às próximas atualizações **qual** aplicação mudar. Guarde no Git: não é segredo.

> [!sim] Escolha o subdomínio com o seu nome
>
> `recados-api-ana` tem mais chance de estar livre do que `api`.

> [!nao] Esquecer o `SUBDOMAIN` e tentar pôr depois
>
> A aplicação nasce sem endereço, e não dá para virar site. Envie de novo, como aplicação nova.

> [!atencao] Bot não leva `SUBDOMAIN`
>
> Ele não recebe visitas: ele se conecta ao Discord. Sem subdomínio, também não precisa abrir porta.
