> [!definicao]
>
> Cada combinação de material, luz, sombra e textura vira um **programa** da placa. Ele é compilado na **primeira vez** em que aparece, e a cena espera. O `renderer.compileAsync(cena, camera)` faz esse trabalho **antes**, em paralelo, e avisa quando terminou.

> [!analogia] O forno preaquecido
>
> A receita manda ligar o forno **antes** de bater o bolo. Quem esquece fica com a massa pronta na mão, olhando para um forno frio. O tempo de esquentar é o mesmo. A diferença é se ele corre junto com outra tarefa ou se todo mundo para e espera.

```animacao
forno-preaquecido-threejs
```

## O tranco, medido

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

renderer.setAnimationLoop(null);
const materiais = [
  new THREE.MeshStandardMaterial({ color: "tomato" }),
  new THREE.MeshStandardMaterial({ color: "gold", flatShading: true }),
  new THREE.MeshPhysicalMaterial({ color: "teal", clearcoat: 1 }),
  new THREE.MeshPhysicalMaterial({ color: "plum", iridescence: 1, sheen: 1 }),
  new THREE.MeshPhongMaterial({ color: "orange" }),
  new THREE.MeshToonMaterial({ color: "pink" }),
];
const pecas = materiais.map((material, i) => {
  const peca = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 16), material);
  peca.position.x = (i - 2.5) * 0.95;
  return peca;
});
function quadro() {
  const inicio = performance.now();
  renderer.render(cena, camera);
  renderer.getContext().finish();
  return performance.now() - inicio;
}
quadro();
cena.add(...pecas);
console.log("shaders antes:", renderer.info.programs.length);
await renderer.compileAsync(cena, camera); // a página continua viva enquanto isto roda
console.log("shaders depois de compileAsync:", renderer.info.programs.length);
const comPreparo = quadro();

const nova = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 16), new THREE.MeshPhysicalMaterial({ color: "white", transmission: 0.5, dispersion: 2 }));
nova.position.y = 1;
cena.add(nova);
const semPreparo = quadro(); // material inédito, direto na tela
console.log("quadro com material inédito demorou mais:", semPreparo > comPreparo);
```

O console mostra os programas nascendo antes do desenho:

```text console
shaders antes: 0
shaders depois de compileAsync: 6
quadro com material inédito demorou mais: true
```

Seis materiais, seis programas, todos prontos antes do primeiro quadro. O sétimo, posto direto na cena, segurou o quadro em que apareceu. Em jogo, é aquele tranco na primeira explosão.

## Onde chamar

**A tela de espera trabalha por você**

```fluxo
Baixar -> modelos e texturas
Montar -> pôr tudo na cena, inclusive o que só aparece depois
compileAsync -> os programas
initTexture -> as imagens grandes
Tirar a tela de espera -> o primeiro quadro já é liso
```

```js no Vite
const { scene: modelo } = await new GLTFLoader().loadAsync("/carro.glb");
await renderer.compileAsync(modelo, camera, cena); // compila com as luzes da cena, sem adicionar
modelo.traverse((peca) => { if (peca.material?.map) renderer.initTexture(peca.material.map); });
cena.add(modelo);
```

O terceiro argumento é a cena de **destino**. O programa depende das luzes dela: compilado sem isso, ele sai errado e é refeito.

## O que faz compilar de novo

| Mudança | Por quê |
| --- | --- |
| Adicionar ou remover uma luz | O número de luzes está escrito no programa |
| Ligar sombra, neblina, ou trocar o tone mapping | Idem |
| Pôr a primeira textura em um material | `map` é um trecho a mais |
| `transparent`, `side`, `flatShading` | Mudam o programa |
| Cor, `roughness`, posição, opacidade | **Não** recompilam: são valores |

Daí um truque: para uma luz que acende e apaga, mude a **intensidade** para zero. Remover e recolocar a luz recompila todos os materiais da cena, duas vezes.

## Objetos escondidos

O `compileAsync` percorre a árvore toda e compila também os objetos com `visible = false`. As luzes são exceção: ele só conta as visíveis. Quem fica de fora é o que **ainda não foi criado**. Se a explosão nasce durante o jogo, crie uma no começo, deixe na cena durante a compilação e tire depois.

```ramos
O tranco é de quê?
Só na primeira vez que algo aparece -> compilação ou envio de textura
Toda vez que algo aparece -> criação de geometria ou textura no meio do jogo
A cada poucos segundos, sem motivo -> faxina da memória do JavaScript
Ao abrir a página -> tudo junto: use a tela de espera
```

> [!nao] Usei `renderer.compile` e a página travou igual
>
> O `compile`, sem `Async`, espera cada programa terminar. O `compileAsync` deixa a placa compilar vários em paralelo e só pergunta de tempos em tempos se acabou.

> [!atencao] Menos variedade é o melhor preparo
>
> Vinte materiais quase iguais, cada um com uma opção diferente, são vinte programas. Padronize: os mesmos mapas em todos, o mesmo `side`, a mesma transparência. Programas iguais são compilados uma vez.
