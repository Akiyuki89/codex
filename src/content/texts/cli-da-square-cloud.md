> [!definicao]
>
> A **CLI** da Square Cloud é um programa de terminal, chamado `squarecloud`, que faz o que o painel faz.

> [!analogia] O interfone do prédio
>
> Do sofá, você fala com a portaria, pede para abrir e pergunta quem chegou. Basta dizer o **número do apartamento**. A linha `ID=` é esse número.

```animacao
interfone-do-predio-square
```

## Instalar

```bash
npm install -g @squarecloud/cli@latest
```

No Linux, macOS ou WSL, também serve o instalador do site:

```bash
curl -fsSL https://cli.squarecloud.app/install | bash
```

Mandar um script da internet direto para o `bash` exige confiar no site. Na dúvida, baixe, leia e só depois rode.

## Entrar

```bash
squarecloud auth login
squarecloud auth whoami
```

## O dia a dia

| Comando | Faz |
| --- | --- |
| `squarecloud upload` | Cria uma aplicação nova com a pasta atual |
| `squarecloud commit --restart` | Atualiza a que já existe e reinicia |
| `squarecloud app list` | Lista as aplicações |
| `squarecloud app status` | Diz se está ligada e quanto usa |
| `squarecloud app logs -f` | Mostra o log ao vivo |
| `squarecloud app restart` | Reinicia |
| `squarecloud app metrics` | Processador, memória e rede do dia |

## Olhar antes de enviar

```bash
squarecloud zip
unzip -l app.zip
```

Resposta no laboratório, com a versão 3.6.1:

```text
✓ Your project was zipped to app
```

O `unzip -l` lista o conteúdo. Procure por `.env` e por pastas grandes. Depois apague o zip.

## Qual aplicação?

Dentro da pasta com `ID=` no `squarecloud.app`, nenhum comando precisa do número. Fora dela, passe:

```bash
squarecloud app logs 0123456789abcdef
squarecloud app env set LOG_LEVEL=info --app 0123456789abcdef
```

> [!sim] Peça a ajuda do próprio comando
>
> `squarecloud app env --help` mostra as opções da versão que você tem.

> [!nao] Rodar `squarecloud upload` na pasta errada
>
> Ele cria uma aplicação com o que achar. Confira com `pwd` antes.

> [!atencao] Para robô, use chave
>
> No CI não há navegador. Crie uma chave só para aquele repositório, com poucas permissões. Veja [GitHub na Square Cloud](/conceitos/github-na-square-cloud).
