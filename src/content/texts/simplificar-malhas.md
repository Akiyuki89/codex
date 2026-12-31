> [!definicao]
>
> **Simplificar** é reduzir o número de triângulos de uma malha mantendo a aparência. O programa junta pontos vizinhos, sempre escolhendo a troca que **menos muda** a forma.

> [!analogia] O caricaturista
>
> Com quinze traços, ele desenha alguém que todos reconhecem. Não são quinze traços quaisquer: são o queixo, o cabelo, os óculos. A **testa lisa** ele nem risca. Um desenho ruim gasta a tinta no lugar em que nada acontece.

```animacao
caricaturista-threejs
```

## O mesmo vaso, quatro vezes

O `vaso.glb` tem 120 mil triângulos, muito além do que um vaso precisa:

```bash
npx @gltf-transform/cli simplify public/vaso.glb public/vaso-b.glb --ratio 0.1 --error 0.001
npx @gltf-transform/cli simplify public/vaso.glb public/vaso-c.glb --ratio 0.01 --error 0.01
npx @gltf-transform/cli simplify public/vaso.glb public/vaso-d.glb --ratio 0.002 --error 0.1
```

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles } from "./palco.js";

const carregador = new GLTFLoader();
const arquivos = ["vaso", "vaso-b", "vaso-c", "vaso-d"];
for (const [i, nome] of arquivos.entries()) {
  const { scene } = await carregador.loadAsync(`/${nome}.glb`);
  let malha;
  scene.traverse((objeto) => { if (objeto.isMesh) malha = objeto; });
  console.log(nome.padEnd(7), (malha.geometry.index.count / 3).toLocaleString("pt-BR"), "triângulos");

  scene.position.set((i - 1.5) * 2, 0, 0);
  const linhas = new THREE.LineSegments(
    new THREE.WireframeGeometry(malha.geometry),
    new THREE.LineBasicMaterial({ color: "white", transparent: true, opacity: 0.35 }),
  );
  linhas.position.set((i - 1.5) * 2, -2.6, 0); // embaixo, só o esqueleto
  cena.add(scene, linhas);
}
camera.position.set(0, 1.5, 9);
controles.target.set(0, -0.2, 0);
```

O console conta os triângulos de cada um:

```text console
vaso    120.000 triângulos
vaso-b  11.999 triângulos
vaso-c  1.199 triângulos
vaso-d  239 triângulos
```

Na fileira de cima, os três primeiros vasos parecem iguais. Só o quarto mostra quinas no contorno. Embaixo, as linhas revelam a diferença que o olho não viu.

## Os dois botões

| | O que diz | Exemplo |
| --- | --- | --- |
| `--ratio` | Quanto **tentar** manter | `0.1` é um décimo |
| `--error` | Quanto a forma **pode** mudar, em relação ao tamanho | `0.001` é um milésimo |

O programa para no que vier **primeiro**. Pediu 1% com um erro minúsculo? Ele vai parar bem antes, porque não consegue sem deformar. O erro é o freio de segurança.

## Quanto tirar

Decida pela **distância**. Um vaso que ocupa 200 pixels na tela não mostra 120 mil triângulos: são três por pixel.

```js conta.js
for (const pixels of [800, 200, 50]) {
  const area = pixels * pixels * 0.6; // o vaso não enche o quadrado
  console.log(`${pixels} px de altura: ${(120000 / 2 / area).toFixed(2)} triângulos por pixel com o original`);
}
```

```bash
node conta.js
```

```text saída
800 px de altura: 0.16 triângulos por pixel com o original
200 px de altura: 2.50 triângulos por pixel com o original
50 px de altura: 40.00 triângulos por pixel com o original
```

Mais de um triângulo por pixel é trabalho que ninguém vê, e ainda faz a imagem cintilar.

## Devolver o detalhe

Rugas, parafusos e costuras não precisam ser forma. O método dos estúdios:

**Alta e baixa**

```fluxo
Modelo pesado, com tudo -> cópia simplificada -> gravar o relevo em um mapa de normal -> usar a cópia com o mapa
```

O nome disso no Blender é *bake* de *Normal*, com *Selected to Active*. A luz passa a ver os detalhes, e a placa desenha poucos triângulos. O mapa está em [mapas de cor, normal e metal](/conceitos/mapas-de-cor-normal-e-metal).

## Onde dá errado

- **Contorno.** O meio engana, a borda não. Olhe o objeto contra um fundo claro.
- **Emendas da textura.** Se os pontos da borda da UV mudam de lugar, a imagem escorrega. O programa protege essas bordas, e por isso peças muito recortadas reduzem pouco.
- **Dobras.** Cotovelo e joelho precisam de triângulos para dobrar. Simplifique menos os personagens.
- **Peças pequenas.** Um parafuso pode sumir. Separe e trate à parte.

> [!nao] O arquivo diminuiu, e a cena continua lenta
>
> Os triângulos raramente são o único problema. Cem objetos com cem materiais pesam mais que um objeto com cem mil triângulos. Meça os pedidos de desenho antes de cortar mais.

> [!atencao] Faça três versões
>
> A cheia para perto, a média para o meio, a mínima para o horizonte. O Three.js troca sozinho conforme a distância, com o objeto `LOD`. O visitante só vê a versão certa.
