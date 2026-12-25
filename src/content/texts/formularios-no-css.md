## Campos de texto

```css-vivo
input, textarea, select {
  font: inherit;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #64748b;
  border-radius: 8px;
}
input:focus-visible { outline: 3px solid #5eead4; border-color: #0f766e; }
input:user-invalid  { border-color: #b91c1c; }
input:user-invalid + .erro { display: block; }
```

```html-vivo
<label for="email">E-mail</label>
<input id="email" type="email" required placeholder="voce@exemplo.com">
<p class="erro">Digite um e-mail válido.</p>
```

```css-oculto
* { box-sizing: border-box; } .erro { display: none; color: #b91c1c; margin: 4px 0; }
```

Digite algo incompleto e saia do campo. O `:invalid` marcaria o erro **antes** de a pessoa começar. O `:user-invalid` espera.

## Caixas e rádios — o jeito fácil

```css-vivo
.tema { accent-color: #7c3aed; }
```

```html-vivo
<div class="tema">
  <label><input type="checkbox" checked> Receber novidades</label><br>
  <label><input type="radio" name="r" checked> Mensal</label><br>
  <input type="range" aria-label="Volume">
</div>
```

O navegador ainda cuida do contraste do sinal de marcado.

## Caixa desenhada por você

`appearance: none` tira o visual do sistema, mas o campo **continua lá**: recebe foco, teclado e leitor de tela.

```css-vivo
.caixa {
  appearance: none;
  width: 24px; height: 24px;
  border: 2px solid #0f766e; border-radius: 6px;
  display: inline-grid; place-content: center;
}
.caixa:checked { background: #0f766e; }
.caixa:checked::before { content: "✓"; color: white; font-weight: bold; }
.caixa:focus-visible { outline: 3px solid #7c3aed; outline-offset: 2px; }
```

```html-vivo
<label><input type="checkbox" class="caixa" checked> Aceito os termos</label>
```

```css-oculto
label { display: flex; align-items: center; gap: 10px; }
```

> [!nao] Esconder o campo com display: none
>
> A receita antiga escondia o `<input>` e desenhava um `<span>`. Assim, o campo sai da ordem do Tab, e quem usa teclado não consegue marcar.

## Botão de arquivo

```css-vivo
input::file-selector-button {
  font: inherit; margin-right: 12px; padding: 8px 14px;
  border: 0; border-radius: 8px; background: #0f766e; color: white;
}
```

```html-vivo
<input type="file" aria-label="Foto do perfil">
```

## E o select?

A caixa fechada aceita estilo em qualquer navegador. A **lista aberta** só pode ser personalizada com `appearance: base-select`, que ainda não funciona no Firefox. Onde não há suporte, aparece a lista comum do sistema, que continua funcionando.
