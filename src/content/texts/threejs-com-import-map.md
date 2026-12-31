> [!definicao]
>
> Um **import map** é um bloco no HTML que ensina ao navegador o que significa cada nome de `import`. Com ele, `import "three"` funciona sem instalar nada, buscando a biblioteca em uma **CDN**, um servidor público de arquivos.

> [!analogia] A agenda do celular
>
> Você toca em "Vó", e o telefone liga para o número certo. Sem a agenda, "Vó" não quer dizer nada para a operadora. O import map é a agenda: `three` é o nome, e o endereço comprido é o número.

```animacao
agenda-do-celular-threejs
```

## O arquivo inteiro

```html index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Cubo sem instalar nada</title>
    <style>
      body { margin: 0; }
      canvas { display: block; }
    </style>
    <script type="importmap">
      {
        "imports": {
          "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
          "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"
        }
      }
    </script>
  </head>
  <body>
    <script type="module">
      import * as THREE from "three";
      import { OrbitControls } from "three/addons/controls/OrbitControls.js";

      const cena = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
      camera.position.set(2, 2, 4);

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(innerWidth, innerHeight);
      document.body.append(renderer.domElement);

      const cubo = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
      cena.add(cubo);

      const controles = new OrbitControls(camera, renderer.domElement);
      renderer.setAnimationLoop(() => {
        controles.update();
        renderer.render(cena, camera);
      });
    </script>
  </body>
</html>
```

Aparece um cubo colorido, com uma cor para cada lado, que gira quando você arrasta. O `MeshNormalMaterial` dispensa luz, então o exemplo fica curto.

## Lendo o mapa

| Linha | O que ensina |
| --- | --- |
| `"three"` | Um nome exato leva a um arquivo |
| `"three/addons/"` | Um começo de caminho. A barra no fim é obrigatória |

Com a segunda linha, `three/addons/controls/OrbitControls.js` vira o endereço da CDN mais `controls/OrbitControls.js`.

## Ainda é preciso um servidor

Com o script dentro do próprio HTML, a página até abre com dois cliques. Mas basta criar um arquivo `main.js` separado ou carregar uma imagem para o navegador bloquear. Ligue um servidor na pasta:

```bash
npx serve .
```

Se você tem Python e não tem Node, `python3 -m http.server` faz o mesmo papel.

## Os erros que todo mundo encontra

| Mensagem no console | Causa |
| --- | --- |
| `Failed to resolve module specifier "three"` | Falta o import map, ou ele veio depois do script |
| `404` em `OrbitControls` | Faltou o `.js` no fim do `import` |
| `THREE is not defined` | O código é antigo e espera a biblioteca global |
| `Multiple instances of Three.js being imported` | Duas versões ao mesmo tempo na página |

A primeira mensagem, provocada de propósito em uma página sem o mapa:

```text console
TypeError: Failed to resolve module specifier "three". Relative references must start with either "/", "./", or "../".
```

## Tutoriais antigos

Até o fim de 2023 era comum ver isto:

```html antigo
<script src="three.min.js"></script>
```

O arquivo `three.min.js` foi **removido** na versão r161. Hoje a biblioteca só vem como módulo. Se o tutorial usa a tag acima, ele é velho, e outros nomes também terão mudado.

## Quando usar

```ramos
Import map ou Vite?
Um exemplo para mostrar a alguém -> Import map
Uma aula, um rascunho no CodePen -> Import map
Um site com vários arquivos e pacotes -> Vite
TypeScript, testes, publicação -> Vite
```

> [!nao] Escrever o endereço sem a versão
>
> `npm/three/build/...` entrega sempre a mais nova. Um dia ela muda um nome, e a página que funcionava há um ano quebra sozinha. Escreva `three@0.188.0`.

> [!atencao] A CDN pode cair ou ser bloqueada
>
> Redes de empresas e escolas às vezes bloqueiam CDNs. Para uma apresentação importante, baixe as pastas `build` e `examples/jsm` do pacote e aponte o mapa para elas, com caminhos começando por `./`.
