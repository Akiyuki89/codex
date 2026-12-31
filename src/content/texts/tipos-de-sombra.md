> [!definicao]
>
> O **tipo de sombra** é a forma de ler o mapa para decidir a borda. Uma leitura só dá borda dura. Várias leituras em volta, com a média delas, dão borda **macia**.

> [!analogia] A mão perto da parede
>
> Encoste a mão na parede, com uma lâmpada acesa: a sombra tem dedos nítidos. Afaste a mão, e a borda **se desmancha**. A lâmpada tem tamanho, e parte dela ainda ilumina a beirada. O Three.js imita esse desmanche com uma média.

```animacao
mao-perto-da-parede-threejs
```

## Comparar

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, sol } from "./palco.js";

renderer.shadowMap.enabled = true;
sol.castShadow = true;
sol.shadow.camera.left = sol.shadow.camera.bottom = -2.5;
sol.shadow.camera.right = sol.shadow.camera.top = 2.5;
sol.shadow.camera.near = 3;
sol.shadow.camera.far = 12;
sol.shadow.mapSize.set(256, 256); // pequeno de propósito, para ver os pixels
sol.shadow.bias = -0.005;
sol.position.set(4, 6, 0.5);

const no = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.5, 0.16, 96, 24),
  new THREE.MeshStandardMaterial({ color: "gold" }),
);
no.position.set(0.9, 1.3, 0);
no.castShadow = true;
const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 8),
  new THREE.MeshStandardMaterial({ color: "white" }),
);
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;
cena.add(no, chao);

const tipos = [
  [THREE.BasicShadowMap, 1],
  [THREE.PCFShadowMap, 1],
  [THREE.PCFShadowMap, 4],
  [THREE.VSMShadowMap, 6],
];
camera.position.set(0.1, 7.5, 4);

renderer.setAnimationLoop(() => {
  const largura = innerWidth / 4;
  camera.aspect = largura / innerHeight;
  camera.updateProjectionMatrix();
  camera.lookAt(0.1, 0, 0);
  renderer.setScissorTest(true);
  tipos.forEach(([tipo, raio], i) => {
    renderer.shadowMap.type = tipo;
    sol.shadow.radius = raio;
    renderer.setViewport(i * largura, 0, largura, innerHeight);
    renderer.setScissor(i * largura, 0, largura, innerHeight);
    renderer.render(cena, camera);
  });
});
```

Da esquerda para a direita: a sombra em **degraus**, a borda macia do PCF, o mesmo PCF com raio 4, que mostra um grão fino, e o borrão liso do VSM. O mapa tem só 256 pixels, para o defeito aparecer.

Trocar de tipo a cada desenho, como aqui, só serve para comparar. No seu projeto, escolha um no começo.

## Qual usar

| Tipo | Borda | Observação |
| --- | --- | --- |
| `BasicShadowMap` | Degraus | O mais leve; combina com pixel art |
| `PCFShadowMap` | Macia | O padrão, bom para quase tudo |
| `VSMShadowMap` | Muito macia | Quem recebe também faz sombra; não vale para `PointLight` |

```js trecho
renderer.shadowMap.type = THREE.PCFShadowMap; // já é o padrão
sol.shadow.radius = 3;                        // largura do borrão
```

O `radius` é medido em **pixels do mapa**. Com um mapa maior, o mesmo raio borra menos. Valores altos mostram grãos no lugar de um degradê; nesse caso, aumente o mapa ou use o VSM com mais `blurSamples`.

## O que mudou

Tutoriais pedem `PCFSoftShadowMap`. Essa constante está em desuso desde a r182, porque o `PCFShadowMap` ficou macio também. Na r188, ela ainda existe, mostra um aviso e usa o PCF comum. Apague a linha.

## A borda que o mundo faz

Na natureza, a sombra é nítida perto do pé da pessoa e borrada perto da cabeça. Os três tipos daqui usam **o mesmo borrão** em toda parte. Para fingir a diferença:

- em um objeto apoiado no chão, um raio pequeno, de 1 a 2;
- em um objeto que flutua, um raio maior;
- em uma cena parada, uma [luz assada](/conceitos/lightmap), em que o borrão certo já vem pintado.

> [!nao] Luz vazando com VSM
>
> Aparecem manchas claras dentro da sombra, onde dois objetos se sobrepõem. É um limite do método. Diminua o raio, aproxime o `near` e o `far` da câmera da sombra, ou volte para o PCF.

> [!atencao] Uma sombra macia esconde um mapa pequeno
>
> 512 pixels com raio 3 costumam agradar mais que 2048 com borda seca, e pesam menos. Comece pela borda macia e só depois aumente o mapa.
