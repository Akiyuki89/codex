> [!definicao]
>
> O **ScrollTrigger** é um complemento do GSAP. Ele liga uma linha do tempo a um **trecho da página**: quando a seção entra, a animação começa. Quando ela sai, a animação está no fim.

> [!analogia] A caixinha de música
>
> A melodia inteira está nos pinos do cilindro. Nada toca sozinho: é a **manivela**. Devagar, a música vai devagar. Parou, silêncio. Girou ao contrário, a melodia **volta**. A mão manda no tempo, e a ordem das notas já estava escrita.

```animacao
caixinha-de-musica-threejs
```

## Desmontar ao rolar

Na [câmera guiada pela rolagem](/conceitos/camera-guiada-pela-rolagem), uma conta à mão levava a página toda a um número. Aqui, cada seção tem o seu trecho:

```html index.html
<meta charset="utf-8">
<style>
  body { margin: 0; font-family: sans-serif; color: white; }
  canvas { position: fixed; inset: 0; z-index: -1; }
  section { height: 100vh; padding: 12vh 8vw; box-sizing: border-box; }
  #desmontar { height: 200vh; }
</style>
<section><h1>Por dentro da lanterna</h1></section>
<section id="desmontar"><h2>Cada peça se solta</h2></section>
<section id="cor"><h2>E vem em azul</h2></section>
<script type="module" src="./cena.js"></script>
```

A seção do meio é mais alta. Altura aqui é **tempo**: quanto mais alta, mais a pessoa rola até o movimento terminar.

```js cena.js
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger.js";
import { cena, camera, controles } from "./palco.js";

gsap.registerPlugin(ScrollTrigger);
controles.dispose(); // a rolagem é da página
controles.enabled = false;

const pintura = new THREE.MeshStandardMaterial({ color: "crimson", roughness: 0.4 });
const metal = new THREE.MeshStandardMaterial({ color: "silver", roughness: 0.3 });
const peca = (raioA, raioB, altura, x, material) => {
  const malha = new THREE.Mesh(new THREE.CylinderGeometry(raioA, raioB, altura, 48).rotateZ(-Math.PI / 2), material);
  malha.position.x = x;
  lanterna.add(malha);
  return malha;
};
const lanterna = new THREE.Group();
const corpo = peca(0.35, 0.35, 2, 0, pintura);
const cabeca = peca(0.6, 0.35, 0.6, 1.3, metal);
const vidro = peca(0.55, 0.55, 0.06, 1.62, new THREE.MeshStandardMaterial({ color: "lightyellow", emissive: "#665500" }));
const fundo = peca(0.36, 0.36, 0.2, -1.1, metal);
cena.add(lanterna);
camera.position.set(0, 0.5, 7);
camera.lookAt(0, 0, 0);

const desmontar = gsap.timeline({
  scrollTrigger: {
    trigger: "#desmontar",
    start: "top bottom",    // o topo da seção tocou o fim da janela
    end: "bottom bottom",   // o fim da seção chegou ao fim da janela
    scrub: 0.5,             // segue a rolagem com meio segundo de atraso
  },
});
desmontar
  .to(lanterna.rotation, { y: -0.6, z: 0.2, ease: "none" })
  .to(cabeca.position, { x: 2.2, ease: "none" }, "<")
  .to(vidro.position, { x: 3.1, ease: "none" }, "<")
  .to(fundo.position, { x: -2, ease: "none" }, "<");

gsap.to(pintura.color, {
  ...new THREE.Color("royalblue"), // r, g e b
  scrollTrigger: { trigger: "#cor", start: "top center", end: "center center", scrub: true },
});
```

No topo, uma lanterna vermelha montada. Rolando, a cabeça, o vidro e o fundo se afastam. Na última seção, o corpo fica azul. Rolando de volta, ela se monta outra vez.

## Começo e fim

`start` e `end` são pares: **ponto da seção**, depois **ponto da janela**.

| Escrito | Quer dizer |
| --- | --- |
| `"top bottom"` | O topo da seção encosta no fim da janela: ela começou a aparecer |
| `"top top"` | O topo da seção chega ao topo da janela |
| `"center center"` | Os meios se encontram |
| `"+=800"` no `end` | 800 pixels de rolagem depois do começo |

Ligue `markers: true` durante o trabalho: aparecem linhas na página mostrando os quatro pontos.

## Com ou sem scrub

| | O que a rolagem faz |
| --- | --- |
| `scrub: true` | Segura a animação na mão da pessoa |
| `scrub: 0.5` | O mesmo, com um atraso macio |
| sem `scrub` | Só **dispara**: a animação roda no tempo dela |

Dentro do `scrub`, use `ease: "none"` na maior parte. A curva quem faz é a mão, e uma curva por cima dá a impressão de que a página trava.

## Segurar a seção

Com `pin: true`, a seção **gruda** na tela enquanto a animação corre, e só depois a página continua. É bom para um produto que se desmonta ao lado do texto. Use pouco: se a pessoa rola três vezes e a página não anda, ela acha que quebrou.

## Quem não quer movimento

O GSAP tem um lugar para isso, o `matchMedia`. As animações criadas ali só existem quando a condição vale:

```js trecho
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  gsap.to(cubo.rotation, { y: 3, duration: 1 });
});
mm.add("(prefers-reduced-motion: reduce)", () => {
  cubo.rotation.y = 3; // direto no resultado
});
```

> [!nao] Os pontos ficam errados depois que as imagens carregam
>
> O ScrollTrigger mede a página uma vez. Se uma foto chega depois e empurra o conteúdo, chame `ScrollTrigger.refresh()`, ou reserve o espaço das imagens com `width` e `height` no HTML.

> [!atencao] Escreva a página como um texto
>
> Uma ideia por seção, uma mudança na cena por ideia. Se três coisas acontecem na mesma rolagem, ninguém lembra de nenhuma.
