> [!definicao]
>
> Uma página HTML é só um **arquivo de texto** com a extensão `.html`. Para criá-la, bastam um editor e um navegador.

```fluxo
Escolher um editor
Escrever o HTML
Salvar como index.html
Abrir no navegador
```

## 1. Escolha um editor

Qualquer editor de texto serve, até o Bloco de Notas. O **Visual Studio Code** é gratuito e ajuda bastante: ele colore o código, fecha as tags e aponta erros.

> [!nao] Word e Google Docs
>
> Eles salvam o arquivo com formatação própria, e não como texto puro. O navegador não vai entender.

## 2. Escreva o código

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Minha primeira página</title>
</head>
<body>
  <h1>Meu título principal</h1>
  <p>Este é um parágrafo simples.</p>
</body>
</html>
```

No VS Code, digite `!` em um arquivo `.html` vazio e aperte Tab: ele escreve uma estrutura parecida com essa. Cada linha é explicada em [Estrutura básica de um documento HTML](/conceitos/estrutura-html).

## 3. Salve o arquivo

Use o nome `index.html`. É o arquivo que os servidores entregam quando alguém abre uma pasta do site.

- Prefira nomes em letras minúsculas, sem espaços nem acentos: `sobre-nos.html`.
- Muitos servidores diferenciam maiúsculas de minúsculas: `Sobre.html` e `sobre.html` são dois arquivos.

## 4. Abra no navegador

Dê dois cliques no arquivo ou arraste-o para uma aba. O endereço começa com `file://`, porque o arquivo está no seu computador, e não na internet.

Mudou o código? **Salve e recarregue** a página com F5.

> [!sim] Use um servidor local quando o projeto crescer
>
> Com `file://`, alguns recursos não funcionam, como módulos JavaScript. A extensão **Live Server**, do VS Code, abre a página em `http://` e recarrega sozinha a cada vez que você salva.

## Espie o código de qualquer site

Aperte **F12** ou clique com o botão direito e escolha **Inspecionar**. Você vê a estrutura da página e pode mudar textos e cores ali mesmo. A mudança vale só para você e some ao recarregar.

Para os outros verem a sua página, ela precisa ser publicada em um serviço de hospedagem.
