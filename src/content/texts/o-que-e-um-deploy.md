> [!definicao]
>
> **Deploy** é levar o seu projeto para um computador que fica ligado o dia todo e que a internet consegue encontrar. Esse computador se chama **servidor**.

> [!analogia] A receita que só você come
>
> Você faz um bolo ótimo em casa. Para vender, precisa de um **balcão na rua**, com placa, horário e alguém que atenda. A receita é a mesma. O deploy é a **mudança da cozinha para o balcão**.

```animacao
bolo-no-balcao-deploys
```

## Por que localhost não serve

Quando você roda o projeto, ele abre em `http://localhost:3000`. A palavra **localhost** quer dizer "este mesmo computador". Se você manda esse endereço para um amigo, o navegador procura o projeto **no computador do amigo**, e não acha nada.

Para outras pessoas entrarem, faltam três coisas:

| Falta | O que é |
| --- | --- |
| Um computador ligado | Se o seu notebook dorme, o site dorme junto |
| Um endereço público | Um nome como `recados.exemplo.com`, que qualquer navegador encontra |
| O cadeado (HTTPS) | A conversa entre a pessoa e o site viaja protegida |

As plataformas desta trilha entregam as três.

## O que acontece em um deploy

**A mesma ordem em quase todo lugar**

```fluxo
Enviar: o código sai do seu computador
Instalar: a plataforma baixa os pacotes do projeto
Construir: o projeto vira arquivos prontos (build)
Ligar: a versão nova começa a atender
Conferir: alguém abre o endereço e testa
```

Algumas plataformas fazem tudo quando você dá `git push`. Em outras, você constrói em casa e envia pronto. No VPS, cada passo é seu.

## Palavras que vão aparecer

| Palavra | Tradução |
| --- | --- |
| **Produção** | O ambiente que o público usa |
| **Build** | Transformar o código em arquivos prontos para servir |
| **Preview** | Uma cópia do site só para testar antes |
| **Rollback** | Voltar para a versão anterior |
| **Log** | O diário do programa: tudo o que ele escreveu na tela |
| **Variável de ambiente** | Um valor que fica fora do código, como uma senha |

> [!sim] Publique cedo
>
> Ponha no ar no primeiro dia, mesmo com uma página que diz "Oi". Os problemas de deploy aparecem quando ainda são pequenos.

> [!nao] Deixar para a véspera
>
> Um projeto que nunca saiu do seu computador costuma depender de algo que só existe nele: uma pasta, uma senha, uma versão do Node.

> [!atencao] Publicado é público
>
> No momento em que o endereço existe, robôs começam a visitar. Antes do primeiro deploy, confira se não há senha no código. O artigo de [variáveis e segredos](/conceitos/variaveis-e-segredos-no-deploy) mostra como.
