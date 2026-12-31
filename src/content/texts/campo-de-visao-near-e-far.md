> [!definicao]
>
> O **campo de visão** (*field of view*, ou `fov`) é o ângulo de abertura da câmera. Os planos **near** e **far** são a menor e a maior distância que ela enxerga. Juntos, eles recortam um pedaço do espaço: só o que está ali é desenhado.

> [!analogia] O rolo de papel
>
> Olhe a sala por dentro de um rolo de papel-toalha: cabe só um quadro da parede, e ele parece **perto**. Corte o rolo pela metade, e aparece a estante inteira. Você não saiu do lugar. Mudou a **abertura**.

```animacao
rolo-de-papel-threejs
```

## O mesmo lugar, outra abertura

```js cena.js
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

for (let i = 0; i < 8; i++) {
  for (const x of [-0.6, 0.6]) {
    const pilar = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 1.8, 0.2),
      new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 9, 0.7, 0.55) }),
    );
    pilar.position.set(x, 0, -i * 1.5);
    cena.add(pilar);
  }
}

const cameras = [20, 50, 100].map((fov) => {
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  // recua ou avança para o primeiro par ter sempre o mesmo tamanho
  camera.position.z = 1.6 / Math.tan((fov / 2) * (Math.PI / 180));
  return camera;
});

renderer.setAnimationLoop(() => {
  const largura = innerWidth / 3;
  renderer.setScissorTest(true);
  cameras.forEach((camera, i) => {
    camera.aspect = largura / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setViewport(i * largura, 0, largura, innerHeight);
    renderer.setScissor(i * largura, 0, largura, innerHeight);
    renderer.render(cena, camera);
  });
});
```

O primeiro par de pilares, vermelho, tem o mesmo tamanho nas três. À esquerda, com 20 graus, os outros pares parecem **colados** nele, como em uma foto de teleobjetiva. À direita, com 100 graus, o fundo foge para longe.

| Ângulo | Sensação | Uso |
| --- | --- | --- |
| 15 a 30 | Achatado, calmo | Produto, retrato, joia |
| 40 a 60 | Natural | Quase tudo |
| 70 a 90 | Dentro da cena | Primeira pessoa |
| Acima de 100 | Bordas esticadas | Efeito de velocidade |

## A conta que você mais vai usar

Que altura cabe na tela a uma certa distância?

```js altura.js
const visivel = (fov, distancia) => 2 * distancia * Math.tan((fov / 2) * (Math.PI / 180));

for (const fov of [20, 50, 100]) {
  console.log(`fov ${fov}`.padEnd(8), [2, 5, 10].map((d) => `a ${d} m cabem ${visivel(fov, d).toFixed(1)} m`).join(" | "));
}
```

```bash
node altura.js
```

```text saída
fov 20   a 2 m cabem 0.7 m | a 5 m cabem 1.8 m | a 10 m cabem 3.5 m
fov 50   a 2 m cabem 1.9 m | a 5 m cabem 4.7 m | a 10 m cabem 9.3 m
fov 100  a 2 m cabem 4.8 m | a 5 m cabem 11.9 m | a 10 m cabem 23.8 m
```

Um personagem de 1,8 metro, com `fov` 50, enche a tela a uns 2 metros. Essa conta ao contrário é o assunto de [enquadrar um objeto](/conceitos/enquadrar-objeto).

## O ângulo é na vertical

O `fov` mede de cima a baixo. A largura vem da proporção da tela. Em um celular **em pé**, sobra altura e falta largura, e o carro que cabia no computador sai cortado dos lados.

Para garantir a largura, abra o ângulo quando a tela for estreita:

```js trecho
const larguraMinima = 45; // graus na horizontal que não podem faltar
const metade = Math.tan((larguraMinima / 2) * (Math.PI / 180)) / camera.aspect;
camera.fov = Math.max(50, (2 * Math.atan(metade) * 180) / Math.PI);
camera.updateProjectionMatrix();
```

## Near e far

O que passa do `far` some de uma vez, como se caísse da beira do mundo. O que entra no `near` é **cortado**, e você vê o objeto por dentro.

Parece esperto usar de 0.0001 a 1000000 e esquecer o assunto. O preço vem na precisão: a placa divide a distância em um número limitado de passos, quase todos gastos perto do `near`. Superfícies vizinhas passam a [brigar pelo pixel](/conceitos/z-fighting).

- Ponha o `near` **o mais longe que der**: 0.1 em uma sala, 1 em uma cidade.
- O `far` pesa pouco nessa conta. Ele importa por não desenhar o que ninguém vê.
- Esconda o fim com [neblina](/conceitos/neblina-no-threejs).

> [!nao] Mudar `camera.fov` e a tela ficar igual
>
> A câmera guarda a conta pronta em uma matriz. Sem `camera.updateProjectionMatrix()`, ela continua usando a antiga. Vale para `fov`, `aspect`, `near`, `far` e `zoom`.

> [!atencao] Pense em lentes
>
> Quem vem da fotografia pode usar `camera.setFocalLength(35)`, em milímetros. O Three.js calcula o ângulo, para um filme de 35 milímetros.
