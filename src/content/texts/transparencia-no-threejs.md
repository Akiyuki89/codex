> [!definicao]
>
> Na **transparência**, a cor da peça é **misturada** com a que já está na tela. Por isso a ordem importa: só dá para misturar com o que já foi desenhado.

> [!analogia] Folhas de celofane
>
> Empilhe um celofane azul sobre um vermelho e olhe. O resultado depende de **quem está por cima**. Se alguém entrega as folhas fora de ordem, a pilha sai errada. O Three.js tenta ordenar as folhas, e às vezes elas estão cruzadas.

```animacao
folhas-de-celofane-threejs
```

## Ligar

```js trecho
new THREE.MeshStandardMaterial({
  color: "skyblue",
  transparent: true, // sem isto, opacity é ignorado
  opacity: 0.4,      // 0 some, 1 é sólido
});
```

Se você mudar `transparent` depois de a peça já ter aparecido, marque também `material.needsUpdate = true`.

## O que acontece por dentro

1. Desenha todos os **sólidos**.
2. Ordena os transparentes pela distância, do mais longe ao mais perto.
3. Mistura um por um com o que já está na tela.

Cada pixel guarda também a **profundidade** do que foi pintado ali. Quem está atrás dessa marca é descartado. Um vidro, mesmo transparente, também grava a sua marca, e é daí que vem quase todo problema.

## Problema 1: o centro engana

A fila usa a distância até o **centro** de cada objeto:

```js fila.js
import * as THREE from "three";

const camera = new THREE.Vector3(0, 1.6, 6);
const pecas = {
  "piso de vidro (20 x 20)": new THREE.Vector3(0, 0, 0),
  "copo no fundo da sala": new THREE.Vector3(0, 0.5, -4),
  "copo aqui na frente": new THREE.Vector3(0, 0.5, 4),
};

Object.entries(pecas)
  .map(([nome, centro]) => [nome, centro.distanceTo(camera)])
  .sort((a, b) => b[1] - a[1])
  .forEach(([nome, d], i) => console.log(`${i + 1}º a desenhar: ${nome} (${d.toFixed(1)})`));
```

```bash
node fila.js
```

```text saída
1º a desenhar: copo no fundo da sala (10.1)
2º a desenhar: piso de vidro (20 x 20) (6.2)
3º a desenhar: copo aqui na frente (2.3)
```

O piso entra **no meio** da fila, porque só o centro dele conta. O copo do fundo foi desenhado antes, e o piso é misturado por cima dele, mesmo o copo estando em pé sobre o vidro. A saída é dizer a ordem você mesmo: `piso.renderOrder = -1` coloca o piso antes de todos os transparentes.

A conta do exemplo usa a distância em linha reta. O Three.js usa a profundidade em relação à câmera, e o efeito é o mesmo.

## Problema 2: vidros cruzados

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

function cruz(x, opcoes) {
  const grupo = new THREE.Group();
  ["tomato", "dodgerblue"].forEach((cor, i) => {
    const folha = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshBasicMaterial({
        color: cor,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        ...opcoes,
      }),
    );
    folha.rotation.y = i * Math.PI / 2;
    grupo.add(folha);
  });
  grupo.position.x = x;
  cena.add(grupo);
}

cruz(-1.2, {});
cruz(1.2, { depthWrite: false });
```

São duas folhas em cruz, de cada lado. À esquerda, um pedaço **desaparece**: a primeira folha gravou a profundidade, e a parte da segunda que fica atrás foi descartada. À direita, com `depthWrite: false`, ninguém grava, e as quatro partes aparecem.

Nenhuma ordem resolve folhas cruzadas, porque metade de cada uma está na frente da outra. O `depthWrite: false` ainda pode errar **quem** está por cima, mas nada some. Para fumaça e vidro claro, ninguém nota.

## Folha, grade e cabelo

Uma folha de árvore é um retângulo com uma imagem recortada. Não há meio termo: ou o pixel é folha, ou não é nada. Para isso existe o **`alphaTest`**:

```js trecho
new THREE.MeshStandardMaterial({ map: folha, alphaTest: 0.5 });
```

O pixel com opacidade abaixo de 0,5 é **jogado fora**. O que sobra é sólido, entra na fila normal e grava a profundidade. Nenhum dos problemas acima acontece. O custo é uma borda dura.

| Caso | Receita |
| --- | --- |
| Folha, grade, renda | `alphaTest: 0.5`, sem `transparent` |
| Cabelo, borda macia com muitas camadas | `alphaHash: true`: troca a mistura por um pontilhado |
| Fumaça, fogo, partículas | `transparent` com `depthWrite: false` |
| Janela plana | `transparent` com `opacity` baixo |
| Copo, garrafa | [`transmission`](/conceitos/meshphysicalmaterial) |
| Peça que aparece aos poucos | `transparent` só durante a animação |

> [!nao] Pôr `transparent: true` em tudo por garantia
>
> Um objeto com `opacity` 1 parece igual, mas entrou na fila dos transparentes: perde a economia dos sólidos e começa a sumir atrás de outros. Ligue só em quem precisa.

> [!atencao] Menos camadas, menos peso
>
> Cada camada transparente pinta a mesma tela **de novo**. Dez nuvens de fumaça que ocupam a tela toda custam dez telas. Prefira poucas e pequenas.
