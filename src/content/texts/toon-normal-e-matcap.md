> [!definicao]
>
> São três materiais que não buscam realismo. **Toon** faz a luz em degraus. **Normal** mostra em cores a direção da superfície. **Matcap** (*material capture*) copia a luz de uma imagem pronta.

> [!analogia] O livro de colorir
>
> A criança tem três lápis do mesmo tom: claro, médio e escuro. Ela não faz degradê. Escolhe **um dos três** para cada pedaço, e o desenho fica com cara de gibi. O Toon tem uma caixa com poucos lápis.

```animacao
livro-de-colorir-threejs
```

## Os três juntos

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.TorusKnotGeometry(0.42, 0.16, 160, 32);

// Toon: cinco degraus, do escuro ao claro
const tons = new Uint8Array([20, 50, 100, 170, 255]);
const degraus = new THREE.DataTexture(tons, 5, 1, THREE.RedFormat);
degraus.minFilter = degraus.magFilter = THREE.NearestFilter; // sem borrar
degraus.needsUpdate = true;
const toon = new THREE.MeshToonMaterial({ color: "hotpink", gradientMap: degraus });

// Matcap: uma bola pintada em um canvas
const tela = document.createElement("canvas");
tela.width = tela.height = 256;
const ctx = tela.getContext("2d");
const luz = ctx.createRadialGradient(90, 80, 5, 128, 128, 135);
luz.addColorStop(0, "#fff8e0");
luz.addColorStop(0.4, "#d98c3f");
luz.addColorStop(1, "#2b1020");
ctx.fillStyle = luz;
ctx.fillRect(0, 0, 256, 256);
const foto = new THREE.CanvasTexture(tela);
foto.colorSpace = THREE.SRGBColorSpace;
const matcap = new THREE.MeshMatcapMaterial({ matcap: foto });

[toon, new THREE.MeshNormalMaterial(), matcap].forEach((material, i) => {
  const no = new THREE.Mesh(forma, material);
  no.position.x = (i - 1) * 1.6;
  cena.add(no);
});
```

Aparecem três nós: um rosa com faixas de luz bem marcadas, um colorido como arco-íris e um que parece barro polido.

## Toon

Os degraus vêm de uma imagem minúscula, o `gradientMap`: aqui são cinco pixels, do escuro ao claro, e por isso há até cinco faixas.

O `NearestFilter` é indispensável. Sem ele, a placa mistura os pixels vizinhos, e as faixas viram um degradê. Se você não passar `gradientMap`, o material usa dois tons.

Falta o traço preto em volta, que é metade do estilo. Ele se faz com a casca pelo avesso, mostrada em [contornos e arestas](/conceitos/contornos-e-arestas).

## Normal

Cada cor é uma direção em relação à **câmera**:

```js direcoes.js
import * as THREE from "three";

const direcoes = { "para a direita": [1, 0, 0], "para cima": [0, 1, 0], "para você": [0, 0, 1] };
for (const [nome, n] of Object.entries(direcoes)) {
  const rgb = n.map((v) => Math.round((v * 0.5 + 0.5) * 255)); // de -1..1 para 0..255
  console.log(nome.padEnd(15), `rgb(${rgb.join(", ")})`);
}
```

```bash
node direcoes.js
```

```text saída
para a direita  rgb(255, 128, 128)
para cima       rgb(128, 255, 128)
para você       rgb(128, 128, 255)
```

Rosa, verde claro e lilás. É o material para conferir se uma peça tem [normais](/conceitos/normais-no-threejs) certas, e não precisa de luz.

## Matcap

A imagem é a foto de **uma bola** já iluminada. Para cada ponto da peça, o material pergunta: "na bola, que lugar aponta para este mesmo lado?", e copia a cor de lá. Barro, cera, metal e pele cabem em uma imagem pequena.

| | Matcap | Standard |
| --- | --- | --- |
| Luzes da cena | Ignora | Usa todas |
| Peso | Leve | Médio |
| Ao girar a câmera | A luz gira junto | A luz fica no lugar |
| Sombra recebida | Não mostra | Mostra |

Por isso ele aparece tanto em programas de escultura: a peça está sempre bem iluminada, de qualquer ângulo. E por isso não combina com um cenário em que as outras peças têm sol.

```ramos
Que estilo você quer?
Gibi, com faixas de luz -> MeshToonMaterial
Conferir a forma -> MeshNormalMaterial
Bonito sem nenhuma luz -> MeshMatcapMaterial
```

> [!nao] O Toon ficou todo da mesma cor
>
> Falta luz com direção. Só com `AmbientLight`, todo ponto recebe o mesmo tanto, e só há um degrau. Ponha uma `DirectionalLight` de lado.

> [!atencao] Fábrica de matcaps
>
> Desenhe uma bola no programa de pintura que você já usa, com a luz que quiser, em um quadrado de 256 pixels. Salve e use. O exemplo acima fez isso com um degradê de três cores.
