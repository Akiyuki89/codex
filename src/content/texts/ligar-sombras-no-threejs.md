> [!definicao]
>
> A sombra vem **desligada** no Three.js, porque custa caro. Para ela aparecer, quatro lugares precisam dizer "sim": o renderizador, a luz, o objeto que faz a sombra e o objeto que a recebe.

> [!analogia] A luz da garagem
>
> Há o disjuntor na rua, a chave geral, o interruptor da parede e o botão da própria lâmpada. Se **um** estiver desligado, fica tudo escuro, e nenhum deles avisa qual foi. O eletricista confere na ordem.

```animacao
luz-da-garagem-threejs
```

## Os quatro interruptores

```js cena.js
import * as THREE from "three";
import { cena, renderer, sol, aCadaQuadro } from "./palco.js";

renderer.shadowMap.enabled = true; // 1. o renderizador
sol.castShadow = true;             // 2. a luz

const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
cubo.position.y = 1;
cubo.castShadow = true;            // 3. quem faz a sombra

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 8),
  new THREE.MeshStandardMaterial({ color: "lightgray" }),
);
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;         // 4. quem recebe

cena.add(cubo, chao);

aCadaQuadro((segundos) => {
  cubo.rotation.set(segundos * 0.7, segundos, 0);
});
```

Aparece um cubo vermelho girando no ar, com a sombra dele no chão. A sombra muda de forma junto.

Um objeto pode ter **os dois**: `castShadow` e `receiveShadow`. Um braço faz sombra no peito e recebe a da cabeça.

## Um modelo inteiro

O grupo aceita `castShadow = true` sem reclamar, e isso não faz nada: quem tem superfície são as **malhas** lá dentro. Percorra:

```js grupo.js
import * as THREE from "three";

const modelo = new THREE.Group();
modelo.add(new THREE.Mesh(), new THREE.Group().add(new THREE.Mesh()));

const comSombra = () => {
  let n = 0;
  modelo.traverse((objeto) => { if (objeto.isMesh && objeto.castShadow) n++; });
  return n;
};

modelo.castShadow = true;
console.log("ligando no grupo:  ", comSombra(), "malhas com sombra");

modelo.traverse((objeto) => {
  if (objeto.isMesh) objeto.castShadow = objeto.receiveShadow = true;
});
console.log("ligando nas malhas:", comSombra(), "malhas com sombra");
```

```bash
node grupo.js
```

```text saída
ligando no grupo:   0 malhas com sombra
ligando nas malhas: 2 malhas com sombra
```

O método `traverse` está em [percorrer a cena](/conceitos/percorrer-a-cena).

## Só a sombra, sem o chão

Para pôr um produto sobre o fundo da página, use o `ShadowMaterial`: um plano **invisível** que só mostra a sombra.

```js trecho
const piso = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.ShadowMaterial({ opacity: 0.3 }), // força da sombra
);
piso.rotation.x = -Math.PI / 2;
piso.receiveShadow = true;
cena.add(piso);
```

## Se ainda não aparece

| Confira | Como |
| --- | --- |
| Os quatro interruptores | Um por um |
| O tipo da luz | Ambiente, hemisfério e área não fazem sombra |
| O material do chão | `MeshBasicMaterial` não mostra sombra |
| O objeto está dentro da área | Ligue o [ajudante da câmera](/conceitos/camera-da-sombra) |
| Outra luz | Uma ambiente forte apaga a sombra |

Se o objeto está a mais de 5 unidades do centro, o problema costuma ser a área. É o assunto do próximo artigo.

## Sombra parada

Se nada se mexe, não há por que refazer o mapa 60 vezes por segundo:

```js trecho
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true; // faz uma vez; repita quando algo mudar
```

Em uma vitrine com o produto parado, a sombra passa a custar quase nada.

Cada sombra tem ainda a sua força: `sol.shadow.intensity = 0.5` deixa a mancha pela metade, sem mexer nas luzes.

> [!nao] Ligar `castShadow` no chão
>
> O plano do chão faz sombra **nele mesmo**, e aparecem listras escuras. Chão, parede e teto quase sempre só recebem.

> [!atencao] Uma luz com sombra resolve
>
> Três luzes com sombra são três desenhos a mais da cena, e o olho só repara na mais forte. Dê sombra ao sol, e deixe o preenchimento e o contorno sem.
