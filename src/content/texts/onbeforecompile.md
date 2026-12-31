> [!definicao]
>
> O **`onBeforeCompile`** é uma função do material chamada **antes** de o shader ir para a placa. Ela recebe o texto completo, e você troca o que quiser. O resto, com luz, sombra, neblina e textura, continua funcionando.

> [!analogia] A torneira nova na pia
>
> Você quer uma torneira bonita. Não quebra a parede nem refaz o encanamento: fecha o registro, desenrosca a velha, enrosca a nova na **mesma rosca**. A água, o cano e o ralo nem ficam sabendo. O segredo é achar a rosca certa.

```animacao
torneira-nova-na-pia-threejs
```

## Um planeta que se dissolve

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, sol, aCadaQuadro } from "./palco.js";

renderer.shadowMap.enabled = true;
sol.castShadow = true;

const uniforms = { tempo: { value: 0 }, corte: { value: 0 } };
function dissolver(material) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms); // os meus, junto com os dele

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\n varying vec3 vPonto; uniform float tempo;")
      .replace("#include <begin_vertex>", `
        #include <begin_vertex>
        transformed += normal * sin(position.y * 6.0 + tempo * 2.0) * 0.05; // incha em anéis
        vPonto = position;`);

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `
        #include <common>
        varying vec3 vPonto; uniform float corte;
        float sorteio(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5); }`)
      .replace("#include <clipping_planes_fragment>", `
        #include <clipping_planes_fragment>
        float resto = sorteio(floor(vPonto * 12.0)) - corte;
        if (resto < 0.0) discard;`);

    if (shader.fragmentShader.includes("#include <emissivemap_fragment>")) {
      shader.fragmentShader = shader.fragmentShader.replace("#include <emissivemap_fragment>", `
        #include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.35, 0.05) * smoothstep(0.12, 0.0, resto) * step(0.01, corte);`); // brasa na beira
    }
  };
  return material;
}

const planeta = new THREE.Mesh(
  new THREE.SphereGeometry(1.1, 96, 64),
  dissolver(new THREE.MeshStandardMaterial({ color: "steelblue", roughness: 0.4, side: THREE.DoubleSide })),
);
planeta.castShadow = true;
planeta.customDepthMaterial = dissolver(new THREE.MeshDepthMaterial()); // a sombra também se dissolve
const chao = new THREE.Mesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "lightgray" }));
chao.position.y = -1.3;
chao.receiveShadow = true;
cena.add(planeta, chao);
camera.position.set(0, 1, 5);

aCadaQuadro((segundos) => {
  uniforms.tempo.value = segundos;
  uniforms.corte.value = Math.sin(segundos * 0.8) * 0.5 + 0.35;
});
```

Uma bola azul iluminada perde pedaços quadrados com a beira em brasa, e depois se refaz. A sombra no chão tem os **mesmos buracos**. Toda a iluminação é do material pronto.

## As roscas

O shader pronto é montado com pedaços, os `#include <...>`. Cada nome é um ponto de encaixe:

| Pedaço | Onde fica | Para mexer em |
| --- | --- | --- |
| `<common>` | No topo, fora do `main` | Declarar uniforms, varyings e funções |
| `<begin_vertex>` | Vertex | `transformed`: o lugar do ponto |
| `<beginnormal_vertex>` | Vertex | `objectNormal`: a normal |
| `<color_fragment>` | Fragment | `diffuseColor`: a cor antes da luz |
| `<roughnessmap_fragment>` | Fragment | `roughnessFactor` |
| `<emissivemap_fragment>` | Fragment | `totalEmissiveRadiance` |
| `<opaque_fragment>` | Fragment, no fim | A cor depois da luz |

A lista inteira está na pasta `src/renderers/shaders/ShaderChunk` do pacote. Abrir o arquivo é o jeito de saber o nome das variáveis.

## A troca, conferida

O `replace` não reclama quando não acha. Se o nome mudou em uma versão nova, o efeito **some em silêncio**. Este programa avisa:

```js conferir.js
import * as THREE from "three";

function trocar(texto, procurado, novo) {
  if (!texto.includes(procurado)) throw new Error(`não achei ${procurado}`);
  return texto.replace(procurado, novo);
}
const { vertexShader } = THREE.ShaderLib.standard;
console.log("pedaços no vertex:", vertexShader.match(/#include <\w+>/g).length);
trocar(vertexShader, "#include <begin_vertex>", "...");
console.log("begin_vertex: achei");
try { trocar(vertexShader, "#include <begin_vertx>", "..."); } catch (erro) { console.log("com erro de digitação:", erro.message); }
```

```bash
node conferir.js
```

```text saída
pedaços no vertex: 33
begin_vertex: achei
com erro de digitação: não achei #include <begin_vertx>
```

## Uniforms de fora

A função roda **uma vez**, quando o material aparece pela primeira vez. Guarde o objeto `uniforms` do lado de fora, como no exemplo, e mude o `value` à vontade.

## Dois materiais, um shader

O Three.js reaproveita um shader já compilado quando a configuração é igual. Ele compara também o **texto** da sua função. Se a mesma função produz resultados diferentes, por causa de uma variável de fora, ele não percebe. Diga você:

```js trecho
const material = new THREE.MeshStandardMaterial();
const listrado = true;
material.onBeforeCompile = (shader) => {
  if (listrado) shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>",
    "#include <color_fragment>\n diffuseColor.rgb *= step(0.5, fract(gl_FragCoord.y / 10.0));");
};
material.customProgramCacheKey = () => (listrado ? "listrado" : "liso");
```

> [!nao] Funcionava, atualizei o Three.js e parou
>
> Os pedaços são assunto **interno**, e mudam de nome entre versões. Prenda a versão no `package.json`, use a função `trocar` de cima e leia o guia de migração antes de subir.

> [!atencao] No WebGPU o caminho é outro
>
> O `WebGPURenderer` ignora o `onBeforeCompile`. Lá, a mesma ideia é oficial: `material.colorNode`, `material.positionNode` e outros encaixes com nome estável. O módulo seguinte da trilha mostra como.
