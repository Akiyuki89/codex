> [!definicao]
>
> O `GLTFLoader` baixa um arquivo `.glb` ou `.gltf` e o transforma em objetos do Three.js: grupos, malhas, materiais, luzes e animações. O resultado é um [grupo](/conceitos/group-no-threejs) que você põe na cena como qualquer outro.

> [!analogia] A estante na caixa
>
> A loja entrega uma caixa. Enquanto o caminhão não chega, você faz **outras coisas**. Quando chega, abre, e lá dentro há prateleiras, parafusos e portas, cada um com uma **etiqueta**. Só então a estante entra na sala.

```animacao
estante-na-caixa-threejs
```

## Um modelo para treinar

O repositório do Three.js tem um robô animado, de Tomás Laulhé, em **domínio público** (CC0). Baixe para a pasta `public` do projeto:

```bash
curl -o public/robo.glb https://raw.githubusercontent.com/mrdoob/three.js/r188/examples/models/gltf/RobotExpressive/RobotExpressive.glb
```

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, controles, renderer } from "./palco.js";

const carregador = new GLTFLoader();

try {
  const gltf = await carregador.loadAsync("/robo.glb");
  const robo = gltf.scene;
  cena.add(robo);
  console.log("chegou:", gltf.animations.length, "animações");

  robo.traverse((objeto) => {
    if (objeto.isMesh) objeto.castShadow = true;
  });
} catch (erro) {
  console.error("o modelo não abriu:", erro.message);
}

cena.add(new THREE.HemisphereLight("white", "dimgray", 2));
renderer.shadowMap.enabled = true;
camera.position.set(4, 4, 8);
controles.target.set(0, 2, 0);
```

No console:

```text console
chegou: 14 animações
```

Aparece um robô amarelo de braços caídos. Ele está parado: tocar as animações é o assunto do [AnimationMixer](/conceitos/animationmixer).

## O que vem dentro

| Campo | O que é |
| --- | --- |
| `gltf.scene` | O grupo com tudo dentro |
| `gltf.animations` | Lista de clipes |
| `gltf.cameras` | Câmeras gravadas no arquivo |
| `gltf.asset` | Quem gerou e em que versão |

## Esperar sem travar

O `await` espera **só aquela função**. A página continua viva, e a cena já desenha o resto. Por isso o modelo entra alguns instantes depois.

Para vários modelos, peça todos **juntos**. Um de cada vez soma as esperas. O segundo modelo é um abacate, também em CC0, do acervo de testes da Khronos:

```bash
curl -o public/abacate.glb https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Avocado/glTF-Binary/Avocado.glb
```

Os dois chegam ao mesmo tempo:

```js trecho
const nomes = ["/robo.glb", "/abacate.glb"];
const modelos = await Promise.all(nomes.map((nome) => carregador.loadAsync(nome)));
modelos.forEach(({ scene }, i) => {
  scene.position.x = i * 2;
  cena.add(scene);
});
```

## O caminho do arquivo

Com o Vite, tudo que está em `public` é servido na raiz. O arquivo `public/robo.glb` é pedido como `/robo.glb`, **sem** a palavra `public`.

Se o site mora em uma subpasta, como `exemplo.com.br/loja/`, a barra sozinha aponta para o lugar errado. Use `import.meta.env.BASE_URL + "robo.glb"`.

## Não apareceu

Siga a ordem:

1. **Console.** Um 404 é caminho errado. "Unexpected token <" quer dizer que o servidor mandou uma página HTML no lugar do modelo.
2. **Tamanho.** Meça com `new THREE.Box3().setFromObject(gltf.scene)`. Pode ter 2 milímetros ou 200 metros.
3. **Luz.** Material PBR sem luz nem ambiente fica preto.
4. **Lugar.** Ele pode estar longe do centro. Veja [centralizar e ajustar](/conceitos/centralizar-modelo-3d).
5. **Lado.** Se só o avesso aparece, há faces viradas.

## Usar o mesmo modelo várias vezes

Carregue **uma** vez e copie com `gltf.scene.clone()`. As cópias dividem geometria e materiais. Personagens com esqueleto pedem outro jeito de copiar, explicado em [reaproveitar animações](/conceitos/reaproveitar-animacoes).

## Liberar

Ao tirar um modelo da cena de vez, a memória da placa não volta sozinha. Percorra as malhas e chame `dispose()` na geometria, no material e em cada textura.

> [!nao] Usar o modelo antes de ele chegar
>
> `carregador.load(...)` com uma função dentro, e na linha de baixo `robo.position.x = 1`, dá "Cannot read properties of undefined". A linha de baixo roda **antes** da entrega. Com `await`, a ordem do código é a ordem dos fatos.

> [!atencao] Olhe o arquivo antes de programar
>
> Arraste o GLB para um visualizador na internet, como o glTF Viewer de Don McCurdy, em gltf-viewer.donmccurdy.com. Se lá ele aparece torto, o problema é do arquivo, e não do seu código.
