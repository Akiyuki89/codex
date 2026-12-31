> [!definicao]
>
> O **lil-gui** é um painel pequeno que aparece no canto da tela. Cada linha controla uma variável do seu código **enquanto a cena roda**. Ele vem junto com os addons do Three.js.

> [!analogia] A mesa de som
>
> Antes do show, o técnico mexe nos botões **ouvindo** a banda. Sobe o grave, baixa a voz, volta um pouco. Ninguém acerta o som escrevendo números em um papel e pedindo para tocarem de novo a cada mudança.

```animacao
mesa-de-som-threejs
```

## Um painel

```js cena.js
import * as THREE from "three";
import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { cena, sol, renderer, aCadaQuadro } from "./palco.js";

const ajustes = { cor: "#e4572e", giro: 0.4, voltarAoInicio: () => painel.reset() };
const material = new THREE.MeshPhysicalMaterial({ color: ajustes.cor, roughness: 0.35, clearcoat: 0.5 });
const peca = new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.28, 160, 32), material);
cena.add(peca);

const painel = new GUI({ title: "Ajustes" });
const pastaMaterial = painel.addFolder("Material");
pastaMaterial.addColor(ajustes, "cor").onChange((cor) => material.color.set(cor));
pastaMaterial.add(material, "roughness", 0, 1).name("aspereza");
pastaMaterial.add(material, "metalness", 0, 1).name("metal");
pastaMaterial.add(material, "wireframe").name("só as linhas");

const pastaLuz = painel.addFolder("Luz");
pastaLuz.add(sol, "intensity", 0, 10).name("força");
pastaLuz.add(sol.position, "x", -5, 5, 0.1).name("lado");
pastaLuz.add(renderer, "toneMapping", {
  nenhum: THREE.NoToneMapping,
  ACES: THREE.ACESFilmicToneMapping,
  AgX: THREE.AgXToneMapping,
}).name("tons");

painel.add(ajustes, "giro", 0, 3);
painel.add(ajustes, "voltarAoInicio").name("voltar ao início");

aCadaQuadro((segundos, delta) => {
  peca.rotation.y += ajustes.giro * delta;
});
```

No canto de cima, à direita, aparece o painel com duas pastas. Mexa em qualquer barra, e o nó muda na mesma hora.

## O valor decide o controle

| Você passa | Aparece |
| --- | --- |
| Número com mínimo e máximo | Barra deslizante |
| Número sozinho | Campo para digitar |
| `true` ou `false` | Caixa de marcar |
| Uma lista ou um objeto de opções | Menu |
| Uma função | Botão |
| `addColor` | Escolha de cor |

O `add` recebe **o objeto e o nome** da propriedade: `add(material, "roughness")`. Escrever `add(material.roughness)` entrega só o número, e o painel não saberia onde guardar o novo.

## Quando mudar não basta

Alguns valores pedem um segundo passo. Uma esfera, por exemplo, não muda de número de fatias depois de criada. Use o `onChange` para refazer:

```js trecho
const receita = { fatias: 16 };
const gui = new GUI();
gui.add(receita, "fatias", 3, 64, 1).onChange((fatias) => {
  cubo.geometry.dispose(); // libera a antiga
  cubo.geometry = new THREE.SphereGeometry(1, fatias, fatias / 2);
});
gui.add(camera, "fov", 20, 100).onChange(() => camera.updateProjectionMatrix());
```

Para uma conta pesada, troque por `onFinishChange`: ela só roda quando a pessoa solta a barra.

## Levar os valores para o código

Achou o ponto certo? Copie de uma vez:

```js trecho
const gui = new GUI();
gui.add(sol, "intensity", 0, 10);
const guardado = gui.save(); // um objeto com tudo que está no painel
console.log(JSON.stringify(guardado, null, 2));
gui.load(guardado);          // põe de volta
```

Guarde o resultado em `localStorage` durante o trabalho, e o painel abre como você deixou.

## Acompanhar um valor que muda

O painel não percebe mudanças feitas pelo código. Para um valor que a própria cena altera, peça para ele ficar olhando: `add(peca.rotation, "y").listen()`.

## Tirar da versão final

Visitante não precisa de barra de aspereza. Mostre o painel só para quem pede, com um pedaço no endereço, e baixe a biblioteca só nesse caso:

```js trecho
if (new URLSearchParams(location.search).has("ajustes")) {
  const { GUI } = await import("three/addons/libs/lil-gui.module.min.js");
  new GUI().add(sol, "intensity", 0, 10);
}
```

> [!nao] A amostra de cor não combina com o objeto
>
> Com `addColor(material, "color")`, o painel lê os números internos da `THREE.Color`, que são lineares, e mostra um tom mais escuro. Guarde a cor como **texto** em um objeto seu e aplique no `onChange`, como no exemplo. O motivo está em [cor e espaço de cor](/conceitos/cor-e-espaco-de-cor).

> [!atencao] Dê o painel para o designer
>
> Quem escolhe a cor da luz não precisa abrir o editor de código. Mande o endereço com `?ajustes`, peça o texto do `save()` e cole no projeto.
