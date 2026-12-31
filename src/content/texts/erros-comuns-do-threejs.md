> [!definicao]
>
> As **mensagens de erro** do Three.js são curtas e em inglês, e quase sempre dizem a verdade. Aqui estão as mais frequentes, com a tradução. Para tela vazia **sem mensagem**, o caminho é o [roteiro da tela preta](/conceitos/tela-preta-no-threejs).

> [!analogia] A luz do painel do carro
>
> Uma luzinha amarela acende: um motorista cobre com fita e segue. Outro abre o **manual**, acha o desenho e lê: "pressão do pneu". A luz já dizia o que era. Faltava a tradução.

```animacao
luz-do-painel-threejs
```

## Por onde começar?

```ramos
O que você vê?
Mensagem vermelha -> leia a primeira, e procure nas tabelas
Mensagem amarela -> algo foi ignorado: a cena segue, mas errada
Nada no console, tela vazia -> roteiro da tela preta
Tudo funciona, mas devagar -> cola de desempenho
Funciona aqui e não no site publicado -> endereço de arquivo
```

## Nove erros provocados

O programa causa cada erro e mostra o que o Three.js responde:

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { cena, camera, renderer } from "./palco.js";

const mostrar = (texto) => console.log("  " + texto.split("\n")[0].slice(0, 130));
THREE.setConsoleFunction((tipo, texto) => mostrar(texto)); // os avisos do Three.js passam por aqui

const erros = {
  "1. controle sem import": () => new THREE.OrbitControls(camera),
  "2. usar antes de carregar": () => { let robo; robo.position.x = 1; },
  "3. endereço errado": () => new GLTFLoader().loadAsync("/robo-que-nao-existe.glb"),
  "4. veio uma página, e não o modelo": () => new GLTFLoader().loadAsync("/pagina.html"),
  "5. modelo comprimido": () => new GLTFLoader().loadAsync("/robo-draco.glb"),
  "6. geometria na cena": () => cena.add(new THREE.BoxGeometry()),
  "7. nome trocado": () => new THREE.MeshBasicMaterial({ colour: "red" }),
  "8. position com sinal de igual": () => { cena.position = new THREE.Vector3(); },
  "9. conta com undefined": () => {
    const forma = new THREE.BufferGeometry();
    forma.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, undefined * 2, 0], 3));
    forma.computeBoundingSphere();
  },
};

for (const [nome, provocar] of Object.entries(erros)) {
  console.log(nome);
  try {
    await provocar();
  } catch (erro) {
    mostrar(erro.message);
  }
}
```

No console:

```text console
1. controle sem import
  THREE.OrbitControls is not a constructor
2. usar antes de carregar
  Cannot read properties of undefined (reading 'position')
3. endereço errado
  fetch for "https://loja.exemplo.com.br/robo-que-nao-existe.glb" responded with 404: Not Found
4. veio uma página, e não o modelo
  Unexpected token '<', "<!doctype "... is not valid JSON
5. modelo comprimido
  THREE.GLTFLoader: No DRACOLoader instance provided.
6. geometria na cena
  THREE.Object3D.add: object not an instance of THREE.Object3D.
7. nome trocado
  THREE.Material: 'colour' is not a property of THREE.MeshBasicMaterial.
8. position com sinal de igual
  Cannot assign to read only property 'position' of object '#<Scene>'
9. conta com undefined
  THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.
