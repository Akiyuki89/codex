> [!definicao]
>
> A **`RectAreaLight`** é uma luz com **largura e altura**. Em vez de sair de um ponto, ela sai de um retângulo inteiro, e o reflexo na peça tem a forma desse retângulo.

> [!analogia] A janela e o furo na cortina
>
> Com a cortina fechada e um furinho, entra um risco de luz duro. Abra tudo: a mesma claridade entra **por uma área grande**, e a sala fica suave. No copo sobre a mesa, você vê o reflexo do retângulo da janela.

```animacao
janela-e-furo-na-cortina-threejs
```

## Duas janelas

```js cena.js
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { RectAreaLightHelper } from "three/addons/helpers/RectAreaLightHelper.js";
import { cena, sol } from "./palco.js";

RectAreaLightUniformsLib.init(); // tabelas que esta luz usa; uma vez só
sol.intensity = 0;

function janela(cor, x) {
  const luz = new THREE.RectAreaLight(cor, 6, 1.2, 2); // cor, força, largura, altura
  luz.position.set(x, 1.1, -0.9);
  luz.lookAt(0, 0.4, 0.8);             // esta luz tem frente
  luz.add(new RectAreaLightHelper(luz)); // desenha o retângulo aceso
  cena.add(luz);
}
janela("lightskyblue", -1.9);
janela("lightsalmon", 1.9);

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.MeshStandardMaterial({ color: "#888", roughness: 0.25 }),
);
chao.rotation.x = -Math.PI / 2;
const bola = new THREE.Mesh(
  new THREE.SphereGeometry(0.5, 48, 32),
  new THREE.MeshStandardMaterial({ color: "white", roughness: 0.2 }),
);
bola.position.set(0, 0.5, 0.6);
cena.add(chao, bola);
```

Aparecem dois painéis acesos, um azul e um salmão. O chão liso mostra o **reflexo comprido** de cada um, e a bola recebe as duas cores.

Diferente das outras luzes, esta se gira. `lookAt` vira a frente do retângulo para o ponto pedido.

## As regras

| Regra | Consequência |
| --- | --- |
| Precisa de `init()` | Sem ele, a cena fica escura ou com brilho errado |
| Só Standard e Physical | Lambert, Phong e Toon ignoram esta luz |
| Não tem sombra | Os objetos parecem flutuar |
| Só ilumina para a frente | Atrás do retângulo, nada |

No `WebGPURenderer`, a preparação tem outro nome. O caminho atual está na documentação da classe.

## Contornar a falta de sombra

Dá para somar uma `SpotLight` fraca no mesmo lugar, com sombra ligada. A área dá a suavidade, e o spot dá a sombra. Outra saída é a [sombra falsa](/conceitos/sombra-falsa), uma mancha macia embaixo da peça.

## Tamanho e força

A `intensity` aqui é o brilho de **cada pedaço** do retângulo. Uma janela maior com a mesma intensidade joga mais luz na sala:

```js total.js
import * as THREE from "three";

for (const [largura, altura] of [[1, 1], [2, 1], [2, 2]]) {
  const luz = new THREE.RectAreaLight("white", 5, largura, altura);
  console.log(`${largura} x ${altura}:`, luz.power.toFixed(0), "lúmens");
}
```

```bash
node total.js
```

```text saída
1 x 1: 16 lúmens
2 x 1: 31 lúmens
2 x 2: 63 lúmens
```

Para comparar tamanhos com a mesma luz total, defina `luz.power` depois de mudar a largura e a altura.

## Quando vale a pena

```ramos
O que você está iluminando?
Produto brilhante, carro, vidro -> RectAreaLight, pelo reflexo bonito
Sala com móveis e sombra -> luz assada em imagem
Cena aberta -> sol e mapa de ambiente
Muitos painéis de LED -> material emissivo e poucas luzes de área
```

Um painel decorativo, que só precisa **parecer** aceso, é uma malha com `MeshBasicMaterial`. Ele não ilumina nada, e muitas vezes ninguém percebe.

> [!nao] "Não ilumina nada"
>
> Confira nesta ordem: chamou `init()`? O material é Standard ou Physical? A frente está virada para a cena? O retângulo nasce olhando para o Z negativo.

> [!atencao] O mapa de ambiente faz parecido
>
> Um mapa de ambiente com retângulos claros dá reflexos iguais aos de estúdio, em qualquer quantidade, e custa menos que duas luzes de área. O `RoomEnvironment` é isso: uma sala de caixas acesas.
