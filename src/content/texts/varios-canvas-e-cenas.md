> [!definicao]
>
> Cada `WebGLRenderer` abre um **contexto**, uma conversa separada com a placa de vídeo. Os navegadores limitam quantos podem existir, em geral por volta de **16**, e menos em celulares. Para uma lista de produtos, use **um** renderizador para todos.

> [!analogia] Uma cozinha, doze mesas
>
> Nenhum restaurante monta uma cozinha ao lado de cada mesa. Há **uma**, e o garçom leva cada prato ao seu lugar. O cliente da mesa 7 vê o prato dele, e nem desconfia de que o mesmo fogão serviu o vizinho.

```animacao
uma-cozinha-doze-mesas-threejs
```

## O catálogo

```html index.html
<meta charset="utf-8">
<style>
  body { margin: 0; font-family: sans-serif; background: #f3f4f6; }
  canvas { position: fixed; inset: 0; pointer-events: none; }
  main { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding: 16px; }
  .quadro { height: 180px; }
</style>
<main id="lista"></main>
<script type="module" src="./cena.js"></script>
```

O programa cria os cartões e guarda, para cada um, uma cena e uma câmera:

```js cena.js
import * as THREE from "three";

const lista = document.querySelector("#lista");
const formas = [
  new THREE.BoxGeometry(), new THREE.SphereGeometry(0.7), new THREE.ConeGeometry(0.7, 1.2),
  new THREE.TorusGeometry(0.5, 0.2), new THREE.CylinderGeometry(0.5, 0.5, 1), new THREE.IcosahedronGeometry(0.8),
];

// cada produto: um pedaço da página, uma cena e uma câmera
const quadros = Array.from({ length: 30 }, (_, i) => {
  const artigo = document.createElement("article");
  artigo.innerHTML = `<div class="quadro"></div><p>Produto ${i + 1}</p>`;
  lista.append(artigo);

  const cena = new THREE.Scene();
  const peca = new THREE.Mesh(
    formas[i % formas.length],
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 30, 0.6, 0.55) }),
  );
  const sol = new THREE.DirectionalLight("white", 3);
  sol.position.set(1, 2, 3);
  cena.add(peca, sol, new THREE.AmbientLight("white", 0.8));

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10);
  camera.position.set(0, 0.8, 2.6);
  camera.lookAt(0, 0, 0);
  return { elemento: artigo.firstElementChild, cena, camera, peca };
});

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
addEventListener("resize", () => renderer.setSize(innerWidth, innerHeight));

let desenhados = 0;
renderer.setAnimationLoop((tempo) => {
  renderer.setScissorTest(false);
  renderer.clear();
  renderer.setScissorTest(true);
  desenhados = 0;

  for (const { elemento, cena, camera, peca } of quadros) {
    const { left, top, bottom, width, height } = elemento.getBoundingClientRect();
    if (bottom < 0 || top > innerHeight) continue; // fora da tela: nem tenta

    peca.rotation.y = tempo * 0.001;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const y = innerHeight - bottom; // o WebGL conta de baixo para cima
    renderer.setViewport(left, y, width, height);
    renderer.setScissor(left, y, width, height);
    renderer.render(cena, camera);
    desenhados++;
  }
});
setTimeout(() => console.log("quadros na página:", quadros.length, "| desenhados:", desenhados), 500);
```

O que aparece no console:

```text console
quadros na página: 30 | desenhados: 6
```

São trinta produtos girando, e **um** contexto. Role a página: cada peça acompanha o seu cartão, e só os visíveis dão trabalho.

## Como funciona

O canvas é uma folha transparente **por cima da página inteira**, que não rola. Em cada quadro, o código pergunta a cada cartão onde ele está e desenha a cena dele naquele retângulo. O recurso é o mesmo da [tela dividida](/conceitos/varias-cameras).

## O que dá para dividir

Com um renderizador só, geometrias, texturas e materiais podem ser **reaproveitados** entre as cenas. Trinta cadeiras de cores diferentes usam uma geometria. Com trinta renderizadores, seriam trinta cópias na memória da placa, porque nada passa de um contexto para outro.

| | Um renderizador por produto | Um para todos |
| --- | --- | --- |
| Limite de produtos | Uns 16 | Nenhum |
| Memória | Repetida | Dividida |
| Ordem entre 3D e HTML | Cada canvas no seu lugar | A folha fica toda na frente ou toda atrás |
| Rolagem rápida | Perfeita | A peça pode atrasar um quadro |

O atraso da última linha aparece no celular, em rolagens bruscas. Uma saída é prender o canvas à página com `position: absolute` e movê-lo junto.

## Quando são dois ou três

Uma página com um produto no topo e um mapa no rodapé pode ter dois canvas, sem truque nenhum. O limite só preocupa em listas e em aplicativos que abrem e fecham telas. Neles, chame `renderer.dispose()` ao sair, ou os contextos se acumulam.

> [!nao] "Too many active WebGL contexts. Oldest context will be lost."
>
> Você criou renderizadores demais, talvez um novo a cada visita à mesma tela. O navegador descartou o primeiro, e o canvas dele ficou em branco. Reaproveite um, ou descarte ao sair.

> [!atencao] Foto no lugar de cena
>
> Numa lista, quase ninguém gira todos os produtos. Mostre **imagens** prontas e abra a cena ao vivo só no que recebeu o toque. A página abre mais rápido, e a bateria agradece.
