> [!definicao]
>
> O JavaScript recolhe sozinho as variáveis que ninguém usa. A memória da **placa de vídeo**, não: ele não sabe o que há lá. O método **`dispose()`** é o aviso de que aquela geometria, aquele material ou aquela textura pode sair. Sem ele, cada modelo aberto e fechado deixa um rastro.

> [!analogia] O quarto de hotel
>
> O hóspede pegou a mala e foi embora, sem passar na recepção. O quarto está vazio, e continua **ocupado** no sistema. Ninguém limpa, ninguém aluga. Depois de cem hóspedes assim, o hotel vazio está lotado. Bastava devolver a chave.

```animacao
quarto-de-hotel-threejs
```

## Uma função que devolve tudo

```js liberar.js
export function liberar(raiz) {
  raiz.removeFromParent();
  const vistos = new Set();
  raiz.traverse((objeto) => {
    if (objeto.geometry) vistos.add(objeto.geometry);
    for (const material of [objeto.material ?? []].flat()) {
      vistos.add(material);
      for (const valor of Object.values(material)) if (valor?.isTexture) vistos.add(valor); // map, normalMap...
    }
    if (objeto.isSkinnedMesh) vistos.add(objeto.skeleton);
    if (objeto.isInstancedMesh || objeto.isBatchedMesh) vistos.add(objeto);
  });
  for (const coisa of vistos) coisa.dispose();
  return vistos.size;
}
```

A prova abre e fecha dez casas, primeiro só com `remove`, e depois com a função:

```js cena.js
import * as THREE from "three";
import { liberar } from "./liberar.js";
import { cena, camera, renderer } from "./palco.js";

const memoria = () => `geometrias ${renderer.info.memory.geometries}, texturas ${renderer.info.memory.textures}`;
function criar() {
  const pintura = new THREE.CanvasTexture(new OffscreenCanvas(256, 256));
  const tinta = new THREE.MeshBasicMaterial({ map: pintura, color: "gold" });
  const casa = new THREE.Group();
  casa.add(new THREE.Mesh(new THREE.BoxGeometry(), tinta), new THREE.Mesh(new THREE.ConeGeometry(), tinta));
  return casa;
}
for (const [nome, fechar] of [["só remove", (casa) => cena.remove(casa)], ["com dispose", liberar]]) {
  const antes = memoria();
  for (let i = 0; i < 10; i++) {
    const casa = criar();
    cena.add(casa);
    renderer.render(cena, camera);
    fechar(casa);
  }
  console.log(nome.padEnd(12), "| antes:", antes, "| depois:", memoria());
}
```

No console:

```text console
só remove    | antes: geometrias 0, texturas 0 | depois: geometrias 20, texturas 10
com dispose  | antes: geometrias 20, texturas 10 | depois: geometrias 20, texturas 10
```

A primeira leva deixou vinte geometrias e dez texturas para trás. A segunda não acrescentou nada.

O `Set` evita chamar duas vezes no que é dividido: as duas malhas da casa usam o mesmo material.

## Quem tem `dispose`

| Coisa | Observação |
| --- | --- |
| Geometria | Quase sempre a dona dos megabytes, depois das texturas |
| Material | Libera o shader, se ninguém mais o usa. **Não** libera as texturas |
| Textura | A mais pesada |
| Render target | As imagens dele não saem sozinhas |
| `EffectComposer` e passes | Cada um tem o seu |
| Controles | Soltam os eventos do mouse |
| `Skeleton`, `InstancedMesh`, `BatchedMesh` | Guardam textura ou lista próprias |
| `renderer` | Só ao desmontar a página ou o componente |

O que **não** precisa: cena, câmera, grupo, luz sem sombra, vetor e matriz.

## O que é dividido

`dispose` não pergunta se há mais alguém usando. Se dois carros dividem a textura e um deles é liberado, a imagem sai da placa. Não quebra: no quadro seguinte, o Three.js **manda de novo**. Mas dá um soluço, e o trabalho foi à toa.

```ramos
Posso liberar esta textura?
Só este objeto usa -> sim
Outros usam, e vão continuar -> não
Todos usam, e a fase acabou -> sim, uma vez, no fim da fase
Não sei -> guarde quem usa, em uma lista sua
```

O jeito mais tranquilo é liberar por **fase**: tudo o que pertence ao nível 1 fica em uma lista, e sai junto.

## Imagens de modelo glTF

O `GLTFLoader` cria um `ImageBitmap` para cada textura, e ele tem memória própria. Para soltar de imediato, some uma linha na função:

```js trecho
import * as THREE from "three";

function soltarTextura(textura) {
  textura.source?.data?.close?.(); // ImageBitmap: fecha a imagem
  textura.dispose();               // e a cópia na placa
}
soltarTextura(new THREE.CanvasTexture(document.createElement("canvas")));
```

Só faça isso se o arquivo não vai ser mostrado de novo sem baixar outra vez.

## Ao desmontar a página

Em site feito com React, Vue ou parecido, o componente some e a página continua. Pare o laço, libere a cena, e por fim o renderizador:

```js no Vite
renderer.setAnimationLoop(null);
liberar(cena);
controles.dispose();
renderer.dispose();
renderer.domElement.remove();
```

> [!nao] "Too many active WebGL contexts"
>
> Cada visita à tela criou um renderizador novo, sem fechar o antigo. O navegador permite poucos, em geral 16, e apaga o mais velho. Chame `renderer.dispose()` ao sair, ou crie um só para o site todo.

> [!atencao] O teste das dez voltas
>
> Abra e feche a mesma tela dez vezes, e anote `renderer.info.memory` a cada volta. A segunda e a décima devem dar o **mesmo** número. Se cresce de um em um, falta soltar uma coisa. Se cresce de dez em dez, falta um modelo inteiro.
