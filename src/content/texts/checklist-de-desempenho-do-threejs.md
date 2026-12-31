> [!definicao]
>
> Otimizar é uma **ordem**, e não uma lista de truques. Cada truque resolve **um** tipo de problema, e aplicado no lugar errado só complica o código. Este roteiro junta o módulo inteiro: primeiro o diagnóstico, depois os consertos, do mais barato ao mais trabalhoso.

> [!analogia] A vistoria antes da viagem
>
> Pneu, óleo, água, farol, documento. Nessa ordem, em cinco minutos, no **posto**, e não na estrada. O mecânico não troca o motor porque o carro está puxando para um lado: calibra o pneu e vê se resolveu. Quase sempre resolveu.

```animacao
vistoria-da-viagem-threejs
```

## O diagnóstico, em cinco minutos

**Antes de mexer em qualquer coisa**

```fluxo
Anotar -> média e piores 5%, no aparelho fraco
renderer.info -> pedidos, triângulos, texturas
Encolher a janela -> melhorou? São pixels
Esconder objetos -> melhorou? São pedidos ou vértices
Nada mudou -> aba Performance: é o seu JavaScript
```

Este pedaço de código faz o resumo no console, com um palpite. Cole em qualquer projeto:

```js laudo.js
export function laudo(renderer) {
  const { render, memory, programs } = renderer.info;
  const regras = [
    [renderer.getPixelRatio() > 2, "pixelRatio acima de 2: limite com Math.min(devicePixelRatio, 2)"],
    [render.calls > 500, `${render.calls} pedidos: use instâncias ou junte geometrias`],
    [render.triangles > 1e6, `${(render.triangles / 1e6).toFixed(1)} milhões de triângulos: simplifique ou use LOD`],
    [memory.geometries > 300, `${memory.geometries} geometrias: divida as iguais, e confira o dispose`],
    [memory.textures > 60, `${memory.textures} texturas: junte em atlas`],
    [(programs?.length ?? 0) > 30, `${programs?.length} shaders: padronize os materiais`],
  ];
  const achados = regras.filter(([ruim]) => ruim).map(([, texto]) => texto);
  return achados.length ? achados : ["nada fora do comum: olhe efeitos, sombras e transparência"];
}
```

Uma cena com quatro problemas, para ver o laudo trabalhar:

```js cena.js
import * as THREE from "three";
import { laudo } from "./laudo.js";
import { cena, camera, renderer } from "./palco.js";

for (let i = 0; i < 700; i++) { // tudo separado, de propósito
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.1, 48, 24), new THREE.MeshStandardMaterial({ color: "coral" }));
  bola.position.setFromSphericalCoords(1.5, Math.acos(1 - (2 * i) / 700), i * 2.4);
  cena.add(bola);
}
renderer.setPixelRatio(3);
renderer.render(cena, camera);
laudo(renderer).forEach((linha) => console.log("-", linha));
renderer.setPixelRatio(1);
```

No console:

```text console
- pixelRatio acima de 2: limite com Math.min(devicePixelRatio, 2)
- 700 pedidos: use instâncias ou junte geometrias
- 1.5 milhões de triângulos: simplifique ou use LOD
- 700 geometrias: divida as iguais, e confira o dispose
```

## Conserto de uma linha

Faça estes sempre, com ou sem problema:

- `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`.
- Geometria e material criados **fora** dos laços.
- Nada de `new` dentro da função do quadro.
- `far` da câmera no tamanho da cena.
- Sombra parada? `renderer.shadowMap.autoUpdate = false`.
- Objeto parado? `matrixAutoUpdate = false`.

## Conserto por sintoma

| Sintoma | Primeiro | Depois |
| --- | --- | --- |
| Pixels demais | Resolução dos efeitos pela metade | [Resolução adaptável](/conceitos/resolucao-adaptavel) |
| Pedidos demais | [InstancedMesh](/conceitos/instancedmesh) | [BatchedMesh](/conceitos/batchedmesh), atlas |
| Vértices demais | Simplificar o modelo | [LOD](/conceitos/lod-no-threejs) |
| JavaScript pesado | Contas a cada N quadros | BVH, worker |
| Trancos soltos | [Compilar antes](/conceitos/compilar-shaders-antes) | Reaproveitar objetos |
| Demora para abrir | Draco ou Meshopt, KTX2 | Carregar por partes |
| Piora com o tempo | [dispose](/conceitos/dispose-no-threejs) | Memória do celular, calor |
| Bateria no fim | [Desenhar sob demanda](/conceitos/desenhar-sob-demanda) | 30 quadros por segundo |

## O que não adianta

- Trocar para WebGPU esperando que resolva **pixels**.
- Cortar triângulos de uma cena com poucos triângulos.
- Diminuir o JPG da textura sem diminuir as **dimensões**: na placa, ele ocupa o mesmo.
- Minificar o JavaScript: melhora a abertura, e não o quadro.
- Juntar **tudo** em uma malha só.

## Antes de publicar

```ramos
Passou em todas?
Cinco minutos no celular fraco, sem piorar -> calor sob controle
Abrir e fechar dez vezes, memória igual -> sem vazamento
Aba escondida, consumo zero -> laço pausado
Rede lenta, algo na tela em três segundos -> carregamento em partes
Sem WebGL, a página faz sentido -> plano B
```

> [!nao] Fiz oito otimizações em uma tarde, e não sei qual funcionou
>
> Então não sabe qual pode **desfazer**. Cada uma deixou o código mais difícil. Volte, aplique uma por vez, anote o número, e jogue fora as que não mexeram em nada.

> [!atencao] Um limite no robô
>
> Guarde os números do `laudo` em um teste automático, com um teto para pedidos e triângulos. A cena engorda aos poucos, um enfeite por semana, e ninguém percebe até o dia em que o cliente percebe.
