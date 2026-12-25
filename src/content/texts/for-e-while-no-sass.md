> [!analogia] A máquina de etiquetas
>
> Você ajusta "de 1 até 12" e aperta o botão. Saem doze etiquetas iguais, só com o número diferente. Se digitar 1200, também sai: a máquina não pergunta se você vai usar.

```animacao
sass-laco-for
```

## `@for`

```scss-vivo
@for $i from 1 through 3 {
  .barra-#{$i} {
    width: 80px * $i;
  }
}
```
```css-vivo
.barra-1 {
  width: 80px;
}

.barra-2 {
  width: 160px;
}

.barra-3 {
  width: 240px;
}
```
```html-vivo
<div class="barra-1">1</div>
<div class="barra-2">2</div>
<div class="barra-3">3</div>
```

```css-oculto
div { margin: 6px 0; padding: 4px 10px; background: #0b7a5b; color: white; border-radius: 6px; }
```

| Escrita | Voltas |
| --- | --- |
| `from 1 through 3` | 1, 2, 3 |
| `from 1 to 3` | 1, 2 |
| `from 3 through 1` | 3, 2, 1 |

## Um uso de verdade: entrada em seletores-e-cascata

```scss
@for $i from 1 through 4 {
  .item:nth-child(#{$i}) {
    animation-delay: $i * 60ms;
  }
}
```
```css
.item:nth-child(1) {
  animation-delay: 60ms;
}

.item:nth-child(2) {
  animation-delay: 120ms;
}

.item:nth-child(3) {
  animation-delay: 180ms;
}

.item:nth-child(4) {
  animation-delay: 240ms;
}
```

## `@while`

Repete enquanto a condição for verdadeira. É raro, e serve quando o passo não é de um em um:

```scss
$tamanho: 64px;

@while $tamanho >= 16px {
  .icone-#{calc($tamanho / 1px)} { width: $tamanho; }
  $tamanho: calc($tamanho / 2);
}
```
```css
.icone-64 {
  width: 64px;
}

.icone-32 {
  width: 32px;
}

.icone-16 {
  width: 16px;
}
```

> [!nao] Esqueceu de mudar a variável
>
> Sem a última linha, a condição nunca fica falsa, e a compilação não termina.

> [!atencao] Cuidado com a multiplicação
>
> Um laço de 12 colunas dentro de outro de 5 telas dá 60 classes. Com 4 variações, 240. Olhe o tamanho do CSS gerado.
