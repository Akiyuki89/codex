> [!definicao]
>
> Na sua máquina, funciona. No celular de alguém, a tela ficou preta, e essa pessoa **não vai abrir o console**: ela fecha a página. Cuidar de uma cena em produção é fazer a página perceber que falhou, mostrar outra coisa no lugar, e mandar um **bilhete curto** com o que você precisa para achar a causa.

> [!analogia] A caixa-preta do avião
>
> Ninguém a lê num voo normal. Ela grava o que importa: altura, velocidade, os últimos avisos. Quando algo dá errado, não é preciso imaginar. E ela não grava a vida dos passageiros, só o **voo**.

```animacao
caixa-preta-do-aviao-threejs
```

## A caixa-preta da cena

```js vigia.js
import * as THREE from "three";

export function vigiar(renderer, enviar) {
  const vistos = new Set();
  const gl = renderer.getContext();
  const ficha = gl.getExtension("WEBGL_debug_renderer_info");

  function contar(tipo, detalhe) {
    const texto = String(detalhe).replace(/\s+/g, " ").slice(0, 200);
    if (vistos.has(tipo + texto) || vistos.size >= 10) return; // sem repetir, e no máximo dez
    vistos.add(tipo + texto);
    enviar({
      tipo,
      detalhe: texto,
      three: THREE.REVISION,
      placa: ficha ? gl.getParameter(ficha.UNMASKED_RENDERER_WEBGL) : "não informada",
      tela: `${innerWidth}x${innerHeight} @${devicePixelRatio}`,
      geometrias: renderer.info.memory.geometries,
      texturas: renderer.info.memory.textures,
    });
  }

  addEventListener("error", (evento) => contar("erro", evento.message));
  addEventListener("unhandledrejection", (evento) => contar("promessa", evento.reason?.message ?? evento.reason));
  renderer.domElement.addEventListener("webglcontextlost", () => contar("contexto", "a placa soltou o desenho"));
  renderer.debug.onShaderError = (contexto, programa, vertice, fragmento) => {
    const motivo = contexto.getShaderInfoLog(vertice) || contexto.getShaderInfoLog(fragmento);
    contar("shader", motivo);
  };
}
```

São quatro ouvidos, um para cada jeito de falhar. O de **shader** merece destaque: um shader pode compilar em todas as placas do time e falhar em uma marca que ninguém tem.

Para provar, uma página provoca três defeitos de propósito:

```js cena.js
import * as THREE from "three";
import { vigiar } from "./vigia.js";
import { cena, renderer } from "./palco.js";

vigiar(renderer, ({ tipo, detalhe, three, geometrias }) => {
  console.log(`[${tipo}] ${detalhe} | r${three}, ${geometrias} geometrias`);
});

cena.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial()));

const quebrado = new THREE.ShaderMaterial({ fragmentShader: "void main() { gl_FragColor = vec4(corr, 1.0); }" });
const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.5), quebrado);
esfera.position.x = 1.5;
setTimeout(() => cena.add(esfera), 200);

setTimeout(() => new THREE.ObjectLoader().loadAsync("/nao-existe.json"), 400);
setTimeout(() => renderer.forceContextLoss(), 900);
```

Os bilhetes que sairiam:

```text console
[shader] ERROR: 0:57: 'corr' : undeclared identifier ERROR: 0:57: 'constructor' : not enough data provided for construction | r188, 2 geometrias
[promessa] fetch for "/nao-existe.json" responded with 404: Not Found | r188, 2 geometrias
[contexto] a placa soltou o desenho | r188, 2 geometrias
```

Cada linha diz onde procurar. A palavra `corr`, no primeiro, aponta para o erro de digitação no shader.

## Mandar sem atrapalhar

```js no Vite
vigiar(renderer, (bilhete) => {
  navigator.sendBeacon("/api/erros-3d", JSON.stringify(bilhete));
});
```

O `sendBeacon` manda em segundo plano, mesmo se a pessoa estiver fechando a página. Serviços como o Sentry fazem a parte de juntar, contar e avisar; a eles, passe os mesmos campos extras.

**Não mande** endereço completo da página com dados da pessoa, nome, e-mail, nem o conteúdo da cena que ela montou. O modelo da placa, junto com a tela, já ajuda a reconhecer um aparelho. Guarde por pouco tempo, e diga isso na política de privacidade.

## O que a pessoa vê

```ramos
Falhou. E agora?
Sem WebGL no aparelho -> foto do produto, no lugar da cena
Um modelo não chegou -> uma peça simples, e tentar de novo
Contexto perdido -> avisar e remontar; se repetir, a foto
Shader quebrado -> material comum no lugar
```

Os detalhes estão em [Plano B sem 3D](/conceitos/plano-b-sem-3d) e [Contexto perdido](/conceitos/contexto-perdido).

## Os suspeitos de sempre

| Sintoma | Causa mais comum |
| --- | --- |
| Funciona no computador, preto no celular | Textura maior do que a placa aceita, ou memória esgotada |
| Modelo não aparece só no site publicado | Caminho sem a pasta base, ou maiúscula trocada no nome |
| Funciona em casa, falha na empresa | Bloqueio de rede ou de WebGL; [CSP e CORS](/conceitos/cors-e-csp-no-3d) |
| Trava depois de alguns minutos | Vazamento: objetos criados e nunca liberados |
| Fecha a aba no iPhone | Memória; reduza as texturas |
| Lento só em alguns notebooks | Está usando a placa mais fraca das duas |
| Quebrou para todos hoje, sem publicação | Um arquivo de fora mudou ou saiu do ar |

O segundo caso pega todo mundo uma vez. O Windows e o Mac aceitam `Cadeira.GLB` no lugar de `cadeira.glb`. O servidor, em geral Linux, **não aceita**.

## Medir a saúde

Erro não é tudo. Mande também, uma vez por visita, três números: em quanto tempo a cena apareceu, a média de quadros nos primeiros dez segundos, e se a pessoa **mexeu** nela. Se de cada cem visitas duas ficam sem 3D, tudo bem, há o plano B. Se noventa nunca tocam na cena, o problema não é técnico.

> [!nao] "Script error." e mais nada
>
> O erro veio de um arquivo de outro domínio, e o navegador esconde o motivo. Ponha `crossorigin="anonymous"` na tag do script, e o cabeçalho CORS no servidor dele.

> [!atencao] Publique o mapa, mas em casa
>
> Sem os **source maps**, o erro aponta para a coluna 48.213 de um arquivo de uma linha. Gere os mapas, envie só ao serviço que recebe os erros, e não os deixe abertos no site.
