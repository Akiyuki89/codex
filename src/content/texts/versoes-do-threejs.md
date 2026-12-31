> [!definicao]
>
> O Three.js numera as **revisões** em sequência: r186, r187, r188. No npm, elas aparecem como `0.186.0`, `0.187.0`, `0.188.0`. Cada uma pode mudar o nome ou o comportamento de alguma coisa.

> [!analogia] O mercado que muda as prateleiras
>
> De tempos em tempos, o arroz sai do corredor 3 e vai para o 7. Por algumas semanas, fica uma **plaquinha**: "arroz agora no 7". Depois a plaquinha some. Quem volta após dois anos, com a lista de corredores antiga, não acha nada.

```animacao
corredor-do-arroz-threejs
```

## Qual é a minha

```js versao.js
import * as THREE from "three";
console.log("revisão", THREE.REVISION);
```

```bash
node versao.js
```

```text saída
revisão 188
```

No projeto instalado, `npm ls three` mostra o mesmo número.

## O ritmo

Datas de publicação no GitHub do projeto:

| Versão | Data |
| --- | --- |
| r182 | 10 de dezembro de 2025 |
| r183 | 20 de fevereiro de 2026 |
| r184 | 16 de abril de 2026 |
| r185 | 1º de julho de 2026 |
| r186 | 24 de setembro de 2026 |
| r187 | 30 de outubro de 2026 |
| r188 | 21 de dezembro de 2026 |

Durante muitos anos saiu uma por mês. Em 2026 foram seis no ano.

## Por que o número começa com zero

Na numeração comum, `2.4.1` promete que a `2.5` não quebra o seu código. Quem fica em `0.` não promete nada. E o npm sabe disso:

```json package.json
{
  "dependencies": {
    "three": "^0.188.0"
  }
}
```

O `^` costuma aceitar novidades. Com versões `0.`, ele aceita só o último número: `0.188.1` entra, `0.189.0` não. Você só muda quando pedir.

## A plaquinha: avisos de função antiga

Quando algo vai sair, o Three.js avisa no console. O relógio `Clock`, muito comum em tutoriais, é um caso:

```js relogio.js
import * as THREE from "three";
const relogio = new THREE.Clock();
console.log("ainda funciona:", relogio.getElapsedTime() >= 0);
```

```bash
node relogio.js
```

```text saída
ainda funciona: true
THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.
```

O código roda, e a mensagem diz o que usar no lugar. Segundo o guia oficial, esses avisos duram **dez versões**. Depois, o nome desaparece, e o código quebra.

## Mudanças que você vai encontrar em código antigo

| Antes | Agora | Desde |
| --- | --- | --- |
| `three.min.js` | Módulos e import map | r161 |
| `Clock` | `Timer` | r183 |
| `renderer.outputEncoding` | `renderer.outputColorSpace` | r152 |
| `texture.encoding = sRGBEncoding` | `texture.colorSpace = SRGBColorSpace` | r152 |
| `TextGeometry` com `height` | `depth` | r163 |
| `RGBELoader` | `HDRLoader` | r180 |
| `PCFSoftShadowMap` | `PCFShadowMap`, que já é suave | r182 |
| `PostProcessing` | `RenderPipeline` | r183 |
| `LightProbe` | Mapa de ambiente ou `LightProbeGrid` | r188 |

As luzes também mudaram na r155. Uma cena antiga pode ficar bem mais **escura** ou mais clara sem nenhum erro no console.

## Atualizar

**Atualizar sem susto**

```fluxo
Tire fotos da cena como ela está
Suba no máximo dez versões por vez
Leia no guia de migração cada versão do caminho
Abra o console e resolva os avisos
Compare com as fotos
```

O guia fica no wiki do repositório, em `github.com/mrdoob/three.js/wiki/Migration-Guide`. A recomendação de ir de dez em dez é dele: assim você sempre passa por uma versão que ainda tem a plaquinha.

> [!nao] Usar `npm install three@latest` na véspera da entrega
>
> Atualização é tarefa de um dia calmo, com tempo de olhar a cena inteira. O erro pode ser só uma cor diferente, que ninguém vê na pressa.

> [!atencao] Ao ler um tutorial, procure a data
>
> As cores mudaram em abril de 2023 (r152), e as luzes, em julho (r155). Se a sua cena não fica igual à do vídeo e o código é idêntico, a versão é a primeira suspeita.
