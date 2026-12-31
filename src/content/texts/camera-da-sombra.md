> [!definicao]
>
> Cada luz tem uma **câmera própria** para fazer o mapa de sombra, em `luz.shadow.camera`. O que está fora do enquadramento dela não faz sombra. O que está dentro divide os pixels do mapa.

> [!analogia] A foto da turma
>
> O fotógrafo recua para caber todo mundo, e cada rosto fica com **poucos pixels**. Chega mais perto e os rostos ficam nítidos, mas alguém sai cortado. A foto boa é a que tem a turma inteira e **nada mais**.

```animacao
foto-da-turma-threejs
```

## Ver a caixa

```js cena.js
import * as THREE from "three";
import { cena, renderer, sol, camera } from "./palco.js";

renderer.shadowMap.enabled = true;
sol.castShadow = true;
sol.position.set(4, 6, 3);

const caixa = sol.shadow.camera;
caixa.left = -1.5; // o padrão é de -5 a 5
caixa.right = 1.5;
caixa.top = 2.5;
caixa.bottom = -2.5;
caixa.near = 3;    // e de 0.5 a 500
caixa.far = 12;
caixa.updateProjectionMatrix(); // obrigatório depois de mexer
sol.shadow.mapSize.set(1024, 1024);

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 12),
  new THREE.MeshStandardMaterial({ color: "lightgray" }),
);
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;
cena.add(chao);

for (let i = 0; i < 5; i++) {
  const pino = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.2, 0.6, 8, 16),
    new THREE.MeshStandardMaterial({ color: "royalblue" }),
  );
  pino.position.set((i - 2) * 1.7, 0.5, 0);
  pino.castShadow = true;
  cena.add(pino);
}

cena.add(new THREE.CameraHelper(caixa)); // desenha a caixa em linhas
camera.position.set(4, 5, 9);
```

As linhas coloridas mostram a caixa. Os três pinos do meio têm sombra. Nos das pontas, que ficaram fora ou na beirada, ela some ou sai cortada.

## A conta da nitidez

Quantos pixels do mapa cabem em um metro do chão?

```js nitidez.js
const casos = [[10, 512], [10, 2048], [4, 512], [100, 2048], [500, 4096]];
for (const [lado, mapa] of casos) {
  const pixels = mapa / lado;
  console.log(`caixa de ${lado} m, mapa de ${mapa}`.padEnd(30),
    pixels.toFixed(0).padStart(4), "pixels por metro, degraus de", (100 / pixels).toFixed(1), "cm");
}
```

```bash
node nitidez.js
```

```text saída
caixa de 10 m, mapa de 512       51 pixels por metro, degraus de 2.0 cm
caixa de 10 m, mapa de 2048     205 pixels por metro, degraus de 0.5 cm
caixa de 4 m, mapa de 512       128 pixels por metro, degraus de 0.8 cm
caixa de 100 m, mapa de 2048     20 pixels por metro, degraus de 4.9 cm
caixa de 500 m, mapa de 4096      8 pixels por metro, degraus de 12.2 cm
```

A terceira linha usa o mapa **pequeno** e empata em nitidez com quem gasta muito mais. Antes de aumentar o mapa, aperte a caixa. Um mapa de 4096 tem 64 vezes mais pixels que o de 512.

## Receita

1. Ligue o `CameraHelper`.
2. Aperte `left`, `right`, `top` e `bottom` até a caixa conter só quem faz e quem recebe sombra.
3. Faça o mesmo com `near` e `far`, o que melhora a precisão.
4. Chame `updateProjectionMatrix()`.
5. Só então aumente o `mapSize`: 1024, depois 2048.
6. Tire o ajudante.

| Luz | O que ajustar |
| --- | --- |
| `DirectionalLight` | Os quatro lados, `near` e `far` |
| `SpotLight` | O cone da luz já define a largura; ajuste `near` e `far` |
| `PointLight` | Só `near`, `far` e `mapSize` |

O `mapSize` vale para mapas ainda não criados. Para mudar com a cena rodando, descarte o antigo: `sol.shadow.map?.dispose(); sol.shadow.map = null;`.

## Quando o mundo é grande

Um personagem anda por um mapa de 500 metros. Uma caixa que cobre tudo dá degraus de vários centímetros. Leve a caixa **com ele**:

```js trecho
aCadaQuadro(() => {
  sol.position.set(jogador.position.x + 4, 6, jogador.position.z + 3);
  sol.target.position.copy(jogador.position);
  sol.target.updateMatrixWorld();
});
```

A distância entre a luz e o alvo é sempre a mesma, e a direção não muda.

As bordas podem tremer enquanto ele anda, porque os pixels do mapa caem em lugares novos a cada passo. Mova a luz em saltos do tamanho de um pixel do mapa para acalmar. A `SunLight` dos addons já cuida disso, com caixas pequenas perto e grandes longe.

> [!nao] Aumentar o mapa para 8192 e nada melhorar
>
> Se a caixa tem 1000 metros, ainda são 12 centímetros por pixel. E o mapa enorme gasta memória e tempo em todo quadro. Olhe a caixa primeiro.

> [!atencao] Sombra que some ao longe é aceitável
>
> Jogos grandes só têm sombra de verdade nos primeiros 50 metros. Depois disso, a [neblina](/conceitos/neblina-no-threejs) e a cor do chão disfarçam. Ninguém conta as sombras no horizonte.
