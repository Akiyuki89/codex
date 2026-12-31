> [!definicao]
>
> Um efeito de **clima** é uma caixa cheia de partículas em volta da câmera. Cada uma desce. Quando passa do chão, **reaparece no alto**. A quantidade nunca muda, e ninguém percebe que são sempre as mesmas.

> [!analogia] O globo de neve
>
> Aquela lembrança de viagem, com uma casinha dentro. Você balança, e neva por um minuto. São sempre os **mesmos flocos**: eles caem, você vira, eles caem de novo. Não entra floco novo nenhum.

```animacao
globo-de-neve-threejs
```

## Neve

```js neve.js
import * as THREE from "three";
import { cena, camera, controles, sol, aCadaQuadro } from "./palco.js";

const TOTAL = 4000, LADO = 16, ALTURA = 8;
const flocos = Array.from({ length: TOTAL }, () => ({
  x: THREE.MathUtils.randFloatSpread(LADO),
  z: THREE.MathUtils.randFloatSpread(LADO) - 4, // à frente da câmera
  comeco: Math.random() * ALTURA,
  pressa: THREE.MathUtils.randFloat(0.5, 1.1), // unidades por segundo
  fase: Math.random() * Math.PI * 2,           // cada um balança na sua hora
}));

const lugares = new THREE.BufferAttribute(new Float32Array(TOTAL * 3), 3);
lugares.setUsage(THREE.DynamicDrawUsage); // avisa que vai mudar sempre
const neve = new THREE.Points(
  new THREE.BufferGeometry().setAttribute("position", lugares),
  new THREE.PointsMaterial({ color: "white", size: 0.045 }),
);
neve.frustumCulled = false;
cena.add(neve);

aCadaQuadro((segundos) => {
  flocos.forEach((f, i) => {
    const caiu = (f.comeco + f.pressa * segundos) % ALTURA; // passou do chão? volta ao topo
    const balanco = Math.sin(segundos + f.fase) * 0.25;
    lugares.setXYZ(i, f.x + balanco, ALTURA - caiu, f.z + balanco);
  });
  lugares.needsUpdate = true;
});

// o cenário: chão branco, pinheiros, noite
cena.background = new THREE.Color("#26324a");
cena.fog = new THREE.Fog("#26324a", 6, 18);
sol.intensity = 1;
const chao = new THREE.Mesh(new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "aliceblue" }));
const verde = new THREE.MeshStandardMaterial({ color: "darkgreen" });
cena.add(chao);
for (const [x, z, h] of [[-2, -1, 2.4], [0.5, -3, 3], [2.4, -0.5, 1.8], [-4, -4, 3], [4, -4, 2.6]]) {
  const pinheiro = new THREE.Mesh(new THREE.ConeGeometry(h * 0.3, h, 12), verde);
  pinheiro.position.set(x, h / 2, z);
  cena.add(pinheiro);
}
camera.position.set(0, 1.8, 7);
controles.target.set(0, 1.6, 0);
```

Noite azulada, cinco pinheiros e flocos em todas as distâncias. Os de perto parecem maiores e mais rápidos.

## A volta sem if

O sinal `%` devolve o **resto da divisão**, e é ele que manda o floco de volta:

```js volta.js
const ALTURA = 8;
for (const segundos of [0, 3, 6, 9, 12]) {
  const caiu = (5 + 1 * segundos) % ALTURA; // começou 5 abaixo do topo, desce 1 por segundo
  console.log(`${segundos} s: altura ${ALTURA - caiu}`);
}
```

```bash
node volta.js
```

```text saída
0 s: altura 3
3 s: altura 8
6 s: altura 5
9 s: altura 2
12 s: altura 7
```

Do 3 para o 0 ele não desce: chega a 0 e ressurge em 8. Como a altura sai do **tempo**, e não de uma soma quadro a quadro, a neve cai igual em qualquer computador.

## Chuva é risco

A gota cai tão depressa que o olho vê um traço. Troque os pontos por **linhas curtas**, duas pontas por gota:

```js chuva.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const TOTAL = 3000, ALTURA = 10, RISCO = 0.35;
const pontas = [];
for (let i = 0; i < TOTAL; i++) {
  const x = THREE.MathUtils.randFloatSpread(14), z = THREE.MathUtils.randFloatSpread(14);
  const y = Math.random() * ALTURA;
  pontas.push(x, y, z, x + 0.03, y + RISCO, z); // embaixo e em cima, um pouco torta
}
const forma = new THREE.BufferGeometry();
forma.setAttribute("position", new THREE.Float32BufferAttribute(pontas, 3));
const tinta = new THREE.LineBasicMaterial({ color: "lightsteelblue", transparent: true, opacity: 0.45 });

// duas cópias empilhadas: quando uma sai por baixo, a outra já cobre
const chuva = new THREE.Group();
const metade = new THREE.LineSegments(forma, tinta);
const outra = metade.clone();
outra.position.y = ALTURA;
cena.add(chuva.add(metade, outra));

aCadaQuadro((segundos) => {
  chuva.position.set(camera.position.x, -((segundos * 9) % ALTURA) - 3, camera.position.z);
});
```

Aqui nenhuma gota é recalculada. O **bloco inteiro** desce e volta, e a segunda cópia esconde a emenda. São duas chamadas de desenho e quase nenhuma conta.

O grupo também segue a câmera. Chove só em volta de quem olha, e parece chover no mundo todo.

## Qual receita

| | Neve | Chuva | Poeira |
| --- | --- | --- | --- |
| Desenho | Ponto macio | Risco curto | Ponto minúsculo |
| Velocidade | 0,5 a 1 | 7 a 10 | Quase zero |
| Onde | Na cena toda | Em volta da câmera | No feixe de luz |

Para a poeira, 200 pontos com `opacity: 0.3` perto de uma janela já bastam. Ela só convence onde a luz bate.

## O que completa a cena

- **Neblina.** Esconde o fim da caixa de partículas. Veja [neblina](/conceitos/neblina-no-threejs).
- **Chão molhado.** Baixe o `roughness` do piso, e ele passa a refletir.
- **Som.** Um chiado de chuva convence mais que o dobro de gotas.

> [!nao] Neva dentro de casa
>
> As partículas não sabem que existe um telhado. O jeito barato é não criar flocos na área da casa. Quando a câmera entra, esconda a neve e deixe só a que se vê pela janela, em outro grupo.

> [!atencao] Respeite quem pediu menos movimento
>
> Milhares de pontos caindo cansam, e em algumas pessoas dão enjoo. Com [movimento reduzido](/conceitos/menos-movimento-no-3d), mostre os flocos parados ou bem poucos.
