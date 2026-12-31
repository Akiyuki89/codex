> [!definicao]
>
> **`name`** identifica um objeto. **`userData`** guarda dados seus junto dele. **`remove`** o tira da cena, e **`dispose`** libera a memória que a placa de vídeo reservou.

> [!analogia] A mudança do inquilino
>
> Ele entrega a chave e sai. A **cama e o armário** ficaram no apartamento. Ninguém mora ali, mas o espaço está ocupado. `remove` é devolver a chave. `dispose` é o caminhão que leva os móveis.

```animacao
mudanca-do-inquilino-threejs
```

## Nome e dados

```js dados.js
import * as THREE from "three";

const cadeira = new THREE.Mesh();
cadeira.name = "cadeira-12";
cadeira.userData = { produtoId: 12, preco: 349.9, reservada: false };

const sala = new THREE.Group().add(cadeira);

const achada = sala.getObjectByName("cadeira-12");
console.log(achada.userData.preco);
console.log(sala.getObjectsByProperty("name", "cadeira-12").length, "encontrada");
```

```bash
node dados.js
```

```text saída
349.9
1 encontrada
```

Quando alguém clica na cadeira, o objeto chega à sua função já com o `produtoId`. Não é preciso uma lista paralela.

`userData` é copiado no `clone` e salvo na exportação **como JSON**. Texto, número e lista passam. Função e referência a outro objeto, não.

## Por que o `remove` não basta

O JavaScript limpa a própria memória sozinho. A memória da **placa de vídeo** é outra história: a biblioteca não tem como saber se você ainda vai usar aquela forma. Ela espera você avisar.

```js medir.js
import * as THREE from "three";
import { cena, renderer } from "./palco.js";

const contar = (quando) =>
  console.log(`${quando}: ${renderer.info.memory.geometries} geometrias, ${renderer.info.memory.textures} texturas`);
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

const imagem = new THREE.DataTexture(new Uint8Array([255, 120, 0, 255]), 1, 1);
imagem.needsUpdate = true;

const lista = [];
for (let i = 0; i < 50; i++) {
  const caixa = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshStandardMaterial({ map: imagem }),
  );
  caixa.position.set((i % 10) * 0.3 - 1.4, Math.floor(i / 10) * 0.3 - 0.6, 0);
  cena.add(caixa);
  lista.push(caixa);
}
await esperar(200);
contar("com 50 caixas");

cena.remove(...lista);
await esperar(200);
contar("depois do remove");

for (const caixa of lista) {
  caixa.geometry.dispose();
  caixa.material.dispose();
}
imagem.dispose();
await esperar(200);
contar("depois do dispose");
```

No console:

```text console
com 50 caixas: 50 geometrias, 2 texturas
depois do remove: 50 geometrias, 2 texturas
depois do dispose: 0 geometrias, 1 texturas
```

Depois do `remove`, a tela já estava vazia, e as 50 geometrias continuavam lá. A textura que sobrou no fim é interna: o Three.js a usa no cálculo de brilho do `MeshStandardMaterial`. Em um jogo que cria e destrói inimigos por uma hora, é assim que a aba trava.

## Uma função para o dia a dia

```js descartar.js
export function descartar(raiz) {
  raiz.removeFromParent();
  const usados = new Set();

  raiz.traverse((objeto) => {
    if (objeto.geometry) usados.add(objeto.geometry);
    for (const material of [objeto.material].flat()) {
      if (!material) continue;
      usados.add(material);
      for (const valor of Object.values(material)) {
        if (valor?.isTexture) usados.add(valor);
      }
    }
    objeto.dispose();
  });

  for (const recurso of usados) recurso.dispose();
  return usados.size;
}
```

- O `Set` evita descartar duas vezes o que as peças dividem.
- `[…].flat()` trata a malha que tem uma **lista** de materiais.
- As texturas são procuradas em todas as propriedades: cor, normal, aspereza.
- `objeto.dispose()` existe em todo objeto desde a r186. Cuida de luzes com sombra e afins.

Ela descarta **tudo** o que encontrar. Se outra parte da cena usa o mesmo material, deixe-o de fora.

## O ciclo completo

| Etapa | Código |
| --- | --- |
| Some da tela | `objeto.visible = false` |
| Sai da árvore | `objeto.removeFromParent()` |
| Libera a placa | `dispose()` de geometria, material e textura |
| Libera o JavaScript | Não guardar mais nenhuma variável apontando para ele |

> [!nao] Chamar `dispose` achando que o objeto some
>
> Ele continua na cena, e o Three.js envia os dados de novo no próximo quadro. Remova primeiro, descarte depois.

> [!atencao] `renderer.info.memory` é o seu termômetro
>
> Entre em uma fase, saia, entre de novo. Se o número de geometrias cresce a cada volta, há vazamento. Se volta ao mesmo valor, está limpo.
