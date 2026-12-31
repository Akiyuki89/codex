> [!definicao]
>
> ***Fallback*** é a **segunda opção** que o programa usa quando a primeira falha: o último valor conhecido, um valor padrão, ou outro caminho.

> [!analogia] O GPS no túnel
>
> Sem sinal, ele não apaga a tela. Ele **supõe** que você segue na mesma velocidade e continua desenhando o carrinho. Por um túnel, funciona muito bem. Por uma hora, ele mostraria você no meio do mar. Todo plano B tem prazo de validade.

```animacao
gps-no-tunel-arq
```

## Guardar o último bom

```js ultimo-bom.mjs
export function comUltimoBom(busca, { fresco, aceitavel, relogio = Date.now }) {
  const guardado = new Map();
  return async (chave) => {
    const g = guardado.get(chave), idade = g ? relogio() - g.quando : Infinity;
    if (idade < fresco) return { valor: g.valor, de: "guardado, novo" };
    try {
      const valor = await busca(chave);
      guardado.set(chave, { valor, quando: relogio() });
      return { valor, de: "serviço" };
    } catch (erro) {
      if (idade < aceitavel) return { valor: g.valor, de: `guardado, de ${idade / 60000} min atrás` };
      throw erro; // velho demais: melhor não responder
    }
  };
}
```

São **dois** prazos. Até um minuto, o valor é novo e nem precisa perguntar. Até uma hora, ele só serve se o serviço falhar.

```js usa.mjs
import { comUltimoBom } from "./ultimo-bom.mjs";
let agora = 0, noAr = true; const min = 60_000;
const frete = comUltimoBom(async () => { if (!noAr) throw new Error("503"); return "R$ 12"; }, { fresco: 1 * min, aceitavel: 60 * min, relogio: () => agora });

for (const [quando, estado] of [[0, true], [0.5, true], [10, false], [45, false], [90, false]]) {
  agora = quando * min; noAr = estado;
  const r = await frete("centro").catch((e) => ({ valor: "sem resposta", de: e.message }));
  console.log(`${String(quando).padStart(4)} min  serviço ${noAr ? "no ar" : "fora "}  ${r.valor} (${r.de})`);
}
```

O resultado:

```text saída
   0 min  serviço no ar  R$ 12 (serviço)
 0.5 min  serviço no ar  R$ 12 (guardado, novo)
  10 min  serviço fora   R$ 12 (guardado, de 10 min atrás)
  45 min  serviço fora   R$ 12 (guardado, de 45 min atrás)
  90 min  serviço fora   sem resposta (503)
```

## Que tipo de plano B?

| Tipo | Exemplo | Cuidado |
| --- | --- | --- |
| Último valor bom | Preço, cardápio | Prazo de validade |
| Valor padrão | Frete fixo do bairro | Quem paga a diferença? |
| Outro fornecedor | Segundo sistema de pagamento | Testar toda semana |
| Fazer depois | E-mail na fila | Avisar a pessoa |
| Vazio | Sem sugestões | Só para enfeite |

## Na dúvida, abre ou fecha?

Quando a peça que falhou é a que **autoriza**, há uma escolha séria:

```ramos
O verificador caiu. Deixo passar?
Login, permissão, pagamento -> Não: na dúvida, a porta fica fechada
Limite de pedidos por minuto -> Costuma deixar: melhor sem limite que fora do ar
Filtro de comentário -> Guarda para revisar depois
```

Em inglês, *fail closed* e *fail open*. Quem decide é o negócio, e a decisão fica **escrita**, para ninguém escolher às três da manhã.

> [!sim] Marque a resposta
>
> Devolva junto se o valor é de verdade ou do plano B, e conte quantas vezes ele foi usado. Um plano B que virou 40% das respostas é um incidente disfarçado.

> [!nao] Esconder o erro com um zero
>
> "Se falhar, preço = 0" entrega marmita de graça. "Se falhar, saldo = 0" assusta o cliente. Um valor inventado precisa fazer sentido para quem lê.

> [!atencao] Plano B enferruja
>
> O segundo fornecedor que ninguém usa há um ano vai falhar no dia. Mande 1% do movimento por ele, sempre.
