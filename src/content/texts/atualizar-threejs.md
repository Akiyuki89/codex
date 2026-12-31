> [!definicao]
>
> O Three.js sai quase todo mês, e **não promete** que o código antigo continue valendo. Em troca, ele avisa: uma função que vai sair primeiro fica **obsoleta**, com uma mensagem no console, e some algumas versões depois. Atualizar bem é ler esses avisos enquanto ainda são avisos.

> [!analogia] Um pneu por vez
>
> Ninguém ergue o carro inteiro e tira as quatro rodas. Afrouxa, troca uma, aperta, abaixa, confere, e só então vai para a próxima. Se algo ficar torto, sabe-se **qual** foi. Subir trinta versões de uma vez é trocar as quatro, no escuro, e sair para a estrada.

```animacao
um-pneu-por-vez-threejs
```

## Travar a versão

O `npm install three` escreve `^0.188.0`. No Three.js, o número que muda todo mês é o do meio, e o `^` já não deixa passar dele quando a versão começa com zero. Mesmo assim, escreva sem o sinal, para todo mundo do time ter o mesmo:

```json package.json
{
  "dependencies": { "three": "0.188.0" },
  "devDependencies": { "@types/three": "0.188.0" }
}
```

Para saber o que está rodando de verdade, imprima `THREE.REVISION`.

## Recolher os avisos

O Three.js deixa você receber as mensagens dele. Com isso, uma página percorre as cenas e monta uma **lista do que está velho**:

```js cena.js
import * as THREE from "three";
import { cena, renderer, sol } from "./palco.js";

const avisos = new Map();
THREE.setConsoleFunction((tipo, mensagem) => {
  if (tipo === "log") return;
  avisos.set(mensagem, (avisos.get(mensagem) ?? 0) + 1); // junta os repetidos
});

// um pouco do que aparece em projetos com alguns meses
const relogio = new THREE.Clock();
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
sol.castShadow = true;
const sonda = new THREE.LightProbe();
cena.add(sonda, new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ color: "tomato" })));
new THREE.MeshBasicMaterial({ corr: "red" }); // nome errado

setTimeout(() => {
  THREE.setConsoleFunction(null);
  console.log(`r${THREE.REVISION}: ${avisos.size} avisos diferentes`);
  for (const [mensagem, vezes] of avisos) console.log(`${vezes}x ${mensagem}`);
}, 600);
```

A lista desta página:

```text console
r188: 4 avisos diferentes
1x THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.
1x THREE.LightProbe: "LightProbe" has been removed. Use "LightProbeGrid" or "Scene.environment" instead.
1x THREE.Material: 'corr' is not a property of THREE.MeshBasicMaterial.
1x THREE.WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.
```

O tipo de sombra já saiu, e foi trocado por outro sem perguntar. A `Clock` e a `LightProbe` pedem substituto. E um dos quatro nem é da atualização: é um erro de digitação que estava ali há meses. Uma lista assim diz quanto trabalho há **antes** de subir.

## O roteiro

**Subir uma versão**

```fluxo
Zere os avisos na versão em que você está
Leia o guia de migração da próxima
Crie um ramo no Git e troque o número
Rode os testes e compare as imagens
Olhe as cenas principais no celular
Junte, e só então vá para a seguinte
```

O **guia de migração** é uma página do repositório oficial, com o que mudou em cada versão. Leia da sua até a de destino, na ordem. São poucas linhas por versão, e a maioria não toca no seu projeto.

Está muito para trás? Suba em degraus, de umas cinco versões, parando em cada um até o console calar.

## Mudanças que mais pegam

| Versão | O que mudou | O que fazer |
| --- | --- | --- |
| r152 | Cores em sRGB por padrão; `outputEncoding` virou `outputColorSpace` | Marcar o `colorSpace` das texturas de cor |
| r155 | Unidades físicas de luz por padrão | Rever a força de cada luz |
| r163 | Sai o WebGL 1 | Nada, em quase todo caso |
| r183 | `Clock` obsoleta | Usar a `Timer` |
| r183 | `PostProcessing` virou `RenderPipeline` | Trocar o nome |
| r186 | Sombra `PCFSoftShadowMap` sai do WebGPU | Usar `PCFShadowMap` |
| r188 | `LightProbe` obsoleta; vários passes antigos saíram dos addons | Mapa de ambiente; `RenderPipeline` |
| r188 | Luz ambiente passou a dar brilho | Conferir metais, que ficaram mais claros |

As duas primeiras explicam quase todo "atualizei e a cena ficou lavada, ou escura demais". Nenhuma das duas dá erro: a cena abre, e está **diferente**. Só a comparação de imagens pega.

## Os que andam juntos

O Three.js raramente vem sozinho. Confira cada um **antes** de subir:

```bash no terminal
npm outdated
npm explain three
```

O segundo comando mostra quem depende do `three`, e que faixa aceita. React Three Fiber, física, efeitos: basta um não aceitar para você esperar. Em dezembro de 2026, por exemplo, o pacote `postprocessing` ainda declarava aceitar só abaixo do r188.

Se o `npm explain` mostrar **duas** cópias do `three`, resolva primeiro isso. Dá defeito estranho: objetos que existem e não são reconhecidos.

```ramos
Devo atualizar agora?
Projeto no ar, estável, sem falta de nada -> a cada seis meses
Precisa de um recurso novo -> sim, em um ramo separado
Entrega na sexta -> não
Mais de vinte versões atrás -> sim, em degraus, com tempo reservado
```

> [!nao] Atualizei, e sumiram arquivos de addons
>
> Os addons moram no mesmo pacote e saem sem a mesma cerimônia. Procure o nome no guia. Se não houver substituto, copie o arquivo da versão antiga para o seu projeto, com a licença, e cuide dele você.

> [!atencao] Uma vez por mês, dez minutos
>
> Leia a página de novidades da versão nova, mesmo sem atualizar. Você chega ao dia da troca sabendo o que esperar, e descobre recursos que resolvem algo que estava fazendo à mão.
