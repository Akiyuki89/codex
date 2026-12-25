`1lh` é a altura de **uma linha de texto** do elemento, já com o `line-height`. O `rlh` é igual, mas usa a linha do `<html>`.

Antes, era preciso repetir a conta: `font-size` × `line-height`. Se um dos dois mudasse, a conta quebrava.

## Altura contada em linhas

```css-vivo
.recado {
  line-height: 1.5;
  height: 3lh;         /* exatamente 3 linhas */
  overflow: auto;
  background: #fff3c4;
}
```

```html-oculto
<div class="recado" tabindex="0">Linha um<br>Linha dois<br>Linha três<br>Linha quatro, só rolando</div>
```

## Ícone alinhado à primeira linha

O ícone ganha a altura de uma linha, então fica no lugar certo mesmo quando o texto quebra.

```css-vivo
.aviso  { display: flex; gap: 8px; max-width: 260px; line-height: 1.6; }
.icone  { flex: none; height: 1lh; display: grid; place-items: center; }
```

```html-vivo
<p class="aviso">
  <span class="icone">⚠️</span>
  Seu plano vence amanhã. Renove para não perder os arquivos.
</p>
```

## Espaço entre parágrafos

`p { margin-block: 1lh; }` deixa uma linha em branco entre eles, seja qual for o tamanho da fonte.

As duas unidades funcionam em todos os navegadores principais desde 2023.
