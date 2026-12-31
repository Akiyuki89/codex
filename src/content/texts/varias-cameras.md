> [!definicao]
>
> Uma cena pode ter **quantas câmeras** você quiser. Cada chamada de `render` usa uma, e o `setViewport` diz em que parte da tela ela desenha. Com duas chamadas no mesmo quadro, você tem duas vistas ao vivo.

> [!analogia] A mesa do porteiro
>
> Um prédio, várias câmeras, e um monitor dividido em quadradinhos. A garagem aparece em um, a entrada em outro. O prédio é **um só**. O que muda é de onde se olha e **em que quadrinho** a imagem aparece.

```animacao
mesa-do-porteiro-threejs
```

## Um minimapa

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, controles } from "./palco.js";

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 12),
  new THREE.MeshStandardMaterial({ color: "seagreen" }),
);
chao.rotation.x = -Math.PI / 2;
cena.add(chao);
for (let i = 0; i < 9; i++) {
  const casa = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.6 + (i % 3) * 0.5, 1),
    new THREE.MeshStandardMaterial({ color: "burlywood" }),
  );
  casa.position.set(((i % 3) - 1) * 3, casa.geometry.parameters.height / 2, (Math.floor(i / 3) - 1) * 3);
  cena.add(casa);
}

// uma seta que só o minimapa enxerga
const seta = new THREE.Mesh(
  new THREE.ConeGeometry(0.6, 1.6, 3),
  new THREE.MeshBasicMaterial({ color: "red" }),
);
seta.layers.set(1);
cena.add(seta);

const deCima = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.1, 50);
deCima.position.set(0, 20, 0);
deCima.up.set(0, 0, -1); // o que fica "para cima" no mapa
deCima.lookAt(0, 0, 0);
deCima.layers.enable(1);

camera.position.set(4, 3, 6);

renderer.setAnimationLoop(() => {
  controles.update();
  seta.position.set(camera.position.x, 5, camera.position.z).clampScalar(-5.5, 5.5);
  seta.rotation.set(-Math.PI / 2, 0, controles.getAzimuthalAngle());

  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
  renderer.render(cena, camera);

  const lado = 180;
  const x = innerWidth - lado - 16;
  const y = innerHeight - lado - 16; // conta de baixo para cima
  renderer.setScissorTest(true);
  renderer.setViewport(x, y, lado, lado);
  renderer.setScissor(x, y, lado, lado);
  renderer.render(cena, deCima);
});
```

No canto de cima, à direita, aparece o quarteirão visto de cima, com um triângulo vermelho que anda e gira junto com você.

## Viewport e scissor

Os dois recebem o mesmo retângulo e fazem coisas diferentes:

| | Faz |
| --- | --- |
| `setViewport(x, y, largura, altura)` | Encolhe a imagem para caber no retângulo |
| `setScissor(x, y, largura, altura)` | Proíbe mexer fora do retângulo |
| `setScissorTest(true)` | Liga a proibição |

Sem o *scissor*, a limpeza da tela que acontece antes do segundo desenho **apaga o primeiro**.

O `y` começa **embaixo**, ao contrário do CSS. Os valores são em pixels de CSS: o Three.js multiplica pela densidade da tela.

## Tela dividida

Para dois jogadores, cada um com a sua metade, lembre da proporção:

```js trecho
const jogadores = [camera, camera.clone()];
renderer.setScissorTest(true);
jogadores.forEach((olhar, i) => {
  const altura = innerHeight / 2;
  olhar.aspect = innerWidth / altura; // a metade da tela tem outra proporção
  olhar.updateProjectionMatrix();
  renderer.setViewport(0, i * altura, innerWidth, altura);
  renderer.setScissor(0, i * altura, innerWidth, altura);
  renderer.render(cena, olhar);
});
```

## Trocar de câmera

Trocar não pede nada de especial: guarde a câmera atual em uma variável e passe essa variável para o `render`.

```js trecho
let ativa = camera;
addEventListener("keydown", (evento) => {
  if (evento.key === "c") ativa = ativa === camera ? deCima : camera;
});
aCadaQuadro(() => renderer.render(cena, ativa));
```

## Quanto custa

Duas vistas são **dois desenhos completos** da cena, com os mesmos pedidos à placa. Só a pintura pesa menos, porque o minimapa tem poucos pixels. Para aliviar:

- tire do minimapa a grama, as pessoas e os enfeites, com [layers](/conceitos/visibilidade-e-camadas);
- desenhe o minimapa a cada cinco quadros, em uma textura à parte;
- em um mapa que não muda, use uma **foto** e mova só a seta.

O mapa de sombra não precisa ser refeito para a segunda câmera, porque ele depende da luz. O Three.js refaz mesmo assim. Desligue `renderer.shadowMap.autoUpdate` antes do segundo `render`.

> [!nao] Uma vista sai achatada
>
> A câmera tem o `aspect` da tela inteira, e o retângulo tem outra proporção. Cada câmera precisa do `aspect` do **seu** retângulo.

> [!atencao] Para vários quadros separados na página
>
> Uma loja com doze produtos não precisa de doze canvas. Um só, com este mesmo recurso, desenha todos. Está em [vários canvas e várias cenas](/conceitos/varios-canvas-e-cenas).
