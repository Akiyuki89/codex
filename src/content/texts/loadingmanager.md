> [!definicao]
>
> O `LoadingManager` acompanha tudo que os **carregadores** buscam: modelos, texturas, sons. Ele avisa a cada arquivo que chega e quando o último termina.

> [!analogia] O ônibus da excursão
>
> O guia não sai porque **o primeiro** chegou. Ele tem uma lista, conta as cabeças e, quando a conta fecha, diz ao motorista: pode ir. Se alguém ligou dizendo que não vem, ele risca o nome e **parte assim mesmo**.

```animacao
onibus-da-excursao-threejs
```

## Uma tela de espera

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, renderer, controles } from "./palco.js";

// a tela de espera
const espera = document.createElement("div");
espera.style.cssText = "position:fixed;inset:0;display:grid;place-content:center;gap:12px;background:#1a1d29;color:white;font:18px sans-serif;transition:opacity .5s";
espera.innerHTML = `<label for="barra">Preparando a vitrine</label><progress id="barra" max="1" value="0"></progress>`;
document.body.append(espera);
const barra = espera.querySelector("progress");

const gerente = new THREE.LoadingManager();
gerente.onProgress = (arquivo, prontos, total) => {
  barra.value = Math.max(barra.value, prontos / total); // nunca anda para trás
  console.log(`${prontos} de ${total}: ${arquivo.split("/").pop()}`);
};
gerente.onError = (arquivo) => console.info("não veio:", arquivo);

// todos recebem o mesmo gerente
const modelos = new GLTFLoader(gerente);
const texturas = new THREE.TextureLoader(gerente);

const [robo, abacate, tijolo] = await Promise.all([
  modelos.loadAsync("/robo.glb"),
  modelos.loadAsync("/abacate.glb"),
  texturas.loadAsync("/tijolo/cor.jpg"),
]);

abacate.scene.scale.setScalar(40);
abacate.scene.position.set(-4, 0, 0);
tijolo.colorSpace = THREE.SRGBColorSpace;
const muro = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ map: tijolo }));
muro.position.set(0, 3, -2);
cena.add(robo.scene, abacate.scene, muro);
camera.position.set(0, 4, 11);
controles.target.set(0, 2.5, 0);

await renderer.compileAsync(cena, camera); // prepara os materiais antes de mostrar
espera.style.opacity = 0;
setTimeout(() => espera.remove(), 500);
```

No console, os arquivos aparecem na ordem em que chegam:

```text console
1 de 5: robo.glb
2 de 5: robo.glb
3 de 5: abacate.glb
4 de 8: cor.jpg
5 de 8: imagem de dentro do modelo
6 de 8: imagem de dentro do modelo
7 de 8: imagem de dentro do modelo
8 de 8: abacate.glb
```

Cada modelo aparece duas vezes: quando chega e quando acaba de ser montado. Depois a tela escura se desfaz, e a cena aparece inteira: um robô, um abacate e um muro. Os dois modelos são os do [artigo anterior](/conceitos/carregar-gltf).

## O número que muda

O total **cresce** no caminho. Um `.glb` só revela as texturas de dentro depois de aberto, e cada uma entra na conta. Sem o `Math.max`, a barra andaria para trás.

Ele também conta **arquivos**, e não tamanho. Uma textura de 20 kB vale o mesmo que um modelo de 20 MB. Para um arquivo grande só, use o progresso em bytes:

```js trecho
const gltf = await new GLTFLoader().loadAsync("/robo.glb", (evento) => {
  if (evento.lengthComputable) console.log(Math.round((evento.loaded / evento.total) * 100) + "%");
});
cena.add(gltf.scene);
```

Quando o servidor manda o arquivo comprimido, o total pode não vir. Por isso o `lengthComputable`.

## Os avisos

| Função | Quando |
| --- | --- |
| `onStart` | O primeiro arquivo começou |
| `onProgress` | Um arquivo ficou pronto |
| `onLoad` | Todos terminaram, com ou sem erro |
| `onError` | Um deles falhou |

O `onLoad` também roda quando algum falhou. Para saber se está **tudo** ali, confie no `await`, que lança o erro.

## A travada depois da barra

A barra chega ao fim, a cena aparece e **congela** por um instante. São os materiais: a placa monta cada um na primeira vez em que ele é desenhado. O `compileAsync` faz isso ainda atrás da tela de espera.

## Esperar melhor

- **Mostre algo útil.** O nome do produto, o preço e uma foto borrada da cena valem mais que uma bolinha girando.
- **Entre aos poucos.** Mostre o piso e o produto. Os enfeites chegam depois.
- **Dê um limite.** Passou de dez segundos? Ofereça "continuar sem 3D", como no [plano B](/conceitos/plano-b-sem-3d).
- **Encolha os arquivos.** A melhor tela de espera é a que quase ninguém vê. Veja [Draco e Meshopt](/conceitos/draco-e-meshopt).

> [!nao] Um gerente por carregador
>
> Se cada `new GLTFLoader()` nasce sozinho, ele usa o gerente padrão, e o seu nunca é avisado. Passe o mesmo `gerente` a todos, inclusive ao `DRACOLoader`.

> [!atencao] Teste com rede lenta
>
> Nas ferramentas do navegador, na aba Rede, escolha "3G" ou "Slow 4G". O que abre na hora no seu computador pode levar meio minuto no ônibus.
