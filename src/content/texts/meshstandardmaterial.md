> [!definicao]
>
> **`MeshStandardMaterial`** imita o comportamento físico da luz (**PBR**, *physically based rendering*). Você descreve a superfície com dois números: **`roughness`**, a aspereza, e **`metalness`**, se é metal.

> [!analogia] A panela e a colher de pau
>
> A colher de pau tem cor de madeira em qualquer cozinha. A panela areada mostra **a cozinha**: a janela, a lâmpada, você. Risque a panela com palha de aço, e o reflexo vira um borrão. Madeira ou metal é o `metalness`. Areada ou riscada é o `roughness`.

```animacao
panela-e-colher-de-pau-threejs
```

## Os dois botões

```js cena.js
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { cena, renderer, sol } from "./palco.js";

// uma sala com lâmpadas, usada só para refletir
const gerador = new THREE.PMREMGenerator(renderer);
cena.environment = gerador.fromScene(new RoomEnvironment()).texture;
sol.intensity = 0.5; // a sala já ilumina

const forma = new THREE.SphereGeometry(0.4, 48, 32);
for (let linha = 0; linha < 2; linha++) {
  for (let coluna = 0; coluna < 5; coluna++) {
    const bola = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({
      color: "goldenrod",
      metalness: linha,       // embaixo 0, em cima 1
      roughness: coluna / 4,  // 0, 0.25, 0.5, 0.75, 1
    }));
    bola.position.set((coluna - 2) * 0.95, linha - 0.5, 0);
    cena.add(bola);
  }
}
```

Aparecem dez bolas da mesma cor. Em cima, metal: vai do espelho dourado ao latão fosco. Embaixo, não metal: vai da bola de bilhar ao barro seco.

| Material de verdade | `metalness` | `roughness` |
| --- | --- | --- |
| Espelho, cromado | 1 | 0 a 0,1 |
| Ouro escovado | 1 | 0,3 a 0,5 |
| Plástico liso | 0 | 0,2 a 0,4 |
| Madeira | 0 | 0,6 a 0,8 |
| Borracha, tecido, parede | 0 | 0,9 a 1 |

São pontos de partida para ajustar no olho.

## Metal ou não: o meio quase não existe

Em um não metal, a cor vem do material, e o reflexo é branco. Em um metal, o reflexo **tem a cor do metal**, e não sobra outra. São dois comportamentos, e por isso `metalness` funciona como uma chave.

O valor 0,5 não é "meio metálico"; é algo que a natureza não tem. Ele só faz sentido na transição, como a borda de uma ferrugem.

## O metal precisa de um lugar

Um espelho em um quarto escuro mostra o escuro. No Three.js é igual: com uma luz só, o metal liso mostra **um pontinho** e mais nada.

```js escuro.js
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { cena, renderer } from "./palco.js";

const ambiente = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
const forma = new THREE.SphereGeometry(0.8, 64, 32);
const metal = { color: "white", metalness: 1, roughness: 0.1 };

const sem = new THREE.Mesh(forma, new THREE.MeshStandardMaterial(metal));
const com = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ ...metal, envMap: ambiente }));
sem.position.x = -1.1;
com.position.x = 1.1;
cena.add(sem, com);
```

À esquerda, sem ambiente, uma bola cinza e chapada. À direita, a mesma receita com uma sala para refletir: agora é cromado.

Até a versão r187, a da esquerda sairia **preta**. A r188 passou a somar o reflexo da luz ambiente, e ela ficou cinza. Tutoriais antigos falam do metal preto por isso.

`cena.environment` serve a todos os materiais da cena de uma vez. O `RoomEnvironment` é um addon que não baixa nada, bom para começar. Para reflexos de um lugar real, usa-se uma foto de 360 graus.

## O resto da receita

| Propriedade | Para quê |
| --- | --- |
| `map` | Imagem de cor |
| `normalMap` | Relevo de mentira, pela luz |
| `roughnessMap`, `metalnessMap` | Aspereza e metal diferentes em cada ponto |
| `aoMap` | Escurece os cantinhos |
| `emissive`, `emissiveIntensity` | A peça solta luz própria, sem iluminar as vizinhas |
| `envMapIntensity` | Força do reflexo do `envMap` do próprio material |

Para enfraquecer o `cena.environment`, o caminho é outro: `cena.environmentIntensity`.

> [!nao] Usar cor preta ou branca pura
>
> No mundo quase nada é `#000000` ou `#ffffff`. O carvão reflete um pouco, e a neve absorve um pouco. Com `#111111` e `#eeeeee`, a luz ainda tem o que mostrar, e a peça ganha volume.

> [!atencao] A aspereza vende o realismo
>
> Entre duas peças da mesma cor, a que varia a aspereza parece real. Marcas de dedo, partes gastas e poeira são mapas de `roughness`, e não de cor.
