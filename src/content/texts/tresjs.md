> [!definicao]
>
> O **TresJS** leva a cena do Three.js para dentro do template do **Vue**. A ideia é a do React Three Fiber: cada tag cria um objeto, e as props viram propriedades dele. `<TresMesh>` é um `THREE.Mesh`, e `<TresBoxGeometry>` é uma `THREE.BoxGeometry`.

> [!analogia] O sotaque de cada região
>
> No Recife e em Porto Alegre se fala português. O bolo é o mesmo; muda o jeito de pedir. React, Vue e Svelte são **sotaques** para a mesma cena. Quem sabe o que é uma malha e uma luz se entende em qualquer um, depois de uma tarde de ouvido.

```animacao
sotaque-da-regiao-threejs
```

## Preparar o projeto

```bash no terminal
npm create vite@latest meu-3d -- --template vue
cd meu-3d
npm install three @tresjs/core @tresjs/cientos
```

O Vue precisa ser avisado de que `TresMesh` não é um componente comum. Isso é feito uma vez, na configuração do Vite:

```js vite.config.js
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { templateCompilerOptions } from "@tresjs/core";

export default defineConfig({
  plugins: [vue({ ...templateCompilerOptions })],
});
```

## Um cata-vento

A parte que gira fica em um componente só dela:

```vue CataVento.vue
<script setup>
import { shallowRef } from "vue";
import { useLoop } from "@tresjs/core";

const props = defineProps({ velocidade: Number, cor: String });
const roda = shallowRef();

const { onBeforeRender } = useLoop();
onBeforeRender(({ delta }) => {
  if (roda.value) roda.value.rotation.z += props.velocidade * delta;
});
</script>

<template>
  <TresGroup ref="roda">
    <TresGroup v-for="n in 4" :key="n" :rotation-z="(n * Math.PI) / 2">
      <TresMesh :position-y="0.7" :rotation-x="Math.PI" :scale-z="0.2">
        <TresConeGeometry :args="[0.5, 1.3, 4]" />
        <TresMeshStandardMaterial :color="n % 2 ? cor : 'white'" />
      </TresMesh>
    </TresGroup>
  </TresGroup>
</template>
```

A página monta a cena e tem um botão comum do Vue:

```vue App.vue
<script setup>
import { ref } from "vue";
import { TresCanvas } from "@tresjs/core";
import CataVento from "./CataVento.vue";

const vento = ref(1);
</script>

<template>
  <button style="position: absolute; z-index: 1; margin: 16px" @click="vento += 2">Mais vento ({{ vento }})</button>
  <div style="height: 100vh">
    <TresCanvas clear-color="#dfe8f3">
      <TresPerspectiveCamera :position="[1, 0.5, 7]" :look-at="[0, -0.5, 0]" />
      <TresHemisphereLight :args="['white', 'gray', 2]" />
      <TresDirectionalLight :position="[3, 5, 4]" :intensity="3" />
      <CataVento :velocidade="vento" cor="tomato" />
      <TresMesh :position="[0, -1.6, -0.3]">
        <TresCylinderGeometry :args="[0.05, 0.05, 3.2]" />
        <TresMeshStandardMaterial color="#5b4636" />
      </TresMesh>
    </TresCanvas>
  </div>
</template>
```

O botão muda `vento`, o valor desce como prop, e o cata-vento acelera. A cena não foi refeita.

O `useLoop` só funciona em um componente **filho** do `<TresCanvas>`. É a mesma regra do `useFrame` no React.

## De um para o outro

| React Three Fiber | TresJS |
| --- | --- |
| `<Canvas>` | `<TresCanvas>` |
| `<mesh>` | `<TresMesh>` |
| `args={[1, 1, 1]}` | `:args="[1, 1, 1]"` |
| `position-y={1}` | `:position-y="1"` |
| `useFrame` | `useLoop` e `onBeforeRender` |
| `useThree` | `useTres` |
| `onClick` | `@click` |
| `<primitive object={x} />` | `<primitive :object="x" />` |
| `drei` | `@tresjs/cientos` |

No `cientos` estão o `OrbitControls`, o `useGLTF`, o `Environment` e outros atalhos com nomes que você já conhece.

## O cuidado com ref

O `ref` do Vue observa um objeto **por inteiro**: cada propriedade, cada filho. Uma malha tem centenas de campos, e muitos mudam a cada quadro. Guardada em `ref`, ela fica lenta, e às vezes dá erro.

O `shallowRef` observa só a troca do objeto, e não o que há dentro. Use sempre ele para malhas, texturas e modelos. O motivo completo está em [Reatividade rasa no Vue](/conceitos/reatividade-rasa-no-vue).

Para o que anima, vale o mesmo conselho do React: mexa no objeto pelo `shallowRef`, dentro do laço, e deixe o `ref` comum para o que o visitante escolhe.

## Com Nuxt

O módulo `@tresjs/nuxt` faz a configuração por você. O 3D só existe no navegador, então o `<TresCanvas>` fica dentro de `<ClientOnly>`, ou em um componente com o final `.client.vue`. Essa parte vem da documentação, e não foi executada aqui.

> [!nao] A cena não aparece, e nenhum erro surge
>
> O `<TresCanvas>` ocupa o tamanho do pai, e o pai está sem altura. Dê uma altura à `div`, ou use a prop `window-size`, que ocupa a janela inteira.

> [!atencao] Nem sempre precisa de biblioteca
>
> Para uma cena só, dá para usar o Three.js puro no `onMounted` e chamar o `dispose` no `onUnmounted`. O TresJS compensa quando a cena **muda com os dados** da página.
