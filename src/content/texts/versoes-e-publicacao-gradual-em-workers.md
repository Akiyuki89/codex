> [!definicao]
>
> Cada envio do seu Worker vira uma **versão**, uma foto do código com a configuração. A **publicação** diz quem recebe qual versão. Na publicação gradual, 10% dos pedidos vão para a nova e 90% ficam na antiga, enquanto você observa.

> [!analogia] O pé na piscina
>
> Ninguém sensato pula na piscina sem saber a temperatura. Primeiro, **o pé**. Está boa? Até o joelho. Gelada? Tira o pé, e o resto do corpo nem percebeu. Os 10% são o pé.

```animacao
pe-na-piscina-cloudflare
```

## Os comandos

`wrangler deploy` faz tudo de uma vez: cria a versão e manda 100% para ela. Para separar, segundo a documentação:

```bash
npx wrangler versions upload --tag v42 --message "frete novo"
npx wrangler versions list
npx wrangler versions deploy ID_ANTIGA@90 ID_NOVA@10
```

O `upload` **não muda nada** para os clientes. Já dá para abrir a versão por um endereço próprio. O `deploy` divide o tráfego. Se tudo vai bem, repita com 50 e depois 100.

## Quem cai em qual

De fábrica, **cada pedido** é sorteado. Uma pessoa que abre a página e recarrega pode ver a versão nova, depois a antiga. Veja num **modelo** da divisão, com 10% para a nova:

```js divisao.mjs
import { createHash } from "node:crypto";

const parte = 10; // por cento na versão nova
let semente = 7;
const sorteio = () => (semente = (semente * 48271) % 2147483647) % 100;
const pelaChave = (chave) => createHash("sha256").update(chave).digest().readUInt32BE() % 100;

const escolhe = (n) => (n < parte ? "nova" : "antiga");
const pessoas = Array.from({ length: 1000 }, (_, i) => `cliente-${i}`);

for (const [nome, numero] of [["sorteio por pedido", sorteio], ["com chave por pessoa", pelaChave]]) {
  let naNova = 0, misturadas = 0;
  for (const p of pessoas) {
    const viu = Array.from({ length: 8 }, () => escolhe(numero(p)));
    naNova += viu.filter((v) => v === "nova").length;
    if (new Set(viu).size > 1) misturadas++;
  }
  console.log(`${nome.padEnd(21)} ${((naNova / 8000) * 100).toFixed(1)}% na nova, ${misturadas} pessoas viram as duas`);
}
```

```text modelo com mil pessoas e oito pedidos cada
sorteio por pedido    10.0% na nova, 560 pessoas viram as duas
com chave por pessoa  9.6% na nova, 0 pessoas viram as duas
```

A parte é parecida nos dois. A diferença está em **quem mistura**. Mais da metade das pessoas veria a tela mudar de um clique para o outro.

## Prender cada pessoa numa versão

Isso se chama **afinidade**. O pedido leva o cabeçalho `Cloudflare-Workers-Version-Key` com algo que identifica a pessoa, como o código da sessão. A mesma chave cai sempre na mesma versão, enquanto a divisão não mudar. Uma [regra que muda cabeçalhos](/conceitos/mudar-cabecalhos-na-cloudflare) pode preenchê-lo a partir de um cookie.

Ao subir de 10% para 50%, algumas pessoas passam para a nova. É o esperado.

## Testar antes de todo mundo

Ponha a versão nova com **0%** e peça por ela pelo nome:

```bash
curl https://loja.exemplo.com.br/ \
  -H 'Cloudflare-Workers-Version-Overrides: loja="ID_DA_VERSAO_NOVA"'
```

Ninguém mais a recebe. Só funciona se a versão estiver na publicação atual, mesmo com zero.

## Saber quem respondeu

O próprio Worker pode dizer a versão. Isso ajuda a ler os logs:

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "version_metadata": { "binding": "VERSAO" }
}
```

```js index.js
export default {
  fetch(pedido, env) {
    return new Response("ok", {
      headers: { "x-versao": env.VERSAO.id ? "presente" : "ausente" },
    });
  },
};
```

```text simulação local: o binding de versão existe
x-versao: presente
```

Na vida real, grave `env.VERSAO.id` no log de cada erro. Aí a pergunta "os erros vêm da nova?" vira um filtro.

## Quando aumentar

**Uma subida sem susto**

```fluxo
10% por meia hora
Compare a taxa de erro das duas versões
50% por mais meia hora
100%, e olho nos avisos
Piorou em qualquer passo? Volte para a antiga
```

Compare **taxas**, e não totais: com 10% do tráfego, a versão nova sempre terá menos erros em número.

> [!nao] Só o código tem versão
>
> KV, D1, R2 e Durable Objects são **os mesmos** para as duas versões. Se a nova grava num formato que a antiga não lê, os 90% quebram por causa dos 10%. As duas precisam conviver com os mesmos dados.

A Cloudflare guarda as 100 versões mais recentes, e as mais velhas que isso por 30 dias.

> [!atencao] Primeiro o pé
>
> Envie sem publicar, abra para poucos, prenda cada pessoa numa versão e compare. Depressa, só se for para voltar.
