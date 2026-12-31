> [!definicao]
>
> Uma **nuvem de pontos** é um conjunto enorme de posições no espaço, com cor. Vem de escâneres a laser, drones e celulares com LiDAR. Não há triângulos: a superfície aparece porque os pontos estão **muito juntos**.

> [!analogia] Os celulares no estádio
>
> Apagam as luzes, e cada pessoa acende o celular. De longe, os pontinhos **desenham** a arquibancada, os corredores e o campo vazio no meio. Ninguém construiu nada com luz. O formato está em **onde** cada um se sentou.

```animacao
celulares-no-estadio-threejs
```

## Fabricar uma nuvem

Escaneamentos de verdade têm centenas de megabytes. Para treinar, este programa "escaneia" um morro inventado e grava um arquivo PLY, o formato mais comum:

```js escanear.js
import { writeFileSync } from "node:fs";

const total = 150000;
const dados = Buffer.alloc(total * 15); // 3 números de 4 bytes + 3 cores de 1 byte
const altura = (x, z) => 1.6 * Math.exp(-(x * x + z * z) / 3) + 0.15 * Math.sin(x * 3) * Math.cos(z * 2.5);

for (let i = 0; i < total; i++) {
  const x = Math.random() * 8 - 4;
  const z = Math.random() * 8 - 4;
  const y = altura(x, z) + (Math.random() - 0.5) * 0.02; // o escâner treme um pouco
  dados.writeFloatLE(x, i * 15);
  dados.writeFloatLE(y, i * 15 + 4);
  dados.writeFloatLE(z, i * 15 + 8);
  const cor = y > 1 ? [235, 235, 240] : y > 0.35 ? [130, 110, 90] : [90, 140, 70];
  dados.set(cor.map((c) => c + Math.random() * 15), i * 15 + 12);
}

const cabecalho = `ply
format binary_little_endian 1.0
element vertex ${total}
property float x
property float y
property float z
property uchar red
property uchar green
property uchar blue
end_header
`;
writeFileSync("public/morro.ply", Buffer.concat([Buffer.from(cabecalho), dados]));
console.log("gravado:", total, "pontos,", (dados.length / 1024 / 1024).toFixed(1), "MB");
```

```bash
node escanear.js
```

```text saída
gravado: 150000 pontos, 2.1 MB
```

O começo do arquivo é um texto que descreve o resto: quantos pontos há e o que vem em cada um.

## Mostrar

```js cena.js
import * as THREE from "three";
import { PLYLoader } from "three/addons/loaders/PLYLoader.js";
import { cena, camera } from "./palco.js";

const geometria = await new PLYLoader().loadAsync("/morro.ply");
const nuvem = new THREE.Points(
  geometria,
  new THREE.PointsMaterial({
    size: 0.03,          // em unidades da cena
    vertexColors: true,  // usa a cor de cada ponto
  }),
);
cena.add(nuvem);
camera.position.set(4, 3.5, 6);
console.log("pontos:", geometria.attributes.position.count);
```

Aparece um morro com o topo claro e a base verde. Aproxime a câmera, e a "superfície" se desfaz em quadradinhos com espaço entre eles.

## O tamanho do ponto

| `sizeAttenuation` | `size` quer dizer | Efeito |
| --- | --- | --- |
| `true`, o padrão | Unidades da cena | Longe fica pequeno, como tudo |
| `false` | Pixels na tela | Todos iguais; ajuda a ver nuvens ralas |

Ponto grande demais vira uma massa. Pequeno demais deixa ver através do morro. Ajuste olhando da distância de uso.

## Milhões de pontos

Uma rua escaneada passa de cem milhões. Nenhuma página carrega isso de uma vez. O caminho:

1. **Sortear.** Um em cada dez pontos, escolhidos ao acaso, mostra a mesma forma.
2. **Dividir em blocos.** Cada bloco é um `Points`, e o Three.js pula os que estão fora da vista.
3. **Níveis.** De longe, poucos pontos por bloco. Ao chegar perto, busca os outros. O projeto aberto **Potree** faz isso com um arquivo preparado antes.

O primeiro passo cabe em uma linha, se os pontos já estiverem fora de ordem:

```js trecho
geometria.setDrawRange(0, 15000); // desenha só o começo da lista
```

Em um escaneamento, a lista vem em ordem de varredura, e o começo é só um canto. Embaralhe uma vez, ao preparar o arquivo.

## Pontos ou superfície

| Você quer | Use |
| --- | --- |
| Medir, conferir, arquivar | A nuvem, como veio |
| Aparência de foto | [Gaussian splatting](/conceitos/gaussian-splatting) |
| Luz, sombra, física | Uma malha, reconstruída no MeshLab ou no CloudCompare |

Um ponto não sabe para que lado está virado. Sem normais, a luz da cena não faz sentido para ele. Por isso o `PointsMaterial` nem tenta: ele mostra a cor gravada.

> [!nao] Coordenadas de mapa
>
> Escaneamentos de topografia usam números como 7.394.512,38. A placa tem precisão para uns sete dígitos, e os pontos **tremem** ou se amontoam. Subtraia o centro de todos ao preparar o arquivo, com precisão dupla, e guarde esse centro.

> [!atencao] Clique em pontos pede folga
>
> O [raio](/conceitos/raycaster) quase nunca acerta um ponto em cheio. Ajuste `raio.params.Points.threshold` para mais ou menos o espaço entre eles.
