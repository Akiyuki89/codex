Uma animação comum avança com o **tempo**. Aqui, ela avança com a **rolagem**: rolou metade, está na metade. Voltou, ela volta.

## scroll — quanto a página rolou

Role o quadro e observe a barra no topo:

```css-vivo altura=220
.progresso {
  position: fixed; inset: 0 0 auto; height: 8px;
  background: #7c3aed;
  transform-origin: left;
  animation: encher linear;
  animation-timeline: scroll();      /* sempre depois de animation */
}
@keyframes encher { from { scale: 0 1; } to { scale: 1 1; } }
```

```html-oculto
<div class="progresso"></div><h3>Um artigo longo</h3><p>Role para ver a barra encher.</p><p>Parágrafo dois, com um pouco mais de texto.</p><p>Parágrafo três, com um pouco mais de texto.</p><p>Parágrafo quatro, com um pouco mais de texto.</p><p>Parágrafo cinco, com um pouco mais de texto.</p><p>Fim: a barra está cheia.</p>
```

## view — a passagem do elemento

Cada cartão tem a própria linha do tempo, que começa quando ele entra na tela.

```css-vivo altura=260
.cartao {
  animation: surgir linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 35%;
}
@keyframes surgir { from { opacity: 0.1; scale: 0.8; } }
```

```html-oculto
<style>.cartao{background:#0f766e;color:#fff;border-radius:12px;padding:26px;margin:0 0 16px;font-weight:600}</style>
<p>Role para baixo.</p><div class="cartao">Um</div><div class="cartao">Dois</div><div class="cartao">Três</div><div class="cartao">Quatro</div><div class="cartao">Cinco</div><div class="cartao">Seis</div>
```

- **`entry`:** o trecho em que ele está entrando.
- **`cover`:** da primeira ponta aparecer até a última sumir.
- **`exit`:** o trecho em que está saindo.

> [!sim] Só como melhoria
>
> ```css
> @media (prefers-reduced-motion: no-preference) {
>   @supports (animation-timeline: view()) { .cartao { /* a animação */ } }
> }
> ```
>
> Fora dessas condições, o cartão aparece normalmente. Nunca deixe `opacity: 0` na regra comum.

> [!nao] Mudar a velocidade da rolagem
>
> Prender a página ou desacelerar o movimento atrapalha a leitura e causa enjoo em algumas pessoas. Anime detalhes, e não a rolagem.

## Pode usar?

Funciona em todos os navegadores principais desde outubro de 2026. O último foi o Firefox. Por ser recente, trate como enfeite.
