> [!definicao]
>
> A página tem **uma** fila de trabalho. Enquanto ela monta uma tabela enorme, a cena espera, e o contrário também. Um **Web Worker** é outra fila, em paralelo. O **`OffscreenCanvas`** é um canvas que pode ser entregue a ele: o Three.js inteiro passa a rodar lá.

> [!analogia] A recepção do dentista
>
> Se o dentista atendesse o telefone, abrisse a porta e obturasse o dente, cada toque deixaria alguém de boca aberta. Por isso há uma **recepcionista**. Ela cuida da porta, ele cuida do dente, e os dois se falam por **bilhetes**. Um pode se enrolar sem parar o outro.

```animacao
recepcao-do-dentista-threejs
```

## A cena que não trava

São dois arquivos. O da página entrega o canvas e repassa o que acontece:

```js pagina.js
const canvas = document.createElement("canvas");
canvas.style.cssText = "width:100vw; height:100vh; display:block; touch-action:none";
document.body.append(canvas);

const fora = canvas.transferControlToOffscreen(); // daqui em diante, o canvas é do worker
const operario = new Worker(new URL("./operario.js", import.meta.url), { type: "module" });
operario.postMessage(
  { tipo: "inicio", canvas: fora, largura: innerWidth, altura: innerHeight, razao: Math.min(devicePixelRatio, 2) },
  [fora], // entregue de vez, e não copiado
);
addEventListener("resize", () => operario.postMessage({ tipo: "tamanho", largura: innerWidth, altura: innerHeight }));
canvas.addEventListener("pointermove", (e) => {
  if (e.buttons) operario.postMessage({ tipo: "arrasto", x: e.movementX, y: e.movementY });
});

const quadros = () => new Promise((pronto) => {
  operario.onmessage = (aviso) => pronto(aviso.data);
  operario.postMessage({ tipo: "contar" });
});
export async function travar(ms) { // a página congela de propósito
  const antes = await quadros();
  const fim = performance.now() + ms;
  while (performance.now() < fim);
  const depois = await quadros();
  console.log("a página travou, e a cena continuou desenhando:", depois - antes > 5);
}
globalThis.travar = travar;
```

O do operário é um Three.js comum, com a cena toda:

```js operario.js
import * as THREE from "three";

let renderer, camera, contador = 0;
const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");
const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 160, 24), new THREE.MeshNormalMaterial());
cena.add(no);

const tarefas = {
  inicio({ canvas, largura, altura, razao }) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(razao);
    camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 5;
    tarefas.tamanho({ largura, altura });
    renderer.setAnimationLoop(() => {
      no.rotation.z += 0.01;
      renderer.render(cena, camera);
      contador++;
    });
  },
  tamanho({ largura, altura }) {
    renderer.setSize(largura, altura, false); // false: aqui não existe CSS
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
  },
  arrasto({ x, y }) { no.rotation.y += x * 0.01; no.rotation.x += y * 0.01; },
  contar() { postMessage(contador); },
};
onmessage = (bilhete) => tarefas[bilhete.data.tipo](bilhete.data);
```

No console, depois de congelar a página por um segundo e meio:

```text console
a página travou, e a cena continuou desenhando: true
```

Com a cena na própria página, o resultado seria zero quadros nesse intervalo. Aqui, o nó nem piscou.

## O que falta lá dentro

O worker não tem `document`, `window` nem eventos de mouse.

| Precisa de | Como fica |
| --- | --- |
| Mouse, teclado, toque | A página ouve e manda por mensagem |
| `OrbitControls` | Um objeto que finge ser o elemento e repete os eventos recebidos |
| Tamanho da janela | Mensagem no `resize` |
| `TextureLoader` | `ImageBitmapLoader`, com `imageOrientation: "flipY"` |
| Rótulos em HTML | A página desenha: o worker manda as posições |
| `GLTFLoader`, `fetch` | Funcionam |

O segundo item é trabalhoso. O manual do Three.js traz um exemplo completo, com o título *OffscreenCanvas*.

## Quando vale

```ramos
Por que a minha cena engasga?
A página faz trabalho pesado ao mesmo tempo -> worker resolve
Carregar e montar modelos trava a página -> worker ajuda muito
A minha física é pesada -> só a física no worker já basta
A placa não dá conta -> não muda nada
Pedidos demais -> não muda nada, e a página ao menos responde
```

Mandar só a **parte** pesada para o worker costuma ser melhor negócio: física, geração de terreno, leitura de arquivo. O `DRACOLoader` e o `KTX2Loader` já fazem isso por conta própria.

## Bilhetes baratos

`postMessage` **copia** os dados. Para uma lista grande, transfira: `postMessage(lista, [lista.buffer])`. Vai na hora, e deixa de existir do lado de cá. Não mande objetos do Three.js: eles perdem os métodos no caminho.

Os navegadores atuais aceitam `OffscreenCanvas` com WebGL, inclusive o Safari, desde a versão 17. Para os antigos, teste `"transferControlToOffscreen" in canvas` e rode a cena na página.

> [!nao] "Failed to resolve module specifier 'three'" dentro do worker
>
> O mapa de imports da página **não vale** no worker. Com o Vite, a linha `new Worker(new URL(...), { type: "module" })` resolve sozinha. Sem ele, use o endereço completo no `import` do worker.

> [!atencao] Meça a página, e não a cena
>
> O ganho aparece em **rolar e clicar**, e não no FPS. Se a sua página já responde bem, o worker só acrescenta um lugar a mais para procurar erro.
