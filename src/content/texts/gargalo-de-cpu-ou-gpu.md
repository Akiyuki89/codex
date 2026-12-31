> [!definicao]
>
> **Gargalo** é a etapa que segura todas as outras. Em 3D há duas grandes: a **CPU**, que roda o JavaScript e faz os pedidos, e a **GPU**, que transforma vértices e pinta pixels. Elas trabalham **ao mesmo tempo**. Otimizar a que já está sobrando não muda um quadro sequer.

> [!analogia] Lavar e enxugar
>
> Um lava, e o outro enxuga. Quem enxuga está de braços cruzados, esperando prato. Dar a ele um pano melhor não apressa **nada**. A pilha só anda se quem lava andar. Antes de comprar qualquer coisa, olhe quem está parado.

```animacao
lavar-e-enxugar-threejs
```

## O teste da janela pequena

**Três perguntas, um minuto**

```fluxo
Encolher a janela para um quarto -> ficou liso? São os pixels
Não mudou -> esconder metade dos objetos
Ficou liso -> pedidos demais, ou vértices demais
Continua lento -> é o seu JavaScript
```

Encolher a janela diminui os **pixels** e não mexe em mais nada: mesmos objetos, mesmos pedidos, mesma física. Por isso o teste é tão certeiro. No código, a mesma coisa é `renderer.setPixelRatio(0.5)`.

## O teste, em código

O programa cria um problema de cada tipo e compara o tempo do quadro na janela grande e na pequena:

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

renderer.setAnimationLoop(null);
const gl = renderer.getContext(), umPixel = new Uint8Array(4);
const pingo = new THREE.TetrahedronGeometry(0.01);

const casos = {
  "muitos pedidos": () => Array.from({ length: 6000 }, () => new THREE.Mesh(pingo, new THREE.MeshBasicMaterial())),
  "muitos pixels": () => Array.from({ length: 60 }, (_, i) => {
    const folha = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.1 }));
    folha.position.z = i * 0.02;
    return folha;
  }),
};
function medir(largura) {
  renderer.setSize(largura, largura * 0.6, false);
  let total = 0;
  for (let i = 0; i < 6; i++) {
    const inicio = performance.now();
    renderer.render(cena, camera);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, umPixel); // espera a placa acabar
    if (i > 0) total += performance.now() - inicio; // o primeiro só aquece
  }
  return total / 5;
}
for (const [nome, criar] of Object.entries(casos)) {
  const objetos = criar();
  cena.add(...objetos);
  medir(300);
  const ganho = medir(1000) / medir(300);
  console.log(`${nome}: na janela pequena, ${ganho > 2 ? "muito mais rápido -> são os pixels" : "quase igual -> não são os pixels"}`);
  cena.remove(...objetos);
}
```

No console:

```text console
muitos pedidos: na janela pequena, quase igual -> não são os pixels
muitos pixels: na janela pequena, muito mais rápido -> são os pixels
```

O tempo muda de máquina para máquina. O **padrão** não: folhas transparentes empilhadas respondem à janela, e seis mil pedidos quase não.

## O que fazer em cada caso

| Gargalo | Sinais | Remédios |
| --- | --- | --- |
| JavaScript seu | Barra larga na aba Performance | Menos buscas, contas a cada N quadros, Web Worker |
| Pedidos demais | `calls` alto | Instâncias, juntar geometrias, menos materiais |
| Vértices demais | Milhões de `triangles` | LOD, simplificar o modelo |
| Pixels demais | Responde à janela | `pixelRatio` menor, menos efeitos e luzes |
| Camadas transparentes | Lento ao chegar perto da fumaça | Menos partículas, menores, opacas |

Os três últimos são da placa. **Overdraw** é o nome de pintar o mesmo pixel várias vezes: sessenta folhas transparentes são sessenta pinturas do mesmo lugar.

## Por que não medir a placa direto

`performance.now()` em volta de `renderer.render` mede só o tempo de **pedir**. A placa trabalha depois, por conta dela. O `readPixels` do exemplo força a espera, e serve em teste. **Não** use isso no site: obrigar um a esperar o outro acaba com o trabalho em paralelo.

Para o tempo real da placa, use o [Inspector](/conceitos/inspector-do-threejs), no WebGPU, ou o pacote `stats-gl`.

> [!nao] Diminuí os triângulos pela metade e não mudou nada
>
> O gargalo era outro. Acontece o tempo todo, porque triângulo é a primeira coisa que se pensa em cortar. Placas atuais desenham milhões com folga. Faça o teste **antes** da reforma.

> [!atencao] O gargalo muda de lugar
>
> Resolvido um, aparece o próximo, que estava escondido. Meça de novo depois de cada conserto, e pare quando couber no orçamento. Otimizar além disso é trabalho que ninguém vê.
