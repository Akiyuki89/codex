> [!definicao]
>
> O **Threlte** é a ponte entre o Three.js e o **Svelte**. A tag `<T.Mesh>` cria um `THREE.Mesh`, `<T.BoxGeometry>` cria a geometria, e assim por diante. Como o Svelte é um **compilador**, cada variável já sai ligada à propriedade que ela muda, e o navegador não compara árvore nenhuma.

> [!analogia] A chave feita na hora
>
> Você leva a chave da porta ao chaveiro. Ele olha os dentes e corta **uma cópia que abre só aquela porta**. Ninguém carrega um molho com trezentas chaves para achar a certa. O Svelte faz isso na compilação: para cada valor que muda, ele já deixa pronto o código que mexe naquele ponto.

```animacao
chave-na-hora-threejs
```

## Preparar o projeto

```bash no terminal
npm create vite@latest meu-3d -- --template svelte
cd meu-3d
npm install three @threlte/core @threlte/extras
```

## Um móbile de pratos

A cena fica em um arquivo próprio, porque os ganchos só funcionam dentro do `<Canvas>`:

```html Mobile.svelte
<script>
  import { T, useTask } from "@threlte/core";
  import { interactivity } from "@threlte/extras";

  let { vento } = $props();
  let giro = $state(0);
  let escolhido = $state(-1);
  const cores = ["tomato", "gold", "seagreen", "skyblue"];

  interactivity();
  useTask((delta) => { giro += vento * delta; });
</script>

<T.PerspectiveCamera makeDefault position={[0, 0.6, 6]} fov={45} oncreate={(camera) => camera.lookAt(0, 0, 0)} />
<T.HemisphereLight args={["white", "gray", 2]} />
<T.DirectionalLight position={[3, 5, 4]} intensity={3} />

<T.Group rotation.y={giro} position.y={1}>
  <T.Mesh rotation.x={Math.PI / 2}>
    <T.TorusGeometry args={[1.5, 0.03, 8, 64]} />
    <T.MeshStandardMaterial color="#5b4636" />
  </T.Mesh>
  {#each cores as cor, i}
    <T.Mesh
      position={[i - 1.5, -1.4 - (i % 2) * 0.5, 0]}
      scale={escolhido === i ? 1.4 : 1}
      onclick={() => (escolhido = i)}
    >
      <T.SphereGeometry args={[0.35, 32, 16]} />
      <T.MeshStandardMaterial color={cor} />
    </T.Mesh>
  {/each}
</T.Group>
```

O `App.svelte` põe o Canvas na página, com um controle comum ao lado:

```html App.svelte
<script>
  import { Canvas } from "@threlte/core";
  import Mobile from "./Mobile.svelte";

  let vento = $state(0.3);
</script>

<label style="position: absolute; z-index: 1; margin: 16px">
  Vento <input type="range" min="0" max="3" step="0.1" bind:value={vento} />
</label>
<div style="height: 100vh; background: #dfe8f3">
  <Canvas>
    <Mobile {vento} />
  </Canvas>
</div>
```

Repare em `giro`. No React, mudar um `useState` a cada quadro roda o componente inteiro, e por isso se usa o `ref`. Aqui, `giro` é um `$state` comum, e está certo: o Svelte já sabe que ele só mexe na rotação do grupo, e faz **só isso**.

O ponto em `rotation.y` é o jeito do Threlte de mudar uma parte só. No React seria `rotation-y`.

## De um para o outro

| React Three Fiber | Threlte |
| --- | --- |
| `<mesh>` | `<T.Mesh>` |
| `args={[1, 1, 1]}` | `args={[1, 1, 1]}` |
| `position-y={1}` | `position.y={1}` |
| `useFrame` | `useTask` |
| `useThree` | `useThrelte` |
| `onClick` | `onclick`, depois de chamar `interactivity()` |
| `<primitive object={x} />` | `<T is={x} />` |
| `ref` | `bind:ref`, ou `oncreate` |
| `drei` | `@threlte/extras` |

O `makeDefault` diz qual câmera a cena usa. Sem ele, o Threlte usa uma câmera própria, e a sua fica lá sem função.

## Os outros pacotes

| Pacote | O que traz |
| --- | --- |
| `@threlte/extras` | Controles, modelos, texto, ambiente, eventos |
| `@threlte/rapier` | Física |
| `@threlte/xr` | Realidade virtual e aumentada |
| `@threlte/flex` | Colocar objetos em linhas e colunas |

## Economizar quadros

O Threlte desenha **sob demanda** por padrão. Se nenhuma propriedade mudou e nenhuma tarefa está rodando, ele não desenha. Você ganha de graça o que nos outros precisa ligar. Se mexer em um objeto por fora das tags, avise com o `invalidate`, que vem do `useThrelte`.

## Com SvelteKit

O SvelteKit monta a página no servidor, que não tem placa de vídeo. O `<Canvas>` do Threlte só cria a cena no navegador, e por isso não quebra. O que quebra é **código seu** no topo do arquivo que use `window` ou `document`: leve para o `onMount`. Esta parte vem da documentação, e não foi executada aqui.

> [!nao] "No Threlte context found" ao usar useTask
>
> O gancho foi chamado no mesmo componente que contém o `<Canvas>`, e ali ainda é o lado de fora. Passe a cena para um componente filho, como o `Mobile` do exemplo.

> [!atencao] Escolha pelo site, e não pela cena
>
> React, Vue e Svelte desenham a mesma coisa, com o mesmo Three.js. Use a ponte da ferramenta que o time já domina. Trocar o framework do site só por causa do 3D sai caro, e a cena não melhora.
