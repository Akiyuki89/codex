> [!definicao]
>
> Na **câmera guiada pela rolagem**, a posição da página controla a posição da câmera. No topo, ela está no começo do trilho. No fim da página, no fim. Rolar para cima volta a cena.

> [!analogia] O livrinho de folhear
>
> Desenhos quase iguais no canto das páginas. Passe o dedão, e o boneco corre. Devagar, ele anda devagar. Volte, e ele corre **de costas**. Nenhum relógio participa: quem marca o tempo é o **seu dedo**.

```animacao
livrinho-de-folhear-threejs
```

## A página

```html index.html
<meta charset="utf-8">
<style>
  body { margin: 0; font-family: sans-serif; color: white; }
  canvas { position: fixed; inset: 0; z-index: -1; }
  section { min-height: 100vh; display: grid; align-content: center; padding: 0 8vw; }
</style>
<section><h1>O relógio</h1></section>
<section><h2>A caixa</h2></section>
<section><h2>O mecanismo</h2></section>
<script type="module" src="./cena.js"></script>
```

O canvas fica **parado** atrás de tudo, com `position: fixed`. As seções passam por cima, com texto comum, que o buscador lê e o leitor de tela anuncia.

## A cena

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

controles.dispose(); // devolve a rodinha para a página
controles.enabled = false;

const relogio = new THREE.Group();
const caixa = new THREE.Mesh(
  new THREE.TorusGeometry(1, 0.15, 24, 96),
  new THREE.MeshStandardMaterial({ color: "goldenrod" }),
);
relogio.add(caixa);
for (let i = 0; i < 12; i++) {
  const marca = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.2, 0.06),
    new THREE.MeshStandardMaterial({ color: "white" }),
  );
  marca.position.set(Math.sin(i * Math.PI / 6) * 0.75, Math.cos(i * Math.PI / 6) * 0.75, 0);
  marca.rotation.z = -i * Math.PI / 6;
  relogio.add(marca);
}
cena.add(relogio);

const trilho = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 5),
  new THREE.Vector3(2.5, 1, 2.5),
  new THREE.Vector3(0.3, 0.3, 1.4),
]);

function progresso() {
  const total = document.documentElement.scrollHeight - innerHeight;
  return total > 0 ? THREE.MathUtils.clamp(scrollY / total, 0, 1) : 0;
}

let atual = progresso();
aCadaQuadro((segundos, delta) => {
  atual = THREE.MathUtils.damp(atual, progresso(), 5, delta); // vai atrás, sem saltos
  trilho.getPointAt(atual, camera.position);
  camera.lookAt(0, 0, 0);
});
```

No topo da página, aparece um mostrador dourado de frente. Ao rolar, a câmera vai para o lado e termina bem perto das marcas.

## Por que amortecer

A rodinha não rola: ela **pula** de cem em cem pixels. Sem o `damp`, a câmera dá os mesmos pulos.

```js rodinha.js
const damp = (de, para, forca, dt) => de + (para - de) * (1 - Math.exp(-forca * dt));
let atual = 0;
const linha = [];
for (let quadro = 1; quadro <= 30; quadro++) {
  atual = damp(atual, 0.1, 5, 1 / 60); // um clique da rodinha: a página foi a 10%
  if (quadro % 6 === 0) linha.push((atual * 100).toFixed(1) + "%");
}
console.log("a cada décimo de segundo:", linha.join("  "));
```

```bash
node rodinha.js
```

```text saída
a cada décimo de segundo: 3.9%  6.3%  7.8%  8.6%  9.2%
```

A página pulou de uma vez, e a câmera chegou lá deslizando.

## Seções de tamanhos diferentes

Com a conta da página inteira, o destaque "O mecanismo" pode chegar antes do texto dele. Para amarrar a cada seção, meça **a seção**:

```js trecho
const secoes = [...document.querySelectorAll("section")];
function parada() {
  const meio = innerHeight / 2;
  return secoes.findIndex((s) => {
    const { top, bottom } = s.getBoundingClientRect();
    return top <= meio && bottom > meio;
  });
}
```

Cada número escolhe uma posição de câmera, e o `damp` faz a passagem. Para marcar começo e fim com precisão, a biblioteca GSAP tem um recurso feito para isso, explicado em [animar com a rolagem](/conceitos/animar-com-rolagem-no-threejs).

## Cuidados

- **Não tome a rolagem.** Trocar a rolagem do navegador por uma sua quebra o teclado, o toque e a busca na página. Só leia o `scrollY`.
- **Respeite quem pede menos movimento.** Nesse caso, mostre uma imagem parada por seção. Veja [como detectar](/conceitos/menos-movimento-no-3d).
- **Desenhe só quando muda.** Se `atual` quase não se moveu, pule o `render`. A pessoa passa a maior parte do tempo lendo.
- **Texto legível.** Uma camada escura e meio transparente atrás das letras resolve quase todo fundo 3D.

> [!nao] A página não rola em cima da cena
>
> O `OrbitControls` ainda está ligado e segura a rodinha e o dedo. Chame `controles.dispose()`.

> [!atencao] Comece pelo texto
>
> Escreva a página inteira sem 3D. Se ela já conta a história, a câmera vira um reforço. Se só faz sentido com a cena, quem não consegue vê-la fica sem nada.
