> [!definicao]
>
> Uma **cena de fundo** é um canvas que ocupa a janela inteira, atrás do conteúdo. O conteúdo é o assunto. O 3D é o clima.

> [!analogia] A música do restaurante
>
> Na altura certa, ela deixa o jantar melhor, e quase ninguém repara. Alta demais, as pessoas **param de conversar** e pedem a conta. O fundo da página segue a mesma regra: se atrapalha a leitura, está alto demais.

```animacao
musica-do-restaurante-threejs
```

## A página

```html index.html
<meta charset="utf-8">
<style>
  body { margin: 0; color: white; background: #10131f; font-family: sans-serif; }
  canvas { position: fixed; inset: 0; z-index: -1; pointer-events: none; }
  main { max-width: 32rem; padding: 18vh 2rem; }
  .texto { background: rgb(16 19 31 / 0.6); border-radius: 12px; padding: 1.5rem; }
</style>
<main>
  <div class="texto">
    <h1>Estúdio Maré</h1>
    <p>Projetos de arquitetura para casas pequenas.</p>
    <a href="#contato" style="color: aqua">Fale com a gente</a>
  </div>
</main>
<script type="module" src="./cena.js"></script>
```

O canvas não está no HTML: o código abaixo cria e coloca na página.

```js cena.js
import * as THREE from "three";

const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 50);
camera.position.z = 8;
const renderer = new THREE.WebGLRenderer({
  alpha: true,                    // deixa ver a cor da página
  powerPreference: "low-power",   // prefere poupar bateria
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); // fundo não pede mais
renderer.domElement.setAttribute("aria-hidden", "true"); // só enfeite
document.body.append(renderer.domElement);

const forma = new THREE.IcosahedronGeometry(1, 0);
const pedras = Array.from({ length: 14 }, (_, i) => {
  const pedra = new THREE.Mesh(
    forma,
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.55 + i * 0.015, 0.5, 0.45), flatShading: true }),
  );
  pedra.position.set(Math.sin(i * 2.4) * 5, Math.cos(i * 1.7) * 3, -i * 0.6);
  pedra.scale.setScalar(0.3 + (i % 4) * 0.18);
  cena.add(pedra);
  return pedra;
});
const sol = new THREE.DirectionalLight("white", 2.5);
sol.position.set(2, 3, 4);
cena.add(sol, new THREE.AmbientLight("white", 0.5));

function ajustar() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener("resize", ajustar);
ajustar();

function desenhar(tempo) {
  pedras.forEach((pedra, i) => pedra.rotation.set(tempo * 0.0001 + i, tempo * 0.00015, 0));
  renderer.render(cena, camera);
}

const calma = matchMedia("(prefers-reduced-motion: reduce)");
function decidir() {
  if (calma.matches) {
    renderer.setAnimationLoop(null);
    desenhar(0); // um quadro parado
  } else {
    renderer.setAnimationLoop(desenhar);
  }
}
calma.addEventListener("change", decidir);
decidir();
```

Pedras azuladas giram devagar atrás de um cartão de texto. O link funciona, porque o canvas não recebe o mouse.

## As quatro linhas de CSS

| Regra | O que evita |
| --- | --- |
| `position: fixed` | O canvas rolar junto e sumir |
| `inset: 0` | Sobrar borda |
| `z-index: -1` | Tapar o texto |
| `pointer-events: none` | Roubar os cliques e a rolagem |

Se o `body` tiver uma cor de fundo e o `html` também, a cor do `body` **tapa** o canvas. Deixe a cor em um só.

## Contraste

A cena se mexe, e o texto que estava sobre o escuro de repente está sobre o claro. Teste o **pior quadro**, e não o mais bonito. Uma camada meio transparente atrás do texto, como a do exemplo, resolve em qualquer cena.

## Pesar pouco

O fundo divide a máquina com o resto da página. Três freios:

- **Densidade limitada.** Uma tela de densidade 3 tem nove vezes mais pixels que uma de densidade 1.
- **Metade dos quadros.** Movimento lento fica bom a 30 por segundo.
- **Parar fora da vista.** Se a cena só aparece no topo, desligue o laço quando o topo sair:

```js trecho
const topo = document.body.firstElementChild;
new IntersectionObserver(([entrada]) => {
  renderer.setAnimationLoop(entrada.isIntersecting ? () => renderer.render(cena, camera) : null);
}).observe(topo);
```

A aba escondida o navegador já pausa sozinho.

## Não atrasar a página

O texto deve aparecer **antes** da cena. Carregue o Three.js depois, com `import()`, quando a página já estiver pronta. Até lá, mostre um degradê de CSS parecido com as cores do fundo. A troca passa despercebida.

> [!nao] No celular, o fundo pula ao rolar
>
> A barra do navegador some e aparece, a altura da janela muda, e o canvas é redimensionado. Ignore mudanças pequenas de altura, ou use `height: 100lvh` no canvas.

> [!atencao] Pergunte se precisa ser ao vivo
>
> Um vídeo curto em repetição ou uma imagem parada dão o mesmo clima com muito menos trabalho. A cena ao vivo se paga quando reage: à rolagem, ao mouse ou à hora do dia.
