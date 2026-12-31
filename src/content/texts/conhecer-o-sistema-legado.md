> [!definicao]
>
> **Sistema legado** é o que funciona, dá dinheiro e **dá medo de mexer**. Conhecê-lo é montar um mapa: o que entra, o que sai, quem usa e o que muda.

> [!analogia] A casa velha antes da reforma
>
> O pedreiro experiente não chega com a marreta. Ele bate na parede e **escuta**, abre o registro para ver onde pinga, pergunta à vizinha onde o cano estourou em 98. A planta oficial da casa mostra uma porta onde há dez anos existe um armário.

```animacao
casa-velha-arq
```

## Quatro lugares para olhar

| Onde | O que conta |
| --- | --- |
| O registro de acessos | O que é usado, por quem, e quando |
| O histórico do Git | O que muda sempre e o que ninguém toca |
| O banco | Quem mais lê e escreve nas tabelas |
| Quem atende os clientes | As gambiarras que viraram regra |

## O que é usado de verdade

Três meses de acessos, resumidos:

```js uso.mjs
const acessos = { "/cardapio": 912_400, "/pedido": 88_310, "/frete": 141_020, "/cupom": 9_204, "/relatorio-antigo": 3, "/fidelidade": 0, "/exporta.csv": 92 };
const total = Object.values(acessos).reduce((a, b) => a + b);
for (const [rota, n] of Object.entries(acessos).sort((a, b) => b[1] - a[1])) {
  const aviso = n === 0 ? "ninguém: aposentar?" : n < 100 ? "pouco: quem é?" : "";
  console.log(rota.padEnd(18), String(n).padStart(7), `${(100 * n / total).toFixed(1).padStart(5)}%`, aviso);
}
```

O resultado:

```text saída
/cardapio           912400  79.3% 
/frete              141020  12.3% 
/pedido              88310   7.7% 
/cupom                9204   0.8% 
/exporta.csv            92   0.0% pouco: quem é?
/relatorio-antigo        3   0.0% pouco: quem é?
/fidelidade              0   0.0% ninguém: aposentar?
```

Olhe o `/exporta.csv`: 92 acessos em 92 dias. **Um por dia**. Não é uma pessoa curiosa, é um programa. Alguém, em algum lugar, vai parar no dia em que essa rota sumir.

Por isso, "pouco usado" pede uma pergunta, e nunca um corte direto.

## O que muda junto

O histórico do Git tem um segredo valioso: arquivos que **sempre mudam no mesmo commit** estão amarrados, mesmo que o código não mostre.

```js juntos.mjs
const commits = [ // o que git log --name-only mostraria
  ["frete.js", "pedido.js"], ["frete.js"], ["frete.js", "pedido.js"], ["cardapio.js"],
  ["frete.js", "pedido.js", "email.js"], ["cupom.js", "pedido.js"], ["frete.js"],
];
const vezes = {}, pares = {};
for (const c of commits) {
  for (const f of c) vezes[f] = (vezes[f] ?? 0) + 1;
  for (const a of c) for (const b of c) if (a < b) pares[`${a} + ${b}`] = (pares[`${a} + ${b}`] ?? 0) + 1;
}
const ordena = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
console.log("mais mexidos:", ordena(vezes).slice(0, 3).map(([f, n]) => `${f} ${n}x`).join(", "));
console.log("mudam juntos:", ordena(pares).slice(0, 2).map(([f, n]) => `${f} ${n}x`).join(", "));
```

O resultado:

```text saída
mais mexidos: frete.js 5x, pedido.js 4x, cardapio.js 1x
mudam juntos: frete.js + pedido.js 3x, email.js + frete.js 1x
```

O frete é o mais mexido, então vale a pena tirá-lo. E ele vem **grudado** no pedido, então a primeira tarefa é descolar os dois.

## As surpresas de sempre

```ramos
Já procurou por elas?
Uma planilha que lê direto do banco -> O financeiro fecha o mês com ela
Um robô noturno em outra máquina -> Está no agendador de tarefas de alguém
Um parceiro que chama por endereço fixo -> Ninguém tem mais o contato
Uma regra escrita dentro do banco -> Gatilhos e rotinas guardadas
Uma data especial no código -> "Se for Natal, frete grátis"
```

> [!sim] Faça o mapa em uma folha
>
> Caixas, setas e os nomes das pessoas. Se não cabe em uma folha, está detalhado demais para decidir.

> [!nao] Ler o código inteiro primeiro
>
> São meses, e você esquece o começo antes de chegar ao fim. Siga **um pedido**, do clique ao banco, e anote o que encontrar.

> [!atencao] Desligar para descobrir
>
> Achou algo que "ninguém usa"? Devolva um erro por cinco minutos em horário comercial, com volta pronta. Se alguém depende daquilo, vai aparecer. O [desligamento](/conceitos/desligar-o-sistema-antigo) usa o mesmo truque.
