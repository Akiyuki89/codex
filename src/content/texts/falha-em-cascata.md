> [!definicao]
>
> **Falha em cascata** é quando o problema de uma peça derruba as que dependem dela, uma depois da outra. O gatilho costuma ser pequeno; o estrago, enorme.

> [!analogia] O caixa que travou
>
> No mercado, o leitor de **um** caixa pifa. A fila dele cresce, atravessa o corredor e fecha a passagem dos outros caixas. Ninguém chega ao pão. O mercado inteiro parou, e só um leitor estava quebrado.

```animacao
caixa-que-travou-arq
```

## Vendo o dominó cair

O site tem **10 vagas** para atender. Chegam 100 pedidos por segundo. Só um em cada cinco precisa do serviço de avaliações. O que acontece se as avaliações passarem de 20 ms para 5 segundos?

```js cascata.mjs
function simula(avaliacoesMs) {
  const livreEm = Array(10).fill(0); // quando cada vaga desocupa
  let ok = 0, recusados = 0;
  for (let n = 0; n < 1000; n++) {
    const agora = n * 10; // 100 pedidos por segundo
    const vaga = livreEm.findIndex((t) => t <= agora);
    if (vaga < 0) { recusados++; continue; }
    livreEm[vaga] = agora + 20 + (n % 5 === 0 ? avaliacoesMs : 0);
    ok++;
  }
  return `${ok} atendidos, ${recusados} recusados`;
}
console.log("avaliações em 20 ms: ", simula(20));
console.log("avaliações em 5 s:   ", simula(5000));
```

O resultado:

```text saída
avaliações em 20 ms:  1000 atendidos, 0 recusados
avaliações em 5 s:    94 atendidos, 906 recusados
```

Quatro em cada cinco pedidos **nem usam** avaliações, e foram recusados assim mesmo. As vagas estavam todas ocupadas por gente esperando a peça lenta.

A conta por trás é a [lei de Little](/conceitos/filas-e-lei-de-little): vagas ocupadas = pedidos por segundo × tempo de cada um. Vinte por segundo vezes 5 segundos pedem **100 vagas**. Havia dez.

## Os empurrões que aceleram

**Como um tropeço vira queda geral**

```fluxo
Um banco fica lento por causa de uma consulta ruim
As conexões de quem o chama ficam presas
Os clientes, sem resposta, apertam "tentar de novo"
A carga dobra bem na hora em que há menos força
Uma cópia cai, e a parte dela vai para as que sobraram
```

Repare no quarto passo: a **ajuda** virou empurrão. O artigo [Orçamento de retentativas](/conceitos/orcamento-de-retentativas) trata disso.

## Onde cortar

| Corte | O que faz | Artigo |
| --- | --- | --- |
| Prazo curto | Devolve a vaga logo | [Prazo](/conceitos/timeout-na-arquitetura) |
| Vagas separadas | Só um canto lota | [Bulkhead](/conceitos/bulkhead-isolation) |
| Disjuntor | Nem ocupa a vaga | [Circuit breaker](/conceitos/circuit-breaker) |
| Recusar cedo | Protege quem já entrou | [Load shedding](/conceitos/load-shedding) |

> [!sim] Desenhe quem chama quem
>
> Uma folha com setas já mostra o perigo: a peça com mais setas **chegando** é a que mais derruba.

> [!nao] Aumentar as vagas e pronto
>
> Com 100 vagas em vez de 10, a queda demora mais e empurra dez vezes mais gente para cima da peça doente.

> [!atencao] Voltar também é difícil
>
> Com o sistema de pé de novo, chega de uma vez todo mundo que esperava. Volte aos poucos, abrindo a porta por partes.
