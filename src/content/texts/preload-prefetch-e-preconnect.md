> [!definicao]
>
> São **dicas** no `<head>` para o navegador se adiantar: **`preconnect`** faz a ligação com outro domínio, **`preload`** baixa algo que **esta** página vai precisar, e **`prefetch`** baixa algo para a **próxima**.

> [!analogia] O jantar com visitas
>
> **Preconnect** é ligar para a pizzaria e deixar o endereço confirmado. **Preload** é pôr a pizza no forno **agora**, porque já vão sentar. **Prefetch** é, com a cozinha sossegada, adiantar a sobremesa **de amanhã**.

```animacao
jantar-com-visitas-js
```

## Como se escrevem

```html
<link rel="preconnect" href="https://api.exemplo" crossorigin>
<link rel="preload" href="/fontes/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="/app/carrinho.js">
<link rel="prefetch" href="/pagamento.js">
```

## Por que o preload ajuda

O navegador descobre as coisas **em cadeia**: lê o HTML, que cita o CSS, que cita a fonte. A fonte só começa no terceiro passo.

```html cadeia.html
<link rel="preload" href="/avisada.css" as="style">
<link rel="stylesheet" href="/principal.css">
<h1>Sorveteria da Bia</h1>
```

```text saída
a avisada foi pedida antes da escondida? true
pedidos: 3
```

As duas estavam escondidas dentro de `principal.css`. A que tinha `preload` nem esperou o arquivo ser lido.

## Quando usar

| Dica | Bom uso | Limite |
| --- | --- | --- |
| `preconnect` | O servidor da API, de imagens | Dois ou três |
| `preload` | A fonte do título; a imagem principal posta pelo CSS | Um ou dois |
| `modulepreload` | Módulos que o principal vai importar | O bundler costuma pôr |
| `prefetch` | A tela que quase todo mundo abre em seguida | Respeite quem economiza dados |

## Abrir a próxima página antes do clique

As **Speculation Rules** vão além: preparam a **página seguinte inteira**, e ela aparece na hora. Por enquanto, nos navegadores baseados no Chromium; os outros ignoram.

```html
<script type="speculationrules">
  { "prerender": [{ "where": { "href_matches": "/produtos/*" }, "eagerness": "moderate" }] }
</script>
```

Não use em links que **fazem** algo, como sair da conta.

> [!atencao] Preload de tudo é preload de nada
>
> Cada `preload` passa na frente de outro. Dez deles fazem o CSS e a imagem principal esperarem na fila. Se o console avisar que um recurso foi pré-carregado **e não usado**, tire.
