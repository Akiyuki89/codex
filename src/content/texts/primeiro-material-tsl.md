> [!definicao]
>
> Um **material com nós** é o material que você já conhece, com **encaixes**. O `MeshStandardNodeMaterial` tem cor, brilho e metal como o outro. Em cada um deles, no lugar de um valor fixo, você pode ligar uma conta em TSL.

> [!analogia] A boneca de papel
>
> A boneca vem pronta, em pé, com braço e cabelo. As roupas têm **abas** que se dobram no ombro. Você troca só o chapéu, e o resto da roupa fica. Ninguém redesenha a boneca para mudar o chapéu, e cada aba só serve no lugar dela.

```animacao
boneca-de-papel-threejs
```

## Um planeta em quatro encaixes

```js cena.js
import * as THREE from "three/webgpu";
import {
  cameraPosition, color, dot, float, mix, mx_fractal_noise_float, normalWorld,
  normalize, positionLocal, positionWorld, smoothstep,
} from "three/tsl";
import { cena, aCadaQuadro } from "./palco-gpu.js";

const relevo = mx_fractal_noise_float(positionLocal.mul(1.6), 5); // mais ou menos de -1 a 1
const terra = smoothstep(0.02, 0.06, relevo);                     // 0 no mar, 1 no chão
const gelo = smoothstep(0.75, 0.85, positionLocal.y.abs().add(relevo.mul(0.15)));

const chao = mix(color("seagreen"), color("peru"), smoothstep(0.1, 0.5, relevo));
const paraOlho = normalize(cameraPosition.sub(positionWorld));
const borda = float(1).sub(dot(normalWorld, paraOlho).clamp(0, 1)).pow(3);

const material = new THREE.MeshStandardNodeMaterial();
material.colorNode = mix(mix(color("#0b3d91"), chao, terra), color("white"), gelo);
material.roughnessNode = mix(float(0.25), float(0.95), terra);              // o mar brilha
material.positionNode = positionLocal.mul(relevo.max(0).mul(0.12).add(1)); // montanha
material.emissiveNode = color("deepskyblue").mul(borda).mul(0.8);           // ar em volta

const planeta = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), material);
planeta.scale.setScalar(1.3);
cena.add(planeta);
aCadaQuadro((segundos) => { planeta.rotation.y = segundos * 0.15; });
```

Um planeta com mar escuro que brilha, continentes verdes e marrons um pouco altos, gelo nos polos e um halo azul na borda. Nenhuma textura foi baixada. A luz continua sendo a do material pronto.

## De peça em peça

A variável `relevo` é usada em **cinco** lugares: cor, gelo, brilho, forma e separação do mar. É assim que as coisas combinam: onde é montanha, é alto, marrom e fosco ao mesmo tempo. O tradutor percebe a repetição e aproveita o resultado.

## Os encaixes

| Encaixe | Recebe | No lugar de |
| --- | --- | --- |
| `colorNode` | Cor | `color` e `map` |
| `opacityNode` | De 0 a 1 | `opacity` |
| `roughnessNode`, `metalnessNode` | De 0 a 1 | `roughness`, `metalness` |
| `emissiveNode` | Cor | `emissive` |
| `normalNode` | Direção | `normalMap` |
| `positionNode` | Lugar do vértice | A posição da geometria |
| `maskNode` | Verdadeiro ou falso | `discard` |
| `outputNode` | Cor final | Tudo, depois da luz |

O `MeshPhysicalNodeMaterial` acrescenta os dele: `clearcoatNode`, `transmissionNode`, `iridescenceNode` e outros.

## Os ingredientes

| Nó | O que é |
| --- | --- |
| `positionLocal`, `positionWorld` | O ponto, no espaço do objeto ou do mundo |
| `normalLocal`, `normalWorld` | Para onde a superfície aponta |
| `uv()` | O endereço na imagem, de 0 a 1 |
| `cameraPosition` | O lugar do olho |
| `time`, `deltaTime` | Segundos desde o início, e desde o último quadro |
| `materialColor` | A cor que está em `material.color` |
| `screenUV` | O lugar na tela, de 0 a 1 |

Com `materialColor` você **soma** em vez de trocar: `materialColor.mul(borda)` respeita a cor e a textura de um modelo que veio pronto.

## Em um modelo que veio de fora

Os materiais de um arquivo glTF são comuns, sem encaixe. Copie para a versão com nós:

```js trecho
import * as THREE from "three/webgpu";
import { materialColor, positionWorld, smoothstep } from "three/tsl";

const modelo = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ color: "tomato" }));
modelo.traverse((peca) => {
  if (!peca.isMesh) return;
  const novo = new THREE.MeshStandardNodeMaterial().copy(peca.material); // cor, texturas, tudo
  novo.colorNode = materialColor.mul(smoothstep(-0.5, 0.5, positionWorld.y)); // escurece embaixo
  peca.material = novo;
});
```

> [!nao] Mudei `material.color` e nada aconteceu
>
> O `colorNode` ganha. Quando existe um nó no encaixe, a propriedade comum daquele assunto é **ignorada**. Use `materialColor` dentro do nó, ou um uniform no lugar da cor.

> [!atencao] Um material, muitas aparências
>
> Troque `positionLocal.mul(1.6)` por `positionLocal.add(20).mul(1.6)` e nasce outro planeta. Uma função `criarPlaneta(semente)` que devolve o material dá um sistema solar inteiro com o mesmo código.
