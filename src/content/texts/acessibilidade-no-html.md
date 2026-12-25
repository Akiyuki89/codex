> [!definicao]
>
> Uma página é acessível quando **todos conseguem usá-la**: com mouse, teclado, toque, leitor de tela ou letra ampliada. A maior parte disso já vem no HTML, se você usar o elemento certo.

> [!analogia]
>
> A rampa na calçada foi feita para cadeiras de rodas, mas também serve ao carrinho de bebê, à mala e à bicicleta. Legenda, bom contraste e teclado funcionam do mesmo jeito.

## O elemento certo resolve quase tudo

Tente usar os dois só com o teclado:

```html-vivo
<button type="button">Salvar (button)</button>
<div class="falso">Salvar (div)</div>
```

```css-oculto
button, .falso { display: inline-block; padding: 8px 16px; border: 1px solid #17324d; border-radius: 8px; background: #d8f5ee; font: inherit; cursor: pointer; }
```

Eles parecem iguais. Mas o `<button>` recebe foco com Tab, responde a Enter e espaço e é anunciado como “Salvar, botão”. A `<div>` não faz nada disso.

| Você precisa de | Use |
| --- | --- |
| Uma ação | `<button>` |
| Ir para outro lugar | `<a href>` |
| Nome para o campo | `<label>` |
| Título de uma parte | `<h1>` a `<h6>` |
| Regiões da página | `<header>`, `<nav>`, `<main>`, `<footer>` |
| Descrever uma imagem | `alt` |

## Teclado e foco

- **Tab:** vai para o próximo elemento interativo, **na ordem do HTML**.
- **Shift + Tab:** volta.
- **Enter e espaço:** acionam.
- **Esc:** fecha o que está aberto.

O contorno que aparece no elemento é o **foco**. É ele que mostra onde a pessoa está.

> [!nao] Apagar o foco
>
> ```css
> *:focus { outline: none; }
> ```

> [!sim] Deixar com a sua cara
>
> ```css
> :focus-visible {
>   outline: 3px solid teal;
>   outline-offset: 2px;
> }
> ```

O atributo `tabindex="0"` coloca um elemento na ordem do Tab, e `"-1"` permite dar foco só por JavaScript. Não use números positivos: eles bagunçam a ordem.

## O teste de cinco minutos

- [ ] Largue o mouse. Dá para chegar a tudo com Tab e ver onde está o foco?
- [ ] Aumente o zoom para 200%. Algum texto some ou fica cortado?
- [ ] Esconda as imagens. O `alt` conta a mesma história?
- [ ] Olhe em preto e branco. Alguma informação dependia só da cor?
- [ ] Rode o **Lighthouse**, nas ferramentas do Chrome, ou o **axe**.
- [ ] Ouça a página: NVDA no Windows, VoiceOver no Mac e no iPhone, TalkBack no Android.

> [!atencao] Nota 100 não é página acessível
>
> As ferramentas automáticas acham só uma parte dos problemas. Elas sabem se há um `alt`, mas não se ele faz sentido.

A referência mundial são as **WCAG**, as diretrizes do W3C. No Brasil, a Lei Brasileira de Inclusão exige acessibilidade nos sites de empresas e de órgãos públicos.
