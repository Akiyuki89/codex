> [!definicao]
>
> **Upscaling** é desenhar a cena em um tamanho **menor** e aumentá-la na hora de mostrar. O custo de quase todo efeito é por pixel, então a economia é grande. O que muda entre as técnicas é **como** aumentar sem virar um borrão.

> [!analogia] O retroprojetor da escola
>
> A professora desenha em uma folha transparente, do tamanho de um caderno. O projetor joga na parede, com três metros. Desenhar direto na parede levaria a aula inteira. O traço fica um pouco mole, e um bom **ajuste de foco** resolve quase tudo.

```animacao
retroprojetor-da-escola-threejs
```

## Quantos pixels se poupa

```js conta.js
const tela = { largura: 1920, altura: 1080 };
for (const escala of [1, 0.77, 0.67, 0.5, 0.33]) {
  const pixels = Math.round(tela.largura * escala) * Math.round(tela.altura * escala);
  const parte = (pixels / (tela.largura * tela.altura)) * 100;
  console.log(`escala ${escala.toFixed(2)} | ${(pixels / 1e6).toFixed(2)} milhões de pixels | ${parte.toFixed(0)}% do trabalho`);
}
```

```bash
node conta.js
```

```text saída
escala 1.00 | 2.07 milhões de pixels | 100% do trabalho
escala 0.77 | 1.23 milhões de pixels | 59% do trabalho
escala 0.67 | 0.93 milhões de pixels | 45% do trabalho
escala 0.50 | 0.52 milhões de pixels | 25% do trabalho
escala 0.33 | 0.23 milhões de pixels | 11% do trabalho
```

A escala vale para os **dois** lados. Por isso, 0,67 parece pouco e já poupa mais da metade.

## Dois jeitos, lado a lado

À esquerda, a cena pequena só esticada. À direita, a mesma cena pequena, tratada pelo **FSR 1**:

```js cena.js
import * as THREE from "three/webgpu";
import { Fn, mix, pass, renderOutput, screenUV, step, vec4 } from "three/tsl";
import { fsr1 } from "three/addons/tsl/display/FSR1Node.js";
import { cena, camera, renderer, controles } from "./palco-gpu.js";

cena.background = new THREE.Color("#dfe6f2");
const forma = new THREE.TorusKnotGeometry(1, 0.32, 200, 32, 3, 5);
const grade = new THREE.Mesh(forma, new THREE.MeshBasicMaterial({ color: "#20304f", wireframe: true }));
const corpo = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "orange" }));
corpo.scale.setScalar(0.995);
cena.add(corpo, grade);
camera.position.set(0, 0, 4.4);

const pequena = pass(cena, camera);
pequena.setResolutionScale(0.5); // um quarto dos pixels
const convertida = renderOutput(pequena);  // o FSR trabalha com a cor da tela
const tratada = fsr1(convertida);

const efeitos = new THREE.RenderPipeline(renderer);
efeitos.outputColorTransform = false;
efeitos.outputNode = Fn(() => {
  const risco = step(screenUV.x.sub(0.5).abs(), 0.0015);
  return mix(mix(convertida, tratada, step(0.5, screenUV.x)), vec4(1, 0, 0, 1), risco);
})();
renderer.setAnimationLoop(() => { controles.update(); efeitos.render(); });
```

Um nó laranja com arame escuro, cortado por um risco vermelho. À direita do risco, o arame é mais **nítido** e a borda, mais limpa. As duas metades vieram da mesma imagem de meio tamanho.

## As técnicas

| Nome | Como faz | Precisa de | Fraqueza |
| --- | --- | --- | --- |
| Esticar (`setPixelRatio` menor) | O navegador borra | Nada | Mole |
| **FSR 1** | Segue as bordas e afia | Imagem já suavizada | Não inventa detalhe |
| **TAAU** | Junta quadros com a câmera tremendo um pouquinho | Profundidade e velocidade | Fantasmas atrás do que corre |

O FSR 1 é da AMD e roda em qualquer placa. O TAAU recupera detalhe de verdade: em oito quadros, a câmera enxergou oito posições levemente diferentes, e a soma sabe mais que cada um deles.

## TAAU

```js tempo.js
import * as THREE from "three/webgpu";
import { mrt, output, pass, velocity } from "three/tsl";
import { taau } from "three/addons/tsl/display/TAAUNode.js";
import { cena, camera, renderer, controles } from "./palco-gpu.js";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 200, 32), new THREE.MeshStandardMaterial({ color: "orchid", roughness: 0.3 }));
cena.add(no);

const pequena = pass(cena, camera, { samples: 0 }); // sem MSAA: quem suaviza é o tempo
pequena.setResolutionScale(0.5);
pequena.setMRT(mrt({ output, velocity }));
const inteira = taau(
  pequena.getTextureNode("output"), pequena.getTextureNode("depth"), pequena.getTextureNode("velocity"), camera,
);
const efeitos = new THREE.RenderPipeline(renderer, inteira);
renderer.setAnimationLoop((ms) => {
  no.rotation.y = ms / 3000;
  controles.update();
  efeitos.render();
});
```

Um nó lilás de bordas lisas, desenhado com um quarto dos pixels. O irmão dele, o `traa`, faz só a suavização, sem aumentar: é o antialiasing no tempo.

## No WebGLRenderer

Não há FSR nem TAAU prontos no pacote. O caminho é baixar o `pixelRatio`, e o navegador estica. Com uma nitidez leve em um [passe próprio](/conceitos/efeito-proprio-no-threejs), chega perto do suficiente para muita cena.

```ramos
O que está lento?
A placa, por causa dos pixels -> upscaling ajuda muito
A placa, por causa de milhões de triângulos -> ajuda pouco
O processador -> não ajuda nada
Não sei -> encolha a janela: se acelerou, são os pixels
```

> [!nao] Aparece um rastro atrás dos objetos que se movem
>
> O TAAU acredita na **velocidade** de cada pixel. Quem se move por conta própria no shader, sem informar, deixa fantasma. O nó `velocity` cobre objetos, ossos e instâncias comuns; um efeito inventado por você, não.

> [!atencao] O texto fica de fora
>
> Letra pequena é a primeira a sofrer. Desenhe rótulos e botões em HTML, por cima do canvas: eles continuam na resolução cheia, sejam quais forem os truques embaixo.
