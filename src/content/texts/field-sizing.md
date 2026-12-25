Campos de formulário nascem com tamanho fixo: a `textarea` tem duas linhas, não importa o quanto você escreva. Com uma linha de CSS, ela **acompanha o texto**.

Escreva várias linhas no campo:

```css-vivo altura=190
textarea {
  field-sizing: content;
  min-height: 2lh;
  max-height: 6lh;     /* depois disso, aparece a rolagem */
  width: 100%;
}
```

```html-vivo
<label for="recado">Recado</label>
<textarea id="recado">Digite mais linhas aqui.</textarea>
```

```css-oculto
textarea { font: inherit; box-sizing: border-box; padding: 8px; }
```

## Também em input e select

No `<select>`, a largura passa a ser a da opção escolhida, e não a da maior delas.

```css
input, select {
  field-sizing: content;
  min-width: 8ch;      /* um campo vazio não pode sumir */
  max-width: 100%;
}
```

> [!atencao] Sempre com limites
>
> Sem `min-width`, um campo vazio fica minúsculo. Sem `max-width`, um texto longo empurra a página para o lado.

## Pode usar?

Sim: funciona em todos os navegadores principais desde junho de 2026. Em versões antigas, a propriedade é ignorada e o campo fica com o tamanho de sempre, sem quebrar nada.
