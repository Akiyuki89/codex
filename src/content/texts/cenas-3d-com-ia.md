> [!definicao]
>
> Ferramentas de **inteligência artificial** ajudam no 3D de dois modos: escrevem **código** a partir de uma descrição, e criam **modelos** a partir de um texto ou de uma foto. As duas coisas economizam o começo. O que sai é um rascunho: às vezes ótimo, às vezes com aparência de certo e um erro no meio.

> [!analogia] O estagiário apressado
>
> Ele leu todos os manuais, inclusive os velhos. Você pede, e em um minuto há algo na mesa, arrumado e seguro de si. Às vezes a peça citada **não é mais fabricada**. Ele não mentiu: misturou edições. Um bom chefe não o dispensa, e também não assina sem ler.

```animacao
estagiario-apressado-threejs
```

## Pedir bem

| Pedido fraco | Pedido que funciona |
| --- | --- |
| "Faça uma cena 3D legal" | "Uma mesa com três canecas, vista de cima, sombra macia" |
| Sem versão | "Three.js r188, módulos ES, sem bibliotecas extras" |
| Sem contexto | Cole o seu `palco.js` e diga: use este |
| Tudo de uma vez | Uma coisa por pedido, testando no meio |
| "Está errado, conserte" | A mensagem inteira do console, e o que você esperava |

Dizer a **versão** é o que mais ajuda. O Three.js muda todo mês, e a internet está cheia de código de cinco anos atrás. Foi com ele que as ferramentas aprenderam.

## O teste dos nomes

Muito erro aparece antes de abrir o navegador. O programa abaixo lê um arquivo e confere se cada `THREE.Alguma` ainda existe na versão instalada:

```js conferir.mjs
import fs from "node:fs";
import * as THREE from "three";

const codigo = fs.readFileSync(process.argv[2], "utf8");
const usados = [...new Set([...codigo.matchAll(/THREE\.([A-Za-z]\w+)/g)].map((achado) => achado[1]))];
const sumidos = usados.filter((nome) => !(nome in THREE));

const antigos = {
  outputEncoding: "outputColorSpace",
  "geometry.vertices": "geometry.attributes.position",
  physicallyCorrectLights: "nada: já é o padrão",
};
console.log("three r" + THREE.REVISION, "|", usados.length, "nomes usados");
for (const nome of sumidos) console.log("  não existe: THREE." + nome);
for (const [velho, novo] of Object.entries(antigos)) {
  if (codigo.includes(velho)) console.log(`  antigo: ${velho} -> ${novo}`);
}
```

E este é um rascunho típico, com cara de certo:

```js rascunho.js
const geometria = new THREE.BoxBufferGeometry(1, 1, 1);
const material = new THREE.MeshStandardMaterial({ color: 0xff6347 });
const cubo = new THREE.Mesh(geometria, material);
renderer.outputEncoding = THREE.sRGBEncoding;
const relogio = new THREE.Clock();
```

O resultado:

```bash
node conferir.mjs rascunho.js
```

```text saída
three r188 | 5 nomes usados
  não existe: THREE.BoxBufferGeometry
  não existe: THREE.sRGBEncoding
  antigo: outputEncoding -> outputColorSpace
```

Dois nomes não existem mais, e uma propriedade foi trocada. A propriedade é o caso pior: o JavaScript aceita criar `outputEncoding` em qualquer objeto, e **nada reclama**. A cor só sai errada.

O `Clock` passou no teste porque ainda existe. Está obsoleta, e o próprio Three.js avisa no console quando ela é criada. Um nome que existe ainda pode ser o nome errado.

## O modelo gerado

Serviços como Meshy, Tripo e outros, e modelos abertos como o TRELLIS e o Hunyuan3D, devolvem um `.glb` a partir de uma frase ou de uma imagem. A qualidade muda a cada mês. Os defeitos se repetem:

| Defeito | Como ver | O que fazer |
| --- | --- | --- |
| Triângulos demais | `gltf-transform inspect` | [Simplificar malhas](/conceitos/simplificar-malhas) |
| Textura enorme | O mesmo comando | Reduzir e converter para WebP ou KTX2 |
| Luz pintada na cor | Sombra que não muda ao girar | Refazer, ou aceitar em cena sem luz |
| Tudo em uma malha só | Lista de peças com um item | Separar no Blender |
| Costas mal resolvidas | Girar o objeto | Esconder, ou pedir com mais fotos |
| Sem tamanho real | `Box3` | Aplicar escala |

Para objeto de **fundo**, serve bem. Para o produto que está à venda, um modelo gerado costuma inventar detalhe: um botão a mais, uma costura no lugar errado. Isso é propaganda errada, e não só um defeito visual.

## De quem é?

Antes de publicar, responda três perguntas. O serviço deixa usar **comercialmente** no plano que você tem? A imagem de entrada era **sua**? O resultado lembra um personagem ou uma marca conhecidos? As regras mudam de serviço para serviço e de país para país. Leia os termos, e guarde a data.

Também não cole em um serviço externo código ou modelo que o seu contrato manda guardar.

```ramos
Vale pedir à IA?
Um exemplo para entender uma ideia -> sim
Um shader com ruído, para partir dele -> sim, e olhe quadro a quadro
Consertar um erro com a mensagem em mãos -> sim
Regra de preço ou de segurança -> rascunho, com revisão e teste
O modelo do produto que está à venda -> não; modele ou escaneie
```

## Conferir uma cena

1. Rodou sem **nenhum** aviso no console?
2. Os nomes existem na sua versão?
3. Ao fechar a tela, a memória volta? O rascunho quase nunca chama `dispose`.
4. No celular, e com a janela mudando de tamanho, continua certo?
5. Você consegue **explicar** cada linha? Se não, ainda não é sua.

> [!nao] A cada conserto, aparece outro defeito
>
> O pedido virou uma pilha de remendos. Volte ao último ponto que funcionava, descreva só aquela parte em poucas frases, e siga em passos pequenos, guardando cada um no Git.

> [!atencao] Aprenda com o rascunho
>
> Peça a cena, e depois peça que explique o trecho que você não entendeu. Confira a explicação na documentação. Quem faz isso aprende rápido. Quem só cola fica preso no primeiro erro.
