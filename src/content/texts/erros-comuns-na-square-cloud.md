> [!definicao]
>
> **Onde** a falha aparece diz o que olhar: no envio, na hora de ligar ou na página.

> [!analogia] A fila de dominó
>
> Caíram vinte peças. Empurrar a última de volta não adianta. Ache a **primeira** que caiu.

```animacao
fila-de-domino-square
```

## No envio

| Código | Causa | Conserto |
| --- | --- | --- |
| `MISSING_CONFIG` | O `squarecloud.app` não está na raiz do zip | Compacte os arquivos, e não a pasta |
| `INVALID_DEPENDENCY` | Falta o `package.json` ou ele está vazio | Ponha ao lado do `squarecloud.app` |
| `INSUFFICIENT_MEMORY` | `MEMORY` abaixo do mínimo ou acima do que sobra | Ajuste, ou apague o que não usa |
| `FILE_TOO_LARGE` | Zip acima de 100 MB | Tire `node_modules` e vídeos |
| `INVALID_SUBDOMAIN` | O nome já tem dono | Escolha outro |
| `INVALID_MAIN` | O arquivo não está no zip | Rodou o build? Confira o caminho |
| `INVALID_VERSION` | Um número no lugar da palavra | Use `recommended` |
| `KEEP_CALM` | Ações rápidas demais | Espere um pouco |

## No console, ao ligar

| Mensagem | Causa |
| --- | --- |
| `Cannot find module 'express'` | Fora de `dependencies`, ou a instalação falhou antes |
| `Cannot find module '/application/...'` | Arquivo ausente ou maiúscula diferente |
| `npm error code ERESOLVE` | Pacotes que não combinam entre si |
| `EADDRINUSE` | O código chama `listen` duas vezes |
| `invalid ELF header` | Uma `node_modules` do seu computador foi junto: apague em **Files** |

## Na página

| Código | Causa | Conserto |
| --- | --- | --- |
| `APP_OFFLINE` | Parada, instalando ou na porta errada | Leia `PORT` e `HOST` do ambiente |
| `APP_TIMEOUT` | Quase 2 minutos sem resposta | Procure a consulta que não termina |
| `APP_ERROR` | Caiu no meio do pedido | Leia o console daquele horário |
| `APP_NOT_FOUND` | Endereço errado ou sem `SUBDOMAIN` | Confira o nome no `squarecloud.app` |

O código também vem no cabeçalho:

```bash
curl -i https://recados-api.squareweb.app
```

## Um roteiro

**Não funciona**

```fluxo
squarecloud app status
squarecloud app logs
Suba até o primeiro erro
O programa diz em que porta ouviu?
squarecloud zip e unzip -l: foi tudo?
Conserte, commit --restart
```

> [!sim] Imprima a porta ao ligar
>
> `API ouvindo em http://0.0.0.0:80` no console tira a dúvida na hora.

> [!nao] Mudar três coisas de uma vez
>
> Você não vai saber qual resolveu, nem qual estragou outra.

> [!atencao] Servidor extra para "manter acordado"
>
> Tutoriais de bot pedem isso por causa de outras plataformas. Aqui a aplicação não dorme, e o segundo servidor só causa `EADDRINUSE`.
