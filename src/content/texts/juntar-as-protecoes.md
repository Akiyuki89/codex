> [!definicao]
>
> As proteções funcionam como **caixas uma dentro da outra**. A chamada fica no meio; cada camada decide algo antes de deixar passar e algo depois que a resposta volta.

> [!analogia] Vestir-se para a neve
>
> Camiseta, blusa, casaco, capa. As mesmas quatro peças na ordem errada, com a capa por baixo e a camiseta por cima, e você congela **vestido**. Cada peça tem uma função, e a ordem faz parte dela.

```animacao
roupa-de-neve-arq
```

## A ordem

**De fora para dentro**

```fluxo
Plano B: se nada deu certo, o que mostro?
Repetição: vale tentar outra vez?
Disjuntor: adianta chamar agora?
Vagas: ainda cabe mais um?
Prazo: quanto espero por esta tentativa?
A chamada
```

## Tudo junto

```js protege.mjs
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const erro = (m, x = {}) => Object.assign(new Error(m), x);

export const prazo = (ms) => (f) => () => { let t; return Promise.race([f(), new Promise((_, n) => { t = setTimeout(() => n(erro("prazo")), ms); })]).finally(() => clearTimeout(t)); };
export const vagas = (n, uso = { v: 0 }) => (f) => async () => { if (uso.v >= n) throw erro("sem vaga", { parar: true }); uso.v++; try { return await f(); } finally { uso.v--; } };
export const disjuntor = (limite, pausa, e = { falhas: 0, ate: 0 }) => (f) => async () => {
  if (e.falhas >= limite && Date.now() < e.ate) throw erro("disjuntor aberto", { parar: true });
  try { const r = await f(); e.falhas = 0; return r; }
  catch (x) { if (!x.parar && ++e.falhas >= limite) e.ate = Date.now() + pausa; throw x; }
};
export const repete = (vezes, espera) => (f) => async () => { for (let n = 1; ; n++) { try { return await f(); } catch (x) { if (x.parar || n >= vezes) throw x; await dorme(espera * n); } } };
export const planoB = (g) => (f) => async () => { try { return await f(); } catch (x) { return g(x); } };

// a primeira da lista fica por fora
export const embrulha = (acao, ...camadas) => camadas.reduceRight((f, camada) => camada(f), acao);
```

O serviço de frete travou. Cinco pessoas chegam, uma depois da outra:

```js usa.mjs
import { embrulha, planoB, repete, disjuntor, vagas, prazo } from "./protege.mjs";
let chamadas = 0;
const travado = () => { chamadas++; return new Promise(() => {}); }; // nunca responde

const frete = embrulha(travado,
  planoB((e) => `R$ 15 fixo (${e.message})`),
  repete(2, 20),
  disjuntor(4, 5000),
  vagas(10),
  prazo(100),
);
for (let i = 1; i <= 5; i++) {
  const t = performance.now(), antes = chamadas, r = await frete();
  const ms = performance.now() - t;
  console.log(`pessoa ${i}: ${r.padEnd(30)} ${ms < 50 ? "na hora" : "~" + Math.round(ms / 50) * 50 + " ms"}, ${chamadas - antes} chamada(s)`);
}
```

O resultado:

```text saída
pessoa 1: R$ 15 fixo (prazo)             ~200 ms, 2 chamada(s)
pessoa 2: R$ 15 fixo (prazo)             ~200 ms, 2 chamada(s)
pessoa 3: R$ 15 fixo (disjuntor aberto)  na hora, 0 chamada(s)
pessoa 4: R$ 15 fixo (disjuntor aberto)  na hora, 0 chamada(s)
pessoa 5: R$ 15 fixo (disjuntor aberto)  na hora, 0 chamada(s)
```

As duas primeiras esperaram duas tentativas cada. Foram quatro falhas, o disjuntor abriu, e da terceira em diante ninguém mais esperou nem incomodou o frete.

## O que a ordem errada faz

| Troca | O estrago |
| --- | --- |
| Prazo por fora da repetição | O prazo vale para tudo junto, e a segunda tentativa não tem tempo |
| Repetição sem olhar o disjuntor | Insiste contra uma porta fechada |
| Plano B por dentro do disjuntor | O disjuntor vê "sucesso" e nunca abre |
| Vagas por fora da repetição | A vaga fica presa durante as pausas |

Às vezes se quer **dois** prazos: um por tentativa, colado na chamada, e um total, por fora de tudo.

## A conta do pior caso

```js pior.mjs
const tentativas = 3, prazo = 800, pausas = [100, 200];
const pior = tentativas * prazo + pausas.reduce((a, b) => a + b);
console.log(`pior caso: ${pior} ms. A pessoa espera no máximo 2000 ms: ${pior <= 2000 ? "cabe" : "não cabe"}`);
```

O resultado:

```text saída
pior caso: 2700 ms. A pessoa espera no máximo 2000 ms: não cabe
```

Três escolhas razoáveis, e a soma não coube. Corte uma tentativa ou encurte o prazo.

## Quanto usar?

```ramos
Quem é a peça chamada?
Enfeite na tela -> Prazo e plano B bastam
Serviço interno importante -> Prazo, uma repetição, disjuntor e plano B
Pagamento -> Tudo, com chave de idempotência
Trabalho em fila, sem ninguém esperando -> Prazo longo, repetição e fila de cartas mortas
```

> [!sim] Use uma biblioteca madura
>
> O código daqui serve para entender. Em produção, há Resilience4j (Java), Polly (.NET), Cockatiel (Node) e outras, com as bordas já polidas. Um service mesh também faz boa parte.

> [!nao] Tudo em todo lugar
>
> Cinco camadas em cada chamada escondem o erro e tornam qualquer defeito difícil de achar. Comece com prazo e plano B, e some o resto quando a medida pedir.

> [!atencao] Cada camada conta a sua história
>
> Meça prazos estourados, repetições, disjuntores abertos e planos B usados. Os quatro números juntos dizem quem está doente antes de alguém ligar reclamando.
