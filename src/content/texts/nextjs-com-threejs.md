> [!definicao]
>
> No **Next.js**, a página é montada primeiro no **servidor**, e chega ao visitante já com HTML. O servidor não tem tela, mouse nem placa de vídeo. Usar Three.js no Next é saber **o que cada lado faz**: o servidor entrega o texto e o espaço reservado, e o navegador acende o 3D.

> [!analogia] O convite e a festa
>
> A gráfica imprime o convite: data, lugar, hora. Ela não imprime a música nem o bolo. Isso só existe **no salão**, no dia. O servidor é a gráfica: entrega um HTML bonito e completo. O 3D é a festa, e acontece no aparelho de quem veio.

```animacao
convite-e-festa-threejs
```

## O que sai do servidor

Dá para ver sem instalar o Next. O React tem uma função que faz o papel do servidor, e ela roda no Node:

```js servidor.mjs
import { createElement as criar } from "react";
import { renderToString } from "react-dom/server";
import { Canvas } from "@react-three/fiber";

function Cubo() {
  console.log("o cubo rodou"); // não vai aparecer
  return criar("mesh", null, criar("boxGeometry"));
}

const pagina = criar("main", null, criar("h1", null, "Cadeira Lia"), criar(Canvas, null, criar(Cubo)));
console.log(renderToString(pagina).replaceAll("><", ">\n<"));
```

Rode com o Node:

```bash
node servidor.mjs
```

```text saída
<main>
<h1>Cadeira Lia</h1>
<div style="position:relative;width:100%;height:100%;overflow:hidden;pointer-events:auto">
<div style="width:100%;height:100%">
<canvas style="display:block">
</canvas>
</div>
</div>
</main>
```

O título está lá, pronto para o buscador. O `<Canvas>` virou um `canvas` **vazio**, e o componente `Cubo` nem foi chamado. Por isso o React Three Fiber convive bem com o servidor: ele só monta a cena quando chega ao navegador.

## O que quebra

O Three.js puro não tem essa proteção. Partes dele rodam em qualquer lugar, e partes pedem um navegador:

```js puro.mjs
import * as THREE from "three";

const malha = new THREE.Mesh(new THREE.BoxGeometry());
console.log("vértices:", malha.geometry.attributes.position.count);

try {
  new THREE.WebGLRenderer();
} catch (erro) {
  console.log("renderizador:", erro.message);
}
```

No Node:

```bash
node puro.mjs
```

```text saída
vértices: 24
renderizador: document is not defined
```

Conta de matemática funciona. Renderizador, textura e som, não. O erro aparece no `next build`, ou na primeira visita, como `document is not defined` ou `window is not defined`.

A saída é criar essas coisas **dentro** de um `useEffect`, que só roda no navegador. Um `const renderer = new WebGLRenderer()` solto no topo do arquivo quebra, mesmo com `"use client"`.

## O arquivo da cena

O `"use client"` na primeira linha diz que aquele componente precisa do navegador. Sem ele, ganchos como `useRef` e `useFrame` dão erro.

```tsx components/Cena.jsx
"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

export default function Cena() {
  return (
    <Canvas camera={{ position: [3, 2, 5] }}>
      <hemisphereLight args={["white", "gray", 3]} />
      <mesh>
        <boxGeometry />
        <meshStandardMaterial color="tomato" />
      </mesh>
      <OrbitControls />
    </Canvas>
  );
}
```

O nome engana: `"use client"` **não** impede o servidor de rodar o componente. Ele roda lá uma vez, para montar o HTML, e de novo no navegador.

## Tirar o 3D do primeiro pacote

O Three.js com React Three Fiber pesa centenas de quilobytes. Quem abriu a página para ler o preço não precisa esperar por isso. O [`next/dynamic`](/conceitos/next-dynamic) baixa a cena **depois**:

```tsx components/Vitrine.jsx
"use client";
import dynamic from "next/dynamic";

const Cena = dynamic(() => import("./Cena"), {
  ssr: false,
  loading: () => <img src="/cadeira.webp" alt="Cadeira Lia, de madeira clara" />,
});

export default function Vitrine() {
  return <div style={{ height: 480 }}><Cena /></div>;
}
```

A foto do produto ocupa o lugar enquanto o 3D não vem, e continua lá se ele nunca vier. O `ssr: false` só é aceito em arquivo com `"use client"`; em um componente de servidor, o Next recusa.

A página em si, o `app/page.jsx`, continua sendo do servidor: título, preço e texto em HTML, com `<Vitrine />` no meio.

Os dois arquivos do Next vêm da documentação dele, e **não foram executados** aqui. Os dois testes com Node, acima, foram.

## Trocar de página sem apagar o 3D

A cada navegação, o Next desmonta a página velha, e o `<Canvas>` vai junto. Se o 3D é o fundo do site todo, ponha a cena no `layout`, que **não é desmontado**. Cada página avisa por uma loja o que quer ver, e a câmera viaja até lá.

```ramos
Onde colocar o Canvas no Next?
Um produto em uma página -> na página, com next/dynamic
Fundo animado do site inteiro -> no layout, uma vez só
Vários produtos em uma lista -> um Canvas só, com o View do drei
Só uma imagem parada -> next/image, sem 3D nenhum
```

> [!nao] "Hydration failed" depois de colocar a cena
>
> O HTML do servidor saiu diferente do que o navegador montou. Costuma ser um `window.innerWidth` ou um `Math.random()` usado direto no JSX. Leve para um `useEffect`, ou use `ssr: false`. O caso geral está em [Erros de hidratação](/conceitos/erros-de-hidratacao).

> [!atencao] Os arquivos do modelo
>
> Ponha o `.glb` em `public/` e chame por `/cadeira.glb`. Não importe com `import`: o Next não conhece a extensão, e o build reclama.
