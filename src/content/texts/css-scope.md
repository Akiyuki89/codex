`.cartao img` pega **todas** as imagens dentro do cartão, até as de outro componente que estiver lá dentro. O `@scope` permite dizer **onde parar**.

```css-vivo
@scope (.cartao) to (.conteudo) {
  p { color: #0f766e; font-weight: bold; }
}
```

```html-vivo
<div class="cartao">
  <p>Dentro do escopo.</p>
  <div class="conteudo">
    <p>Depois do limite: nada muda.</p>
  </div>
</div>
```

- **`(.cartao)`:** onde o escopo começa.
- **`to (.conteudo)`:** onde ele termina. É opcional, e o próprio limite já fica de fora.
- **`:scope`:** dentro do bloco, é o elemento inicial.

## O mais próximo vence

Com temas aninhados, as regras têm o mesmo peso e, sem escopo, venceria a última do arquivo. Com `@scope`, vence o tema **mais perto** do elemento.

```css-vivo
@scope (.claro)  { p { background: #fff; color: #111; } }
@scope (.escuro) { p { background: #1e293b; color: #fff; } }
```

```html-vivo
<div class="escuro">
  <p>Tema escuro</p>
  <div class="claro">
    <p>Tema claro dentro do escuro</p>
    <div class="escuro"><p>Escuro de novo</p></div>
  </div>
</div>
```

```css-oculto
p { padding: 8px 12px; margin: 6px; border: 1px solid #94a3b8; }
```

> [!atencao] O escopo não é uma parede
>
> Ele limita quem as **suas** regras alcançam. Estilos de fora continuam entrando, e a herança também passa. Para isolar de verdade, só com Shadow DOM.

## Pode usar?

Sim: funciona em todos os navegadores principais desde março de 2026. Em versões antigas, o bloco inteiro é ignorado. Se o seu público usa navegadores antigos, [CSS Modules](/conceitos/css-modules-no-react) resolve o mesmo problema.
