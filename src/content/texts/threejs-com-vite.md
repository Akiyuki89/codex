> [!definicao]
>
> O **Vite** é uma ferramenta que abre o seu projeto no navegador enquanto você escreve e, no fim, prepara os arquivos para publicar. É o caminho que a documentação do Three.js recomenda para a maioria das pessoas.

> [!analogia] A bancada do marceneiro
>
> Antes do primeiro banco, o marceneiro monta a **bancada**: luz, morsa, serra no lugar. Dá trabalho uma vez. Depois, cada peça nova começa com tudo pronto. O `palco.js` desta página é a sua bancada.

```animacao
bancada-do-marceneiro-threejs
```

## Criar o projeto

É preciso ter o [Node.js](/tecnologias/nodejs) instalado. No terminal:

```bash
mkdir estudo-3d
cd estudo-3d
npm init -y
npm install three
npm install --save-dev vite
```

`three` vai para o site. `vite` só ajuda durante o trabalho, por isso `--save-dev`.

A pasta vai ficar assim:

```arvore
estudo-3d/
├── index.html        # a página
├── main.js           # o que muda a cada estudo
├── palco.js          # câmera, luz e renderizador
├── public/           # modelos, imagens e sons
├── package.json      # a lista do que foi instalado
└── node_modules/     # os pacotes; não envie ao Git
```

## A página

```html index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Estudo 3D</title>
    <style>
      body { margin: 0; }
      canvas { display: block; }
    </style>
  </head>
  <body>
    <script type="module" src="/main.js"></script>
  </body>
</html>
```

`type="module"` libera o uso de `import`. O `margin: 0` tira a borda branca em volta da cena.

## O palco

Este arquivo reúne o que toda cena precisa. Não tente decorar: cada parte tem um artigo próprio logo à frente.

```js palco.js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const cena = new THREE.Scene();
cena.background = new THREE.Color("#1a1d29");

export const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(3, 2, 5);

export const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);

export const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(3, 5, 4);
cena.add(sol, new THREE.AmbientLight("white", 0.6));

export const controles = new OrbitControls(camera, renderer.domElement);

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

let tarefa = () => {};
export function aCadaQuadro(funcao) {
  tarefa = funcao;
}

const relogio = new THREE.Timer();
relogio.connect(document);

renderer.setAnimationLoop(() => {
  relogio.update();
  tarefa(relogio.getElapsed(), relogio.getDelta());
  if (controles.enabled) controles.update();
  renderer.render(cena, camera);
});
```

| Parte | O que faz |
| --- | --- |
| `cena`, `camera`, `renderer` | O [trio básico](/conceitos/cena-camera-e-renderizador) |
| `sol` e a luz ambiente | Sem luz, quase todo material fica preto |
| `controles` | [Girar com o mouse ou o dedo](/conceitos/orbitcontrols). `controles.enabled = false` devolve a câmera a você |
| `resize` | [Adaptar ao tamanho da janela](/conceitos/tela-responsiva-no-threejs) |
| `aCadaQuadro` | Recebe a função que anima a sua cena |
| `relogio` | Diz os segundos desde o começo e desde o último quadro |

## O primeiro estudo

```js main.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: "tomato" }),
);
cena.add(cubo);

aCadaQuadro((segundos) => {
  cubo.rotation.y = segundos;
});
```

Ligue o servidor:

```bash
npx vite
```

```text o que aparece no terminal
  VITE v8.4.6  ready in 180 ms
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Abra o endereço. Um cubo vermelho-tomate gira no escuro, e você pode arrastar para olhar por outro lado. Mude `"tomato"` para `"gold"` e salve: a página se atualiza sozinha. O tempo em milissegundos varia de um computador para outro.

## Os próximos estudos

O `palco.js` fica como está. Você só troca o `main.js`. Nesta trilha, todo exemplo que começa com `import { cena } from "./palco.js"` usa este arquivo.

## Imagens e modelos

Coloque em `public/`. Um arquivo `public/tenis.glb` é aberto pelo endereço `/tenis.glb`, sem a palavra `public`.

## Publicar

```bash
npx vite build
npx vite preview
```

O primeiro cria a pasta `dist/`, com tudo reduzido. Ela é o seu site, e serve em qualquer hospedagem de arquivos. O segundo mostra essa versão no seu computador, para conferir.

Se o Vite avisar que um arquivo passou de 500 kB, é o Three.js. O aviso não é erro. Comprimido, ele viaja com [cerca de 139 kB](/conceitos/quando-usar-3d).

> [!nao] Abrir o `index.html` com dois cliques
>
> O endereço começa com `file://`, e o navegador recusa módulos por segurança. A tela fica branca, com um erro de CORS no console. Use sempre o endereço que o Vite mostra.

> [!atencao] Ver no celular
>
> `npx vite --host` mostra também um endereço da rede de casa, como `http://192.168.0.10:5173`. Abra no celular, no mesmo Wi-Fi. É a forma mais rápida de descobrir se a cena está pesada.
