> [!definicao]
>
> Em um projeto pequeno, cada parte carrega o que precisa. Em um grande, a mesma cadeira é pedida por cinco telas, baixada cinco vezes e nunca liberada. Um **gerenciador de arquivos** é um balcão único: quem quer, pede ali. Ele sabe o que já veio, o que está vindo e quem ainda usa.

> [!analogia] O almoxarifado da escola
>
> O professor não compra um projetor para cada aula. Vai ao almoxarifado, assina, leva, devolve. Se dois pedem o mesmo na segunda-feira, a compra é **uma só**. No caderno, a moça vê quantos estão emprestados. Quando ninguém mais usa o retroprojetor velho, ele sai da prateleira.

```animacao
almoxarifado-da-escola-threejs
```

## O balcão

```js arquivos.js
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

export class Arquivos {
  #prateleira = new Map(); // endereço -> { promessa, emUso }
  #leitor = new GLTFLoader();

  preparar(endereco) {
    if (!this.#prateleira.has(endereco)) {
      const promessa = this.#leitor.loadAsync(endereco).catch((erro) => {
        this.#prateleira.delete(endereco); // para poder tentar de novo
        throw erro;
      });
      this.#prateleira.set(endereco, { promessa, emUso: 0 });
    }
    return this.#prateleira.get(endereco).promessa;
  }

  async emprestar(endereco) {
    const modelo = await this.preparar(endereco);
    this.#prateleira.get(endereco).emUso++;
    const copia = clone(modelo.scene); // funciona também com esqueleto
    copia.userData.endereco = endereco;
    return copia;
  }

  async devolver(copia) {
    copia.removeFromParent();
    const item = this.#prateleira.get(copia.userData.endereco);
    if (!item || --item.emUso > 0) return;
    this.#prateleira.delete(copia.userData.endereco);
    const { scene } = await item.promessa;
    scene.traverse((objeto) => {
      objeto.geometry?.dispose();
      for (const material of [objeto.material ?? []].flat()) {
        for (const valor of Object.values(material)) if (valor?.isTexture) valor.dispose();
        material.dispose();
      }
    });
  }

  resumo() {
    return [...this.#prateleira].map(([endereco, { emUso }]) => `${endereco} (${emUso} em uso)`).join(", ") || "prateleira vazia";
  }
}
```

O detalhe que faz diferença é guardar a **promessa**. Se três partes pedem o robô no mesmo instante, o arquivo ainda não chegou, e não haveria resultado para guardar. A promessa já existe, e as três esperam a mesma.

## A prova

Três robôs pedidos ao mesmo tempo, e devolvidos depois:

```js cena.js
import { Arquivos } from "./arquivos.js";
import { cena, camera, renderer, controles } from "./palco.js";

const arquivos = new Arquivos();
const baixados = () => performance.getEntriesByType("resource").filter((r) => r.name.endsWith(".glb")).length;
const naPlaca = () => renderer.info.memory.geometries;

const robos = await Promise.all([1, 2, 3].map(() => arquivos.emprestar("/robo.glb")));
robos.forEach((robo, i) => {
  robo.scale.setScalar(0.35);
  robo.position.set((i - 1) * 1.7, -0.8, 0);
  robo.rotation.y = 0.4;
  cena.add(robo);
});
camera.position.set(0, 1, 5);
controles.update();
renderer.render(cena, camera);

console.log("downloads:", baixados(), "|", arquivos.resumo(), "| geometrias:", naPlaca());

window.devolverTodos = async () => {
  await arquivos.devolver(robos[0]);
  console.log("devolveu um |", arquivos.resumo());
  await Promise.all([arquivos.devolver(robos[1]), arquivos.devolver(robos[2])]);
  renderer.render(cena, camera);
  console.log("devolveu todos |", arquivos.resumo(), "| geometrias:", naPlaca());
};
```

O console acompanha:

```text console
downloads: 1 | /robo.glb (3 em uso) | geometrias: 19
devolveu um | /robo.glb (2 em uso)
devolveu todos | prateleira vazia | geometrias: 0
```

Um download, três robôs, e a placa limpa no fim. A cópia divide geometria e material com o original, por isso liberar no meio do caminho apagaria os outros. A **contagem** existe para isso.

## Para já e para depois

```ramos
Quando baixar este arquivo?
Aparece na primeira tela -> antes de tudo, com barra de progresso
Aparece ao rolar ou clicar -> assim que a primeira tela estiver pronta
Só em uma opção rara -> no clique, com uma espera pequena
Próxima fase do jogo -> durante a fase atual, sem pressa
```

O `preparar` serve ao segundo e ao quarto casos: baixa sem emprestar a ninguém. Uma boa hora é quando o navegador está à toa:

```js no Vite
requestIdleCallback(() => {
  for (const endereco of ["/modelos/sofa.glb", "/modelos/mesa.glb"]) arquivos.preparar(endereco).catch(() => {});
});
```

## A lista de tudo

Endereço de arquivo escrito no meio do código se perde. Junte em uma lista só:

```js no Vite
export const lista = {
  robo: { endereco: "/modelos/robo.glb", kB: 454 },
  sofa: { endereco: "/modelos/sofa.glb", kB: 1200 },
};
```

Com os tamanhos à mão, a barra de progresso sabe o total antes de começar, e um teste reclama quando alguém põe um arquivo de 40 MB.

## Quando a internet falha

| Situação | O que fazer |
| --- | --- |
| Caiu no meio | Tentar de novo, esperando 1, 2 e 4 segundos |
| Arquivo não existe | Não insistir; mostrar uma peça simples no lugar |
| Demorou demais | Entrar sem o detalhe, e trocar quando chegar |
| Memória do aparelho acabou | Versão menor da textura, na próxima visita |

O modelo que falta não pode derrubar a tela. Uma caixa cinza com o nome do produto é melhor que nada.

> [!nao] O segundo robô aparece sem se mexer, ou deformado
>
> Um modelo com esqueleto não aceita o `clone()` comum: a cópia continua presa aos ossos do original. Use o `clone` do `SkeletonUtils`, como no balcão.

> [!atencao] Um painel de bastidores
>
> Deixe uma tecla que mostra o `resumo()` na tela durante o desenvolvimento. Vazamento de memória aparece ali como um número que só sobe, muito antes de alguém reclamar.
