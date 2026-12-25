> [!definicao]
>
> **Mixin** é um bloco de estilos reutilizável. Pode conter propriedades, seletores e parâmetros.

> [!analogia] O carimbo
>
> Você faz o carimbo uma vez (`@mixin`) e bate onde precisar (`@include`). Alguns têm um espaço para mudar a data: são os parâmetros. Cada batida deixa **uma marca nova** no papel.

```animacao
sass-mixin-carimbo
```

## Criar e usar

```scss-vivo
@use "sass:color";

@mixin botao($fundo, $texto: white) {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  background: $fundo;
  color: $texto;

  &:hover {
    background: color.adjust($fundo, $lightness: -10%, $space: hsl);
  }
}

.salvar { @include botao(#0b7a5b); }
.excluir { @include botao(#b3261e); }
```
```css-vivo
.salvar {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;
}
.salvar:hover {
  background: rgb(2.6595901519%, 29.4972725932%, 22.0020639835%);
}

.excluir {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  background: #b3261e;
  color: white;
}
.excluir:hover {
  background: rgb(53.0668918285%, 11.265597148%, 8.8938924852%);
}
```
```html-vivo
<button class="salvar">Salvar</button>
<button class="excluir">Excluir</button>
```

> [!atencao] Viu `darken()` por aí?
>
> Muitos exemplos escrevem `darken($fundo, 10%)`. Essa função **foi removida no Sass 2**, e não há erro: o texto vai para o CSS, e o navegador ignora a linha. O equivalente é `color.adjust(...)`, como acima.

## Sem parâmetros também vale

```scss
@mixin centralizar {
  display: flex;
  justify-content: center;
  align-items: center;
}

.vazio { @include centralizar; }
```
```css
.vazio {
  display: flex;
  justify-content: center;
  align-items: center;
}
```

> [!sim] Bons mixins
>
> - Um padrão que varia: botões, media queries, truncar texto
> - Algo fácil de errar escrevendo à mão, como o foco acessível

> [!nao] Mixins que atrapalham
>
> - `@mixin flex { display: flex; }`: troca uma linha por outra
> - Mixin com oito parâmetros: ninguém lembra a ordem
