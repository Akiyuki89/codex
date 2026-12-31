> [!definicao]
>
> O celular tem uma tela com **mais pixels** que muito monitor, uma placa de vídeo dezenas de vezes mais fraca e **nenhum ventilador**. Otimizar para ele não é apertar tudo um pouco. É escolher o que **não** fazer, principalmente por pixel, e o que não carregar.

> [!analogia] A mochila da trilha
>
> Em casa, a mochila de quinze quilos parece boa. Na primeira subida, também. Na terceira hora, cada quilo cobra o preço, e você descansa mais do que anda. Quem já fez trilha pesa **tudo** antes, e deixa em casa o que não vai usar.

```animacao
mochila-da-trilha-threejs
```

## Quantos pixels são

```js pixels.js
const aparelhos = [
  ["monitor Full HD", 1920, 1080, 1],
  ["celular de entrada", 360, 800, 2],
  ["celular bom", 393, 852, 3],
  ["celular topo de linha", 412, 915, 3.5],
];
for (const [nome, largura, altura, razao] of aparelhos) {
  const milhoes = (r) => ((largura * altura * r * r) / 1e6).toFixed(1).padStart(4);
  console.log(nome.padEnd(22), "| tela:", milhoes(razao), "milhões | limitando a 2:", milhoes(Math.min(razao, 2)), "| a 1,5:", milhoes(Math.min(razao, 1.5)));
}
```

```bash
node pixels.js
```

```text saída
monitor Full HD        | tela:  2.1 milhões | limitando a 2:  2.1 | a 1,5:  2.1
celular de entrada     | tela:  1.2 milhões | limitando a 2:  1.2 | a 1,5:  0.6
celular bom            | tela:  3.0 milhões | limitando a 2:  1.3 | a 1,5:  0.8
celular topo de linha  | tela:  4.6 milhões | limitando a 2:  1.5 | a 1,5:  0.8
```

O celular topo de linha pinta quase **o dobro** do monitor, se você deixar. Em uma tela de 6 polegadas, ninguém distingue 3,5 de 2. É a economia mais barata que existe: uma linha.

## Uma configuração por aparelho

```js cena.js
import * as THREE from "three";

export function escolherNivel() {
  const dedo = matchMedia("(pointer: coarse)").matches;
  const nucleos = navigator.hardwareConcurrency ?? 4;
  const memoria = navigator.deviceMemory ?? 4; // em GB; só alguns navegadores contam
  if (!dedo && nucleos >= 8) return "alto";
  if (dedo && (nucleos <= 4 || memoria <= 3)) return "baixo";
  return "medio";
}
const niveis = {
  alto: { razao: 2, sombra: 2048, detalhe: 64, amostras: true },
  medio: { razao: 1.5, sombra: 1024, detalhe: 32, amostras: true },
  baixo: { razao: 1, sombra: 0, detalhe: 16, amostras: false },
};
const nivel = new URLSearchParams(location.search).get("nivel") ?? escolherNivel();
const ajuste = niveis[nivel];
console.log("nível:", nivel, JSON.stringify(ajuste));

const renderer = new THREE.WebGLRenderer({ antialias: ajuste.amostras, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, ajuste.razao));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = ajuste.sombra > 0;
document.body.append(renderer.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 50);
camera.position.set(0, 1.5, 4.5);
camera.lookAt(0, 0, 0);
const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(2, 4, 3);
sol.castShadow = ajuste.sombra > 0;
sol.shadow.mapSize.setScalar(ajuste.sombra || 1);
const bola = new THREE.Mesh(new THREE.SphereGeometry(0.9, ajuste.detalhe, ajuste.detalhe / 2), new THREE.MeshStandardMaterial({ color: "tomato" }));
bola.castShadow = true;
const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "gray" }));
chao.position.y = -0.9;
chao.receiveShadow = true;
cena.add(sol, new THREE.AmbientLight("white", 0.6), bola, chao);
renderer.setAnimationLoop(() => renderer.render(cena, camera));
```

No console, forçando o nível mais baixo pelo endereço:

```text console
nível: baixo {"razao":1,"sombra":0,"detalhe":16,"amostras":false}
```

O nível adivinhado é só o **ponto de partida**. Os navegadores escondem de propósito o modelo exato do aparelho. Quem dá a palavra final é a medição, como na [resolução que se adapta](/conceitos/resolucao-adaptavel).

## O que cortar, na ordem

1. **`pixelRatio`** em 2, ou 1,5.
2. **Efeitos de tela.** Bloom, desfoque e oclusão pintam a tela várias vezes. No celular, em geral, nenhum.
3. **Sombra ao vivo.** Uma [sombra falsa](/conceitos/sombra-falsa) custa quase nada.
4. **Materiais físicos caros.** `transmission` desenha a cena de novo. `MeshStandardMaterial` com menos mapas, ou `MeshLambertMaterial`.
5. **Transparência empilhada.** Fumaça, folhagem, vidro sobre vidro.
6. **Texturas** pela metade do tamanho.

Triângulo vem depois de tudo isso.

## Calor

Depois de alguns minutos de esforço, o aparelho **reduz a própria velocidade** para não queimar. É comum perder um terço do desempenho. Um teste de trinta segundos não mostra nada disso.

- Limite a 30 quadros por segundo o que não é jogo.
- [Desenhe só quando algo muda](/conceitos/desenhar-sob-demanda).
- Deixe a placa com folga: mirar em 10 ms por quadro, e não em 16.

## Memória

O iPhone fecha a aba que passa do limite, e a pessoa vê a página **recarregar sozinha**. Não há aviso nem erro. Quase sempre são texturas grandes demais, várias cenas abertas ou falta de [`dispose`](/conceitos/dispose-no-threejs).

## Além da velocidade

| Cuidado | Por quê |
| --- | --- |
| `touch-action: none` no canvas | O dedo gira a cena em vez de rolar a página. Deixe uma borda livre para rolar |
| Altura com `100dvh`, e não `100vh` | A barra do navegador aparece e some |
| Não depender de `hover` | Dedo não paira |
| Botões de 44 pixels ou mais | Dedo não é mouse |
| Modelo só depois do toque, em rede lenta | Plano de dados é dinheiro |

> [!nao] Testei no simulador do navegador, e está liso
>
> O simulador imita o **tamanho** e usa a placa do seu computador. Abra no celular pela rede local, com `npm run dev -- --host`, e deixe rodando enquanto toma um café.

> [!atencao] Escolha o celular de teste
>
> Pegue um aparelho de quatro ou cinco anos atrás, dos baratos. Se nele está bom, em todos está. Muita equipe otimiza no telefone mais novo da sala, e depois se espanta com as reclamações.
