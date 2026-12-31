> [!definicao]
>
> No ***shadow traffic***, o **tráfego sombra**, cada pedido real vai para o antigo, que responde, e uma **cópia** vai para o novo. A resposta do novo é comparada e descartada. Ninguém vê.

> [!analogia] O estagiário ao lado do caixa
>
> Ele faz a **mesma conta** em um papel, para cada cliente. Quem vale é o caixa. No fim do dia, comparam. Depois de uma semana sem diferença, ele assume o balcão, e ninguém pagou errado enquanto ele aprendia.

```animacao
estagiario-no-caixa-arq
```

## Comparando em silêncio

```js sombra.mjs
const antigo = async ({ km, valor }) => valor > 200 && km < 10 ? 0 : Math.floor((5 + km * 1.5) * 100) / 100;
const novo = async ({ km, valor }) => {
  if (km > 40) throw new Error("fora da área");
  return valor >= 200 && km < 10 ? 0 : Math.round((5 + km * 1.5) * 100) / 100;
};

const anotado = { iguais: 0, diferentes: [], erros: [] };
async function compara(pedido, certo) {
  try {
    const r = await novo(pedido);
    if (r === certo) anotado.iguais++; else anotado.diferentes.push({ ...pedido, antigo: certo, novo: r });
  } catch (e) { anotado.erros.push({ ...pedido, erro: e.message }); }
}
async function atende(pedido) {
  const resposta = await antigo(pedido);
  setImmediate(() => compara(pedido, resposta));   // depois de responder: a pessoa não espera
  return resposta;
}

for (const p of [{ km: 3, valor: 50 }, { km: 8, valor: 200 }, { km: 8, valor: 260 }, { km: 2.337, valor: 30 }, { km: 45, valor: 90 }]) await atende(p);
await new Promise((r) => setTimeout(r, 20));
console.log("iguais:", anotado.iguais);
console.log("diferentes:", anotado.diferentes);
console.log("erros no novo:", anotado.erros);
```

O resultado:

```text saída
iguais: 2
diferentes: [
  { km: 8, valor: 200, antigo: 17, novo: 0 },
  { km: 2.337, valor: 30, antigo: 8.5, novo: 8.51 }
]
erros no novo: [ { km: 45, valor: 90, erro: 'fora da área' } ]
```

Três achados que nenhum teste escrito à mão tinha imaginado, e **nenhuma** pessoa foi afetada. Repare no `45 km`: o novo recusa, e há cliente morando lá.

## O perigo: efeitos

A sombra só é inofensiva se não **fizer** nada no mundo:

```ramos
O que o novo faz com o pedido?
Só calcula ou consulta -> Pode espelhar à vontade
Grava no próprio banco dele -> Pode, e apague antes de valer
Cobra, envia e-mail, imprime -> Troque por um dublê, que só anota
Chama outro serviço que faz isso -> Procure com cuidado: é aqui que escapa
```

O último galho já mandou muito e-mail repetido por aí. Rode a sombra em um ambiente que **não tem a senha** do serviço de e-mail, e não só com um `if`.

## O que olhar

| Medida | Pergunta |
| --- | --- |
| Diferenças por mil | Está caindo a cada conserto? |
| Tempo do novo | Aguenta o movimento real? |
| Erros do novo | De que tipo? |
| Tempo do antigo | A sombra está atrapalhando? |

A última linha é obrigatória. Se o novo ficar lento, o antigo não pode sentir: prazo curto, vagas separadas e descarte quando lotar.

## Nem toda diferença é erro

O antigo tem defeitos. Quando os dois discordam, às vezes o **novo** está certo. Para cada tipo, decida: copiar o defeito ou aceitar a diferença. Anote as aceitas em uma lista, e o comparador passa a ignorá-las.

**A vida de uma sombra**

```fluxo
Espelhe 1% e veja se o antigo não sentiu
Suba para 100%
Classifique as diferenças, das mais comuns para as raras
Conserte ou aceite cada tipo
Uma semana inteira sem novidade: siga para o canário
```

> [!sim] Espere passar o ciclo inteiro
>
> Fim de semana, fim do mês, feriado. O defeito do dia 31 só aparece no dia 31.

> [!nao] Guardar os pedidos todos
>
> As diferenças têm endereço e telefone de gente real. Guarde só o necessário, sem dados pessoais, e apague em poucos dias.

> [!atencao] Sombra não mostra tudo
>
> Ela não revela se as pessoas **gostam** do novo, nem o que acontece quando ele grava de verdade. Para isso, vem o [canário](/conceitos/canary-deployments).
