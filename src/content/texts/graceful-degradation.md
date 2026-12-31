> [!definicao]
>
> ***Graceful degradation*** (degradação elegante) é **piorar aos poucos e de propósito**. O sistema perde uma função e continua com as outras, em vez de cair inteiro.

> [!analogia] A escada rolante quebrada
>
> Quando ela para, vira **uma escada**. Você sobe a pé, reclama um pouco e chega. Já o elevador, quando para, vira uma caixa fechada com gente dentro. Construa escadas rolantes.

```animacao
escada-rolante-arq
```

## Uma página, cinco blocos

A página do prato junta cinco serviços. Dois estão fora do ar:

```js pagina.mjs
const ok = (v) => async () => v, cai = (m) => async () => { throw new Error(m); };
const servicos = { prato: ok("Feijoada, R$ 32"), estoque: ok("tem"), frete: cai("503"), avaliacoes: cai("prazo"), sugestoes: ok("Farofa") };

// jeito 1: todos ou nada
const tudo = await Promise.all(Object.values(servicos).map((f) => f())).catch((e) => `ERRO na página inteira: ${e.message}`);
console.log(tudo, "\n");

// jeito 2: cada bloco sabe o que fazer sem o serviço dele
const semEle = {
  frete: () => "R$ 15 (valor fixo do bairro)",
  avaliacoes: () => null,                       // some da tela
  sugestoes: () => null,
};
for (const [nome, busca] of Object.entries(servicos)) {
  const valor = await busca().catch((e) => { if (!semEle[nome]) throw e; return semEle[nome](); });
  console.log(nome.padEnd(11), valor ?? "(bloco escondido)");
}
```

O resultado:

```text saída
ERRO na página inteira: 503 

prato       Feijoada, R$ 32
estoque     tem
frete       R$ 15 (valor fixo do bairro)
avaliacoes  (bloco escondido)
sugestoes   Farofa
```

O mesmo desastre, duas histórias. Na primeira, ninguém compra. Na segunda, quem entrou nem percebe que falta algo.

Repare que `prato` e `estoque` **não têm** plano B. Se um deles cair, a página cai mesmo, porque vender sem saber o preço é pior.

## Os degraus

Escreva a escada da sua casa antes do dia ruim:

| Degrau | O que a pessoa vê | O que foi desligado |
| --- | --- | --- |
| Normal | Tudo | Nada |
| 1 | Sem sugestões e avaliações | Enfeites |
| 2 | Frete fixo, busca só por nome | Cálculos caros |
| 3 | Vê o cardápio e pede; confirmação chega depois | Resposta na hora |
| 4 | Só o cardápio | Pedidos novos |
| Parado | Página de aviso, com telefone | Tudo |

Cada degrau protege o de cima. Ao descer um, a carga diminui, e às vezes isso basta para subir de volta.

## O que dizer na tela

```ramos
A pessoa precisa saber?
Sumiu um enfeite -> Não: esconda, sem aviso
O valor pode estar velho -> Sim: "preço de 10 minutos atrás"
A função não está disponível -> Sim: "o cupom volta em breve; dá para pedir sem ele"
O pedido foi aceito e falta confirmar -> Sim, com clareza: "recebemos, avisamos por e-mail"
```

Nunca finja. Dizer "pedido confirmado" quando ele só entrou na fila é uma mentira que volta como reclamação.

> [!sim] Faça o passeio do desligado
>
> Em ambiente de teste, desligue um serviço por vez e abra as páginas. É barato, e na primeira volta sempre aparece uma página inteira que caiu por causa de um enfeite.

> [!nao] Caminho B mais pesado que o A
>
> "Se o cache cair, busco tudo no banco" parece esperto, até o banco receber vinte vezes mais consultas. O plano B precisa ser **mais leve**.

> [!atencao] Alguém tem que voltar a escada
>
> Um modo reduzido esquecido vira o normal. Meça quanto tempo cada degrau ficou ligado e avise quando passar do combinado.