```

## O que fazer em cada um

| Nº | Causa | Conserto |
| --- | --- | --- |
| 1 | Os controles não moram em `THREE` | `import { OrbitControls } from "three/addons/controls/OrbitControls.js"` |
| 2 | O carregamento não terminou | Use `await`, ou mexa no modelo dentro da função de retorno |
| 3 | O arquivo não está nesse endereço | No Vite, ele vai na pasta `public`, e o caminho começa com `/` |
| 4 | O servidor devolveu a página inicial | O endereço também está errado. Abra-o no navegador e veja |
| 5 | O modelo usa Draco | Ligue o [DRACOLoader](/conceitos/draco-e-meshopt) no carregador |
| 6 | Faltou o material | `new THREE.Mesh(geometria, material)` |
| 7 | A propriedade não existe | Confira a grafia: `color`. O material saiu **branco** |
| 8 | `position` não se troca, se altera | `objeto.position.set(x, y, z)` ou `.copy(vetor)` |
| 9 | Um número virou `NaN` | Procure `undefined`, divisão por zero ou texto na conta |

O número 4 engana muita gente. Serviços de hospedagem costumam responder com o `index.html` para qualquer endereço desconhecido, e com código 200, de sucesso. O carregador recebe `<!doctype`, tenta ler e reclama da **primeira letra**.

## Na largada

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `Failed to resolve module specifier "three"` | Sem empacotador nem mapa | [Vite](/conceitos/threejs-com-vite) ou [mapa de imports](/conceitos/threejs-com-import-map) |
| `Cannot use import statement outside a module` | Falta o tipo no script | `<script type="module">` |
| `blocked by CORS policy` | Página aberta com dois cliques, ou arquivo de outro site | Use um servidor local, ou libere a [origem](/conceitos/cors-e-csp-no-3d) |
| `document is not defined` | O código rodou no servidor | Carregue a cena [só no navegador](/conceitos/nextjs-com-threejs) |
| `Multiple instances of Three.js being imported` | Duas cópias da biblioteca | Uma versão só no projeto, e imports de `"three"` em todo lugar |
| `Error creating WebGL context` | Placa bloqueada ou desligada | [Plano B](/conceitos/plano-b-sem-3d) |

## Com a cena rodando

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `Texture marked for update but no image data found` | `needsUpdate` antes de a imagem chegar | Ligue depois de carregar |
| `Too many active WebGL contexts` | Um renderizador novo a cada visita | [dispose](/conceitos/dispose-no-threejs) ao sair, ou [um só para todos](/conceitos/varios-canvas-e-cenas) |
| `Context Lost` | A placa reiniciou, ou faltou memória | [Recuperar o contexto](/conceitos/contexto-perdido) |
| `Shader Error 0 - VALIDATE_STATUS false` | O shader não compilou | Leia a linha `ERROR:` logo abaixo |
| `has been deprecated` | Nome antigo, que vai sumir | [Guia de atualização](/conceitos/atualizar-threejs) |
| `has been removed` | Já sumiu | O aviso costuma dizer o substituto |

## Sem mensagem, mas errado

| Sintoma | Suspeito |
| --- | --- |
| Cores lavadas ou escuras demais | [Espaço de cor](/conceitos/cor-e-espaco-de-cor) da textura |
| Superfície piscando | [Z-fighting](/conceitos/z-fighting) |
| Imagem esticada ao mudar a janela | Faltou `camera.updateProjectionMatrix()` |
| Sombra não aparece | Falta uma das [quatro chaves](/conceitos/ligar-sombras-no-threejs) |
| Gira rápido em uma tela e devagar em outra | Faltou o [delta](/conceitos/timer-e-delta) |
| Vidro some atrás de vidro | [Ordem de desenho](/conceitos/ordem-de-desenho) |

> [!nao] Copiei a solução de 2021
>
> O Three.js muda várias vezes por ano, e `outputEncoding`, `Geometry` e `examples/js` já não existem. O pior caso é o **silencioso**: escrever em uma propriedade antiga não dá erro, porque o JavaScript cria a propriedade na hora. Olhe a data da resposta e o número da versão.

> [!atencao] Procure a parte fixa
>
> Na busca, tire da mensagem o que é seu: endereço, nome de variável, número da linha. Ponha o resto **entre aspas**, com `three.js` ao lado. E monte uma cena de vinte linhas com o defeito: metade das vezes, ele se explica no caminho.
