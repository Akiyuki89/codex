> [!definicao]
>
> Além da caixa e da esfera, o Three.js traz um **catálogo** de formas calculadas: rosca, cone, cápsula, anel, nó, sólidos de poucas faces e formas que nascem de um desenho seu.

> [!analogia] As fôrmas de biscoito
>
> Na gaveta há estrela, coração, anel e boneco. Antes de esculpir a massa com a faca, você **olha a gaveta**. Muitas vezes a fôrma já existe, ou duas delas juntas resolvem.

```animacao
formas-de-biscoito-threejs
```

## Redondas

| Classe | Números, na ordem | Boa para |
| --- | --- | --- |
| `SphereGeometry` | raio | Bolas, planetas |
| `CylinderGeometry` | raio de cima, de baixo, altura | Colunas, latas, moedas |
| `ConeGeometry` | raio, altura | Pinheiros, setas |
| `CapsuleGeometry` | raio, altura da parte reta | Personagens de treino, pílulas |
| `TorusGeometry` | raio da rosca, raio do tubo | Roscas, pneus, aros |
| `TorusKnotGeometry` | raio, raio do tubo | Testar materiais |

Na cápsula, a altura é só do meio. Raio 0,5 com altura 1 dá uma cápsula de **2** de altura, porque cada ponta soma meio.

## Planas

| Classe | Números | Boa para |
| --- | --- | --- |
| `PlaneGeometry` | largura, altura | Chão, quadro, tela |
| `CircleGeometry` | raio | Tampa, marca no chão |
| `RingGeometry` | raio de dentro, raio de fora | Alvo, anel de Saturno |

As planas têm **um lado só**. Vistas por trás, somem. Todas nascem em pé, de frente para o eixo Z.

## Poucas faces

`TetrahedronGeometry` (4 faces), `OctahedronGeometry` (8), `DodecahedronGeometry` (12) e `IcosahedronGeometry` (20) lembram dados de jogo. O primeiro número é o raio. O segundo é o **detalhe**, que divide cada face em menores e empurra tudo para o raio:

```js detalhe.js
import * as THREE from "three";

for (const detalhe of [0, 1, 2, 4]) {
  const bola = new THREE.IcosahedronGeometry(1, detalhe);
  console.log(`detalhe ${detalhe}:`, bola.attributes.position.count / 3, "triângulos");
}
```

```bash
node detalhe.js
```

```text saída
detalhe 0: 20 triângulos
detalhe 1: 80 triângulos
detalhe 2: 180 triângulos
detalhe 4: 500 triângulos
```

Com detalhe 4, o icosaedro vira uma esfera de triângulos quase iguais. A `SphereGeometry` comum aperta triângulos nos polos.

## Nascidas de um desenho

| Classe | O que faz |
| --- | --- |
| [`ShapeGeometry`](/conceitos/shape-e-extrudegeometry) | Preenche um desenho plano |
| [`ExtrudeGeometry`](/conceitos/shape-e-extrudegeometry) | Dá espessura ao desenho |
| [`TubeGeometry`](/conceitos/curvas-e-tubegeometry) | Passa um tubo por uma curva |
| [`LatheGeometry`](/conceitos/lathegeometry) | Gira um perfil, como em um torno |

E há as auxiliares [`EdgesGeometry` e `WireframeGeometry`](/conceitos/contornos-e-arestas), feitas para linhas.

## No pacote de addons

```js cena.js
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { cena } from "./palco.js";

const formas = [
  new THREE.ConeGeometry(0.4, 0.9),
  new THREE.CapsuleGeometry(0.3, 0.4, 8, 24),
  new THREE.TorusGeometry(0.35, 0.14, 16, 48),
  new RoundedBoxGeometry(0.7, 0.7, 0.7, 4, 0.12),
  new THREE.IcosahedronGeometry(0.45),
  new THREE.TorusKnotGeometry(0.28, 0.1, 96, 16),
];

formas.forEach((forma, i) => {
  const tinta = new THREE.MeshStandardMaterial({ color: `hsl(${i * 55}, 70%, 60%)` });
  const peca = new THREE.Mesh(forma, tinta);
  peca.position.set((i % 3 - 1) * 1.3, i < 3 ? 0.7 : -0.7, 0);
  cena.add(peca);
});
```

Aparecem seis formas coloridas em duas filas. A caixa de cantos arredondados é a mais útil do pacote: um canto vivo perfeito quase não existe no mundo, e a borda curva pega um risco de luz que dá realismo. `segmentos` e `raio` são os dois últimos números.

## O que ela lembra de si

```js parametros.js
import * as THREE from "three";

const rosca = new THREE.TorusGeometry(0.35, 0.14, 16, 48);
console.log(rosca.type, rosca.parameters);

rosca.parameters.radius = 2; // não faz efeito nenhum
rosca.computeBoundingBox();
console.log("largura continua:", (rosca.boundingBox.max.x * 2).toFixed(2));
```

```bash
node parametros.js
```

```text saída
TorusGeometry {
  radius: 0.35,
  tube: 0.14,
  radialSegments: 16,
  tubularSegments: 48,
  arc: 6.283185307179586,
  thetaStart: 0,
  thetaLength: 6.283185307179586
}
largura continua: 0.98
```

> [!nao] Mudar `parameters` esperando a forma mudar
>
> Aquilo é só um recibo do pedido. Para outra medida, crie outra geometria e troque: `peca.geometry.dispose(); peca.geometry = nova;`. Para só aumentar ou achatar, use `scale`.

> [!atencao] Nenhuma serve?
>
> Junte duas ou três em um [grupo](/conceitos/group-no-threejs) antes de partir para um programa de modelagem. Um robô inteiro cabe em caixas, cilindros e uma esfera.
