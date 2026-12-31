> [!definicao]
>
> Escolher a **primeira fatia** é procurar o pedaço com a melhor troca: dói bastante, é pouco amarrado ao resto e, se der errado, o estrago é pequeno.

> [!analogia] O primeiro cômodo
>
> Na reforma, comece pelo **lavabo**. É pequeno, incomoda as visitas e, se a obra atrasar, a casa vive. Você conhece o pedreiro, aprende onde passam os canos e quanto tempo as coisas levam. A cozinha vem depois, com tudo isso já sabido.

```animacao
comecar-pelo-lavabo-arq
```

## Dar nota

Para cada pedaço, três notas de 1 a 5: quanto **dói** hoje, quantas **amarras** ele tem, quanto **estrago** faz se falhar.

```js notas.mjs
const partes = [
  { nome: "frete",     dor: 5, amarras: 2, estrago: 3 },
  { nome: "e-mail",    dor: 2, amarras: 1, estrago: 1 },
  { nome: "pagamento", dor: 4, amarras: 4, estrago: 5 },
  { nome: "cardápio",  dor: 1, amarras: 3, estrago: 4 },
  { nome: "cupons",    dor: 4, amarras: 4, estrago: 2 },
];
const nota = (p) => p.dor / (p.amarras + p.estrago);
for (const p of partes.sort((a, b) => nota(b) - nota(a))) console.log(p.nome.padEnd(10), nota(p).toFixed(2), "█".repeat(Math.round(nota(p) * 20)));
```

O resultado:

```text saída
frete      1.00 ████████████████████
e-mail     1.00 ████████████████████
cupons     0.67 █████████████
pagamento  0.44 █████████
cardápio   0.14 ███
```

O empate é uma boa conversa. O **e-mail** é o mais seguro para aprender; o **frete** é o que o negócio vai comemorar. Muita equipe faz os dois nessa ordem: uma semana no e-mail, para montar o caminho, e então o frete.

A conta serve para puxar a conversa, e não para decidir sozinha. Se a nota diz uma coisa e a equipe sente outra, descubra o motivo.

## Procurar a costura

Uma roupa se desmonta pela **costura**, e não no meio do pano. No código, a costura é o ponto em que já existe uma passagem estreita:

```ramos
Isto é uma boa costura?
Uma função chamada por muitos, com poucos dados entrando -> Ótima
Uma tela ou rota inteira -> Boa
Um recado que já vai para uma fila -> Ótima
Uma tabela que seis partes leem e escrevem -> Péssima: descole antes
```

## Se não há costura, faça uma

```js antes.mjs
// espalhado em seis lugares do sistema, cada um com o seu jeitinho
const pedido = { km: 8, itens: [{ preco: 32 }, { preco: 28 }] };
const total = pedido.itens.reduce((s, i) => s + i.preco, 0) + (5 + pedido.km * 1.5);
console.log("antes: ", total);
```

```js depois.mjs
// uma porta só; os seis lugares passam por ela
export const freteDe = ({ km }) => 5 + km * 1.5;
const pedido = { km: 8, itens: [{ preco: 32 }, { preco: 28 }] };
console.log("depois:", pedido.itens.reduce((s, i) => s + i.preco, 0) + freteDe(pedido));
```

O resultado:

```text saída
antes:  77
depois: 77
```

Mesmo resultado, nenhum sistema novo, e a parte difícil andou: agora há **um** lugar onde trocar.

## A primeira fatia ideal

| Tem | Porque |
| --- | --- |
| Dono que quer | Alguém vai defender o projeto |
| Tamanho de semanas | Mostra resultado antes da dúvida |
| Um número para melhorar | "De três semanas para um dia" |
| Caminho completo | Deploy, medida e volta testados de ponta a ponta |

> [!sim] O caminho vale mais que a peça
>
> Na primeira fatia, metade do tempo vai para publicação, painéis e volta atrás. A segunda fatia já encontra tudo pronto.

> [!nao] Começar pelo login
>
> Todo mundo depende dele, ninguém reclama dele, e um erro tranca a casa inteira. É quase sempre a pior primeira escolha.

> [!atencao] Refaça a lista a cada fatia
>
> Depois do frete, os cupons ficaram menos amarrados. As notas mudam, e a ordem também.
