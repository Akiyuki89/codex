> [!definicao]
>
> **Bloom** imita o que a luz forte faz no olho e na câmera: ela **vaza** para os lados. O efeito separa os pixels mais claros que um **limite**, borra e soma de volta na imagem. A lâmpada parece acesa, e não apenas pintada de amarelo.

> [!analogia] O farol no para-brisa
>
> De noite, com o vidro meio sujo, o farol do outro carro vira uma bola de luz, maior que o próprio farol. A placa branca ao lado também é clara, mas não ganha bola nenhuma. O olho sabe a diferença: uma **reflete** luz, e o outro **é** luz.

```animacao
farol-no-para-brisa-threejs
```

## Um letreiro de neon

```js cena.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { cena, camera, renderer, controles, sol } from "./palco.js";

cena.background = new THREE.Color("#07080d");
sol.intensity = 0.4;
renderer.toneMapping = THREE.NeutralToneMapping;

const neon = (cor, forca) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca) });
const anel = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 16, 80), neon("deeppink", 6));
const pontos = [[0.25, 0.7], [-0.25, 0.05], [0.15, 0.05], [-0.2, -0.7]].map(([x, y]) => new THREE.Vector3(x, y, 0));
const caminho = new THREE.CurvePath();
for (let i = 0; i < 3; i++) caminho.add(new THREE.LineCurve3(pontos[i], pontos[i + 1]));
const raio = new THREE.Mesh(new THREE.TubeGeometry(caminho, 60, 0.05, 12), neon("cyan", 2.5));

const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), new THREE.MeshBasicMaterial({ color: "white" }));
papel.position.set(2.1, 0, 0); // branco, mas não é lâmpada
const parede = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshStandardMaterial({ color: "#3a3f55" }));
parede.position.z = -0.4;
cena.add(anel, raio, papel, parede);
camera.position.set(0.5, 0, 4.6);
controles.target.set(0.5, 0, 0);

const compositor = new EffectComposer(renderer);
compositor.addPass(new RenderPass(cena, camera));
compositor.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.5, 0.2, 1)); // força, raio, limite
compositor.addPass(new OutputPass());

renderer.setAnimationLoop((ms) => {
  anel.material.color.set("deeppink").multiplyScalar(Math.sin(ms / 90) > -0.95 ? 6 : 0.6); // pisca
  controles.update();
  compositor.render();
});
```

Um anel rosa e um raio azul acesos, com um halo colorido em volta. O papel branco, bem ao lado, fica **sem halo**. É o teste que mostra se o efeito está no ponto.

## Cor acima de 1

O branco do papel é `(1, 1, 1)`. O neon é a cor multiplicada: por 2,5 no azul e por **6** no rosa. Passar de 1 é permitido: são valores de luz, e a imagem escondida do compositor guarda isso.

Por que o rosa precisa de mais? O limite olha a **claridade** que o olho sente, e nela o verde pesa muito, e o azul quase nada. Vermelho, roxo e azul puros precisam de força maior para vazar igual.

Com o limite em **1**, só o que passa do branco vaza. É o jeito de ter brilho em alguns objetos sem nenhuma separação:

| Material | Como passar de 1 |
| --- | --- |
| `MeshBasicMaterial` | `color.multiplyScalar(5)` |
| `MeshStandardMaterial` | `emissive` com `emissiveIntensity: 5` |
| Modelo glTF | O arquivo já pode trazer `emissiveIntensity` |

## Os três botões

| Botão | Pequeno | Grande |
| --- | --- | --- |
| Força (`strength`) | Discreto, 0,3 | Sonho, 1,5 |
| Raio (`radius`) | Halo colado, 0,1 | Névoa larga, 1 |
| Limite (`threshold`) | 0: a tela inteira vaza | 1: só lâmpadas |

## O tone mapping entra na história

Com `NoToneMapping`, uma cor de valor 6 é **cortada** em branco puro, e o miolo do neon perde o rosa. Um tone mapping, como o `Neutral` ou o `AgX`, comprime a luz forte e guarda parte da cor. Por isso ele aparece no código.

```ramos
O bloom ficou estranho. O que olhar?
A tela inteira ficou leitosa -> limite baixo demais: suba para 1
Nada brilha -> nenhuma cor passa do limite: aumente emissiveIntensity
O miolo virou branco -> falta tone mapping, ou a força da cor passou do ponto
Pisca em linhas finas -> objeto com menos de um pixel: engrosse, ou suavize as bordas
```

## Só em alguns objetos

O limite resolve quase tudo. Quando dois objetos têm a mesma claridade, e só um pode vazar, a saída é desenhar duas vezes: uma com todos os outros **pintados de preto**, só para o bloom, e a normal por baixo. Custa a cena em dobro. Com `WebGPURenderer`, dá para marcar cada material em um passe só, com [MRT](/conceitos/mrt-no-threejs).

> [!nao] Ficou lindo, e o texto da página ninguém lê
>
> Halo em volta de tudo derruba o contraste e cansa a vista. Bloom é tempero. Escolha **uma** coisa na cena para brilhar e deixe o resto quieto.

> [!atencao] Metade do tamanho, mesmo brilho
>
> O halo é borrado por natureza. Passe `new THREE.Vector2(innerWidth / 2, innerHeight / 2)` como tamanho, e quase ninguém nota a diferença. O custo cai bastante.
