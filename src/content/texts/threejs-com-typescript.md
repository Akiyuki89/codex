> [!definicao]
>
> O Three.js é escrito em JavaScript. Os **tipos** ficam no pacote `@types/three`, mantido pela comunidade. Com eles, o editor completa os nomes, e o [TypeScript](/tecnologias/typescript) acusa o erro antes de você abrir o navegador.

> [!analogia] O corretor do teclado
>
> Sem corretor, você envia "rotaion", e a pessoa do outro lado que se vire. Com ele, a palavra fica **sublinhada** enquanto você digita. Em 3D isso vale mais: um nome errado não dá erro nenhum, e o objeto simplesmente não gira.

```animacao
corretor-do-teclado-threejs
```

## Instalar

Em um [projeto com Vite](/conceitos/threejs-com-vite):

```bash
npm install three
npm install --save-dev typescript @types/three
```

Troque `main.js` por `main.ts` no projeto e no `index.html`. E crie o arquivo de configuração:

```json tsconfig.json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "strict": true,
    "noEmit": true
  }
}
```

`moduleResolution: "bundler"` faz o TypeScript entender endereços como `three/addons/...`.

## O erro que ele pega

```ts erro.ts
import * as THREE from "three";

const cubo = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());

cubo.rotaion.y = 1;
cubo.position.x = "2";
```

```bash
npx tsc
```

```text saída
erro.ts(5,6): error TS2551: Property 'rotaion' does not exist on type 'Mesh<BoxGeometry, MeshStandardMaterial, Object3DEventMap>'. Did you mean 'rotation'?
erro.ts(6,1): error TS2322: Type 'string' is not assignable to type 'number'.
```

Em JavaScript puro, a segunda linha **não daria erro**. A posição viraria o texto `"2"`, e uma conta como `x += 1` daria `"21"`: o cubo iria parar longe, sem nenhum aviso.

O Vite não faz essa conferência. Ele só retira os tipos e segue. Rode `npx tsc` antes de publicar, ou ponha os dois juntos no `package.json`:

```json package.json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  }
}
```

## Dar tipo à malha

`THREE.Mesh` sozinho aceita qualquer geometria e qualquer material. Diga quais são:

```ts girador.ts
import * as THREE from "three";

type Cubo = THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;

export function criarCubo(cor: THREE.ColorRepresentation): Cubo {
  return new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: cor }),
  );
}

export function acender(cubo: Cubo) {
  cubo.material.emissive.set("orange"); // o editor sabe que emissive existe
}
```

`ColorRepresentation` é o tipo de tudo o que serve como cor: `"tomato"`, `"#ff6347"`, `0xff6347` ou um `THREE.Color`.

## O objeto que veio sem tipo

`cena.traverse` e `getObjectByName` devolvem um `Object3D`, que pode ser luz, câmera ou malha. Pergunte antes de usar:

```ts vestir.ts
import * as THREE from "three";

export function pintarTudo(raiz: THREE.Object3D, material: THREE.Material) {
  raiz.traverse((objeto) => {
    if (objeto instanceof THREE.Mesh) {
      objeto.material = material;
    }
  });
}
```

Dentro do `if`, o TypeScript já sabe que é uma malha.

## Tipos que você mais escreve

| Tipo | Para quê |
| --- | --- |
| `THREE.Object3D` | Qualquer coisa que entra na cena |
| `THREE.Mesh<Geometria, Material>` | Uma malha com peças conhecidas |
| `THREE.ColorRepresentation` | Parâmetro de cor |
| `THREE.Vector3Like` | Um objeto com `x`, `y` e `z` |
| `THREE.Material \| THREE.Material[]` | O material de uma malha sem tipo definido |

> [!nao] Usar `as any` para calar o erro
>
> O aviso some, e o defeito fica. Quase sempre falta um `instanceof` ou o tipo da malha.

> [!atencao] As duas versões andam juntas
>
> Se `three` está em 0.188, `@types/three` também precisa estar. Com números diferentes, o editor sugere coisas que não existem, ou acusa erro em código certo. Atualize os dois no mesmo comando: `npm install three@0.188 @types/three@0.188`.
