> [!definicao]
>
> Um **motor de física** é um programa que calcula **como corpos se movem**: caem, batem, giram, escorregam e param. Ele não desenha nada. Trabalha ao lado do Three.js e entrega, a cada instante, o lugar e o giro de cada corpo.

> [!analogia] A fila de dominós
>
> Você empurra **uma** peça. O resto acontece sozinho: cada uma bate na próxima, tomba e fica encostada. Você não planejou o caminho de nenhuma. Só montou a fila e deu o primeiro toque. O motor é quem sabe o que vem depois do toque.

```animacao
fila-de-dominos-threejs
```

## Até onde dá para ir sem motor

Para bolas que caem e quicam, a conta cabe em um laço:

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const GRAVIDADE = -9.81, RAIO = 0.25;
const bolas = Array.from({ length: 30 }, () => {
  const malha = new THREE.Mesh(
    new THREE.SphereGeometry(RAIO, 24, 16),
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(Math.random(), 0.7, 0.55) }),
  );
  malha.position.set(THREE.MathUtils.randFloatSpread(3), 2 + Math.random() * 3, THREE.MathUtils.randFloatSpread(3));
  cena.add(malha);
  return { malha, queda: 0 };
});
const chao = new THREE.Mesh(new THREE.CircleGeometry(4, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "slategray" }));
cena.add(chao);
camera.position.set(0, 3, 8);

aCadaQuadro((segundos, delta) => {
  for (const bola of bolas) {
    bola.queda += GRAVIDADE * delta;              // a gravidade muda a velocidade
    bola.malha.position.y += bola.queda * delta;  // a velocidade muda o lugar
    if (bola.malha.position.y < RAIO) {           // tocou o chão?
      bola.malha.position.y = RAIO;
      bola.queda *= -0.7;                         // volta com 70% da força
    }
  }
});
```

As trinta bolas caem e quicam, cada vez mais baixo. Olhe duas que se cruzam: elas **se atravessam**. Este programa só conhece o chão.

## O que falta

Fazer uma bola desviar da outra pede comparar **todas com todas**. A lista cresce depressa:

```js pares.js
for (const n of [10, 100, 1000, 10000]) {
  console.log(String(n).padStart(5), "corpos:", (n * (n - 1) / 2).toLocaleString("pt-BR"), "pares para conferir");
}
```

```bash
node pares.js
```

```text saída
   10 corpos: 45 pares para conferir
  100 corpos: 4.950 pares para conferir
 1000 corpos: 499.500 pares para conferir
10000 corpos: 49.995.000 pares para conferir
```

E achar o encontro é só o começo. Uma caixa que cai de quina **gira**. Uma pilha de dez precisa ficar em pé, sem tremer. O gelo escorrega, e a borracha agarra. É aí que o motor se paga:

| Tarefa | Na mão | Motor |
| --- | --- | --- |
| Bola que quica no chão | Cinco linhas | Exagero |
| Bola contra bola | Dá trabalho | Pronto |
| Caixa que tomba e para em pé | Muito difícil | Pronto |
| Pilha, corrente, porta, carro | Meses | Pronto |

## Como os dois trabalham juntos

**A cada quadro**

```fluxo
o motor anda um passo -> diz lugar e giro de cada corpo -> você copia para as malhas -> o Three.js desenha
```

São **dois mundos**. No mundo da física, a cadeira pode ser uma caixa só. No mundo do desenho, ela tem pés, encosto e tecido. O que os liga é a cópia de lugar e giro.

## Preciso mesmo?

```ramos
O que a sua página faz?
Mostra um produto que gira -> sem motor
Abre portas e gavetas com hora marcada -> animação, sem motor
Personagem que anda e não atravessa parede -> talvez: veja Octree e BVH
Objetos que caem, batem e empilham -> motor
Carro, corda, boneco que despenca -> motor
```

Uma animação é um filme: sai sempre igual. A física é uma partida: ninguém sabe o resultado, nem você. Se a tampa **tem** de cair no lugar certo, anime. Não simule.

A alternativa para personagens está em [Octree e BVH](/conceitos/octree-e-bvh).

> [!nao] Usar as medidas do modelo, e não as do mundo
>
> O motor conta em **metros, quilos e segundos**. Uma xícara de 10 unidades é, para ele, um prédio de três andares, e cai devagar, como prédio. Ajuste a escala dos modelos antes de ligar a física.

> [!atencao] Física falsa bem feita
>
> Uma mola na câmera, um balanço de seno na placa, uma queda com curva de aceleração: muita coisa que parece física é [animação com curva](/conceitos/curvas-de-aceleracao-no-3d). Custa menos e sai como você quer.
