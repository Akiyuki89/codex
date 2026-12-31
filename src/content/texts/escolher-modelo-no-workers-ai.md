> [!definicao]
>
> Escolher um modelo é equilibrar **acerto, tempo e preço**. O caminho seguro é o mesmo para todos: separar exemplos reais com a resposta certa, medir o menor modelo e **só trocar por um maior quando ele errar demais**.

> [!analogia] A van ou o carro
>
> Para levar três pessoas ao aeroporto, a van de vinte lugares também chega. Gasta mais, é ruim de estacionar e **não chega antes**. Quem só olha "qual é o maior" aluga a van todo dia. Quem conta os passageiros antes aluga o certo.

```animacao
van-ou-carro-cloudflare
```

## Uma amostra de preços

Do catálogo de **dezembro de 2026**, em dólares por milhão de tokens:

| Modelo | Entrada | Saída |
| --- | --- | --- |
| `@cf/ibm-granite/granite-4.0-h-micro` | 0,017 | 0,112 |
| `@cf/zai-org/glm-4.7-flash` | 0,06 | 0,40 |
| `@cf/google/gemma-4-26b-a4b-it` | 0,10 | 0,30 |
| `@cf/openai/gpt-oss-120b` | 0,35 | 0,75 |
| `@cf/zai-org/glm-5.3` | 1,40 | 4,40 |

Do primeiro ao último, a entrada custa **82 vezes** mais. Alguns dos maiores só funcionam no plano pago, com limite de 20 pedidos por minuto.

## Quanto vai custar o meu caso

Conte os tokens de entrada, os de saída e quantas vezes por mês. Quatro letras por token é um chute razoável:

```js conta.mjs
const precos = {
  "granite-4.0-h-micro": [0.017, 0.112], "gemma-4-26b": [0.10, 0.30], "gpt-oss-120b": [0.35, 0.75], "glm-5.3": [1.40, 4.40],
};
const casos = {
  "classificar 100 mil e-mails": { entrada: 400, saida: 5, vezes: 100_000 },
  "conversar 100 mil vezes": { entrada: 1500, saida: 300, vezes: 100_000 },
};
for (const [caso, { entrada, saida, vezes }] of Object.entries(casos)) {
  console.log(caso);
  for (const [m, [e, s]] of Object.entries(precos))
    console.log("  ", m.padEnd(21), "US$", ((entrada * e + saida * s) * vezes / 1e6).toFixed(2).padStart(7));
}
```

```text custo por mês, sem descontar a cota
classificar 100 mil e-mails
   granite-4.0-h-micro   US$    0.74
   gemma-4-26b           US$    4.15
   gpt-oss-120b          US$   14.38
   glm-5.3               US$   58.20
conversar 100 mil vezes
   granite-4.0-h-micro   US$    5.91
   gemma-4-26b           US$   24.00
   gpt-oss-120b          US$   75.00
   glm-5.3               US$  342.00
```

## Medir com os seus exemplos

Uma tabela de fama não conhece os seus clientes. Junte vinte ou trinta casos **de verdade**, com a resposta que você daria. O programa abaixo compara dois "modelos", que aqui são funções de mentira:

```js avaliar.mjs
const casos = [
  ["meu boleto não chegou", "financeiro"], ["o site não abre", "tecnico"], ["quero falar de preço para 200 peças", "vendas"],
  ["cobraram duas vezes", "financeiro"], ["dá erro 500 ao pagar", "tecnico"], ["não consigo pagar, o boleto dá erro", "financeiro"],
];
const pequeno = (t) => (/boleto|cobr/.test(t) ? "financeiro" : /erro|abre/.test(t) ? "tecnico" : "vendas");
const menor = (t) => (/erro/.test(t) ? "tecnico" : /boleto/.test(t) ? "financeiro" : "vendas");

for (const [nome, modelo] of [["modelo A", menor], ["modelo B", pequeno]]) {
  const erros = casos.filter(([t, certo]) => modelo(t) !== certo);
  console.log(`${nome}: acertou ${casos.length - erros.length} de ${casos.length}`);
  for (const [t, certo] of erros) console.log(`   errou "${t}": disse ${modelo(t)}, era ${certo}`);
}
```

```text a lista de erros vale mais do que a nota
modelo A: acertou 3 de 6
   errou "o site não abre": disse vendas, era tecnico
   errou "cobraram duas vezes": disse vendas, era financeiro
   errou "não consigo pagar, o boleto dá erro": disse tecnico, era financeiro
modelo B: acertou 6 de 6
```

Guarde esse arquivo no projeto. Quando trocar de modelo ou mexer na instrução, rode de novo.

## Escolher entre opções: modelos de decisão

Para "qual equipe atende?", "é urgente?", um modelo que escreve é mais do que você precisa. A família **Clef**, da própria Cloudflare, recebe perguntas com respostas fechadas:

```js trecho
const r = await env.AI.run("@cf/cloudflare/clef-flash", {
  model: "clef-flash",
  state: "O pagamento falha para todos os clientes há uma hora.",
  questions: {
    equipe: { type: "choice", instructions: "Quem deve atender?",
      criteria: { financeiro: "Cobrança e reembolso", tecnico: "Erros e queda", vendas: "Preço e planos" } },
  },
});
// r.answers.equipe traz a escolha e a probabilidade de cada opção
```

Ele nunca inventa uma quarta equipe, e a **probabilidade** permite mandar os casos duvidosos para uma pessoa. O preço é só pela entrada: US$ 0,038 por milhão no `clef-flash`.

```ramos
Que tipo de modelo?
Olhe para a resposta que você quer
Uma opção de uma lista -> decisão, da família Clef
Texto livre -> um que escreve, começando pelo menor
Procurar textos parecidos -> embeddings
Uma regra exata, como "maior que 100" -> código, sem modelo
```

> [!nao] Pense também na espera
>
> Um modelo maior demora mais para responder. Para uma sugestão enquanto a pessoa digita, meio segundo é o teto. Para um relatório da madrugada, dez segundos não importam. Meça os dois tempos: até a primeira palavra e até a última.

> [!atencao] A resposta curta é a economia mais rápida
>
> Na tabela acima, a saída custa de duas a sete vezes mais que a entrada. Pedir "responda só com o nome da equipe" e pôr `max_tokens: 10` economiza mais do que trocar de modelo.
