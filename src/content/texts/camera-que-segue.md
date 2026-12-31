> [!definicao]
>
> Uma câmera que **segue** persegue um ponto preso ao personagem, como "três metros atrás e um acima". Em vez de grudar nele, ela se aproxima aos poucos, e isso tira os trancos do movimento.

> [!analogia] O balão da festa
>
> A criança corre com um balão amarrado ao pulso. Ela vira de repente, e o balão **demora um instante** para ir atrás. Ele nunca fica longe, e também nunca copia os pulos dela. É esse atraso que parece natural.

```animacao
balao-da-festa-threejs
```

## O carrinho

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

controles.enabled = false; // quem manda na câmera agora é este código

const carro = new THREE.Group();
const corpo = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.35, 1.6),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
corpo.position.y = 0.3;
const cabine = new THREE.Mesh(
  new THREE.BoxGeometry(0.7, 0.3, 0.8),
  new THREE.MeshStandardMaterial({ color: "white" }),
);
cabine.position.set(0, 0.6, 0.1);
carro.add(corpo, cabine);
cena.add(carro, new THREE.GridHelper(40, 40, "gray", "dimgray"));

for (let i = 0; i < 30; i++) {
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.7, 16),
    new THREE.MeshStandardMaterial({ color: "orange" }),
  );
  const angulo = (i / 30) * Math.PI * 2;
  cone.position.set(Math.sin(angulo) * 8, 0.35, Math.cos(angulo) * 8);
  cena.add(cone);
}

const atras = new THREE.Vector3(0, 1.6, 3.5);    // lugar da câmera, visto do carro
const aFrente = new THREE.Vector3(0, 0.6, -2);   // para onde olhar, visto do carro
const destino = new THREE.Vector3();
const alvo = new THREE.Vector3();
const alvoSuave = new THREE.Vector3();

aCadaQuadro((segundos, delta) => {
  const volta = segundos * 0.5;
  carro.position.set(Math.sin(volta) * 6.5, 0, Math.cos(volta) * 6.5);
  carro.rotation.y = volta - Math.PI / 2;
  carro.updateMatrixWorld();

  carro.localToWorld(destino.copy(atras));
  carro.localToWorld(alvo.copy(aFrente));

  const quanto = 1 - Math.exp(-4 * delta); // igual em qualquer tela
  camera.position.lerp(destino, quanto);
  alvoSuave.lerp(alvo, quanto * 1.5);
  camera.lookAt(alvoSuave);
});
```

A câmera anda atrás do carrinho vermelho enquanto ele dá voltas entre os cones. Como ele está sempre virando, ela atrasa um pouco e mostra a lateral.

## Passo a passo

**Um quadro da câmera**

```fluxo
Mover o personagem -> levar o ponto de trás para o mundo -> aproximar a câmera -> olhar para a frente dele
```

O método `localToWorld` responde: "três metros **atrás dele** é onde, no mundo?". Se o personagem gira, o ponto gira junto.

A ordem importa. Mova **primeiro** o personagem. Se a câmera se mexe antes, ela persegue a posição do quadro anterior, e a imagem treme.

## O número da suavidade

A conta `1 - Math.exp(-força * delta)` diz que parte do caminho andar neste quadro. Quanto falta depois de um tempo?

```js suavidade.js
for (const forca of [2, 4, 10]) {
  for (const quadros of [30, 120]) {
    let falta = 1;
    for (let i = 0; i < quadros / 2; i++) falta *= 1 - (1 - Math.exp(-forca / quadros));
    console.log(`força ${forca}, ${quadros} quadros por segundo:`.padEnd(38), `falta ${(falta * 100).toFixed(0)}% depois de meio segundo`);
  }
}
```

```bash
node suavidade.js
```

```text saída
força 2, 30 quadros por segundo:       falta 37% depois de meio segundo
força 2, 120 quadros por segundo:      falta 37% depois de meio segundo
força 4, 30 quadros por segundo:       falta 14% depois de meio segundo
força 4, 120 quadros por segundo:      falta 14% depois de meio segundo
força 10, 30 quadros por segundo:      falta 1% depois de meio segundo
força 10, 120 quadros por segundo:     falta 1% depois de meio segundo
```

Em cada força, a tela de 30 e a de 120 quadros dão o mesmo resultado. O motivo está em [suavizar sem depender do fps](/conceitos/suavizar-sem-depender-do-fps).

| Força | Sensação |
| --- | --- |
| 2 | Câmera de cinema, preguiçosa |
| 4 a 6 | Jogo de aventura |
| 10 ou mais | Quase grudada |

## Não atravessar paredes

Em um corredor, o ponto de trás pode cair **dentro da parede**. Lance um raio do personagem até a câmera. Se ele bater em algo antes, pare ali:

```js trecho
const raio = new THREE.Raycaster();
const direcao = destino.clone().sub(carro.position);
const distancia = direcao.length();
raio.set(carro.position, direcao.normalize());
raio.far = distancia;
const batida = raio.intersectObjects(paredes)[0];
if (batida) destino.copy(batida.point).addScaledVector(direcao, -0.2);
```

Os 20 centímetros de folga evitam que a câmera corte a parede com o `near`. O raio tem um [artigo próprio](/conceitos/raycaster).

## Câmera vista de cima

Em jogos vistos de cima, a câmera **não gira** com o personagem. Some um valor fixo à posição dele, como 8 para cima e 6 para trás, e aproxime a câmera do mesmo jeito.

> [!nao] Prender a câmera com `carro.add(camera)`
>
> Funciona, e a câmera copia **tudo**: cada solavanco, cada giro seco. Serve para a visão de dentro do carro. Para a de trás, dá enjoo em poucos segundos.

> [!atencao] Comece no lugar certo
>
> Antes do primeiro quadro, faça `camera.position.copy(destino)`. Sem isso, a cena abre com a câmera voando do centro até o personagem.
