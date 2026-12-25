> [!definicao]
>
> `<script>` coloca JavaScript na página. Os atributos `defer`, `async` e `type="module"` definem **quando** ele roda.

```animacao
script-que-bloqueia
```

## As quatro formas

```html
<script src="app.js"></script>                 <!-- para tudo -->
<script src="app.js" defer></script>           <!-- no final, em ordem -->
<script src="medicao.js" async></script>       <!-- quando chegar -->
<script src="app.js" type="module"></script>   <!-- módulo: como defer -->
```

| | Trava o HTML | Quando roda | Mantém a ordem |
| --- | --- | --- | --- |
| Sem atributo | **sim** | Na hora | sim |
| `defer` | não | Depois do HTML pronto | sim |
| `async` | só enquanto roda | Assim que baixar | não |
| `type="module"` | não | Depois do HTML pronto | sim |

> [!sim] Na dúvida
>
> Coloque no `<head>` com `defer`. Ele começa a baixar cedo e, quando roda, todos os elementos já existem.

> [!nao] “Cannot read properties of null”
>
> É o erro de quem busca um elemento antes de ele existir. O script rodou no `<head>`, sem `defer`, e o `<body>` ainda não tinha sido lido.

`defer` e `async` só valem para arquivos com `src`. Em código escrito dentro da tag, são ignorados.

## noscript

O conteúdo de `<noscript>` aparece só quando o JavaScript está desligado:

```html
<noscript>Ative o JavaScript para usar o mapa.</noscript>
```

## Avisar o navegador com antecedência

Algumas tags `<link>` adiantam o trabalho de rede:

```html
<link rel="preconnect" href="https://fontes.exemplo.com">
<link rel="preload" href="/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="/js/app.js">
```

- **`preconnect`:** abre a conexão com outro domínio antes de precisar dele.
- **`preload`:** baixa já um arquivo que só seria descoberto mais tarde, como uma fonte.
- **`modulepreload`:** faz o mesmo com um módulo JavaScript.

> [!atencao] Prioridade para tudo é prioridade para nada
>
> Cada `preload` disputa a rede com o resto. Use em um ou dois arquivos que atrasam a primeira tela.

Se o arquivo vem de outro site, o atributo `integrity` guarda o hash esperado: se alguém alterar o arquivo, o navegador se recusa a rodar.
