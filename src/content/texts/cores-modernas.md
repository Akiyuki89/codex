## OKLCH — mais previsível que o HSL

- **L, luminosidade:** de 0 (preto) a 1 (branco).
- **C, croma:** a intensidade da cor. 0 é cinza, e perto de 0.3 é bem vivo.
- **H, matiz:** o ângulo da cor, de 0 a 360.

No HSL, amarelo e azul com a mesma luminosidade parecem ter brilhos muito diferentes. No OKLCH, o mesmo L parece **mesmo** igual aos olhos.

```css-vivo
.h1 { background: hsl(60 100% 50%); }
.h2 { background: hsl(240 100% 50%); }
.o1 { background: oklch(0.7 0.13 100); }
.o2 { background: oklch(0.7 0.13 260); }
```

```html-oculto
<style>.g{display:grid;grid-template-columns:1fr 1fr;gap:6px}.g div{padding:14px;border-radius:8px;font-weight:700;color:#111}</style>
<div class="g"><div class="h1">HSL 50%</div><div class="h2">HSL 50%</div><div class="o1">OKLCH 0.7</div><div class="o2">OKLCH 0.7</div></div>
```

O texto preto é legível nas duas cores do OKLCH, mas some no azul do HSL.

## color-mix — misturar

```css-vivo
:root   { --marca: #0f766e; }
.clara  { background: color-mix(in oklch, var(--marca) 25%, white); }
.base   { background: var(--marca); color: white; }
.escura { background: color-mix(in oklch, var(--marca), black 35%); color: white; }
.vidro  { background: color-mix(in srgb, var(--marca) 30%, transparent); }
```

```html-oculto
<style>.f{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.f div{padding:16px 6px;text-align:center;border-radius:8px;font-size:14px}</style>
<div class="f"><div class="clara">clara</div><div class="base">base</div><div class="escura">escura</div><div class="vidro">vidro</div></div>
```

Mude só `--marca`, e os quatro tons acompanham.

## Cores relativas

Com `from`, você parte de uma cor e reescreve os canais que quiser.

```css
.botao:hover { background: oklch(from var(--marca) calc(l - 0.08) c h); }
.fundo       { background: oklch(from var(--marca) l c h / 15%); }
```

Lê-se: “pegue a marca, tire um pouco da luminosidade, mantenha o resto”.

> [!atencao] Nem toda cor existe na tela
>
> Croma alto pode sair do que o monitor mostra. O navegador escolhe a mais próxima, então confira o resultado.

## Pode usar?

`oklch()` e `color-mix()` funcionam em todos os navegadores principais desde 2023. As cores relativas, desde setembro de 2024.
