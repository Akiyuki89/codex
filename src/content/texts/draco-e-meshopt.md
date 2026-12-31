> [!definicao]
>
> **Draco** e **Meshopt** são compressões para a **forma** do modelo: posições, normais, índices. O arquivo viaja pequeno, e a página o abre de volta antes de mandar para a placa.

> [!analogia] A barraca de acampamento
>
> No saco, ela cabe debaixo do braço. Aberta, dorme a família inteira. O preço é **armar** quando chega. Uma barraca que cabe em um saco minúsculo e leva meia hora para armar pode ser pior que outra, um pouco maior, que se abre em um minuto.

```animacao
barraca-no-saco-threejs
```

## Comprimir

O `vaso.glb` deste teste é um vaso com 120 mil triângulos, sem textura:

```bash
npx @gltf-transform/cli draco public/vaso.glb public/vaso-draco.glb
npx @gltf-transform/cli meshopt public/vaso.glb public/vaso-meshopt.glb
npx @gltf-transform/cli draco public/robo.glb public/robo-draco.glb
npx @gltf-transform/cli meshopt public/robo.glb public/robo-meshopt.glb
```

```text saída
vaso.glb (2.66 MB) → vaso-draco.glb (190.74 KB)
vaso.glb (2.66 MB) → vaso-meshopt.glb (458.09 KB)
robo.glb (463.99 KB) → robo-draco.glb (258.11 KB)
robo.glb (463.99 KB) → robo-meshopt.glb (175.49 KB)
```

No vaso, que é só forma, o Draco vence com folga. No robô, que tem **catorze animações**, o Meshopt vence, porque ele também encolhe os movimentos. O Draco nem toca neles.

A conta muda mais uma vez no servidor. O arquivo Meshopt foi pensado para ser comprimido de novo, com gzip ou Brotli:

```bash
gzip -c public/vaso-draco.glb | wc -c
gzip -c public/vaso-meshopt.glb | wc -c
```

```text saída
149384
129577
```

Agora o Meshopt passou à frente. Confira se o seu servidor comprime arquivos `.glb`: muitos só fazem isso com texto.

## Abrir

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { cena, camera, controles } from "./palco.js";

const carregador = new GLTFLoader();
carregador.setDRACOLoader(new DRACOLoader());   // sabe abrir Draco
carregador.setMeshoptDecoder(MeshoptDecoder);   // sabe abrir Meshopt

const [vaso, robo] = await Promise.all([
  carregador.loadAsync("/vaso-draco.glb"),
  carregador.loadAsync("/robo-meshopt.glb"),
]);
vaso.scene.position.x = -2.5;
vaso.scene.scale.setScalar(1.6);
robo.scene.position.x = 2;
cena.add(vaso.scene, robo.scene);
console.log("animações do robô:", robo.animations.length);

camera.position.set(0, 4, 10);
controles.target.set(0, 2, 0);
```

O vaso e o robô aparecem como os originais. Arquivos **sem** compressão continuam abrindo no mesmo carregador.

Desde versões recentes, o `DRACOLoader` acha sozinho os arquivos do decodificador, que vêm junto com os addons, e o Vite os inclui na versão final. Tutoriais antigos pedem para copiar uma pasta e chamar `setDecoderPath`. Isso ainda vale quando você usa outra ferramenta ou quer servir de outro endereço.

## Qual escolher

| | Draco | Meshopt |
| --- | --- | --- |
| Encolhe a forma | Muito | Bastante, e mais com gzip |
| Encolhe animação e morph targets | Não | Sim |
| Abrir | Mais lento, em outra linha de trabalho | Muito rápido |
| Decodificador a baixar | Uns 250 kB, fora da compressão | Uns 30 kB |
| Bom para | Peças escaneadas, estátuas | Quase todo o resto |

Para um modelo de 50 kB, nenhum dos dois: o decodificador do Draco pesa mais que a economia.

## O que se perde

Os dois arredondam as posições. Em vez de sete casas decimais, cada ponto cai em uma grade fina, de milhares de linhas em cada direção. Em um vaso, não se vê. Em um **terreno de dez quilômetros**, a grade fica larga, e o chão pode mostrar degraus ou frestas entre os pedaços.

Se aparecer, peça mais precisão: `--quantize-position 16`.

> [!nao] "No DRACOLoader instance provided" ou "setMeshoptDecoder must be called"
>
> O arquivo está comprimido, e o carregador não sabe abrir. Ligue o decodificador **antes** do `loadAsync`. Se você não sabia da compressão, quem exportou marcou a caixinha.

> [!atencao] Olhe primeiro para as texturas
>
> Em quase todo modelo realista, as imagens são nove décimos do peso. Comprimir a forma de um arquivo de 30 MB com 28 MB de fotos não muda nada. Comece pelas [texturas](/conceitos/tamanho-e-memoria-de-texturas).
