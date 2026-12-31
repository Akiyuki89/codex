> [!definicao]
>
> A **virada** (*cutover*) é o momento em que o sistema novo vira o dono. Se os passos anteriores foram bem feitos, sobra pouco: parar de escrever no antigo, deixar o novo alcançar, conferir e trocar a chave.

> [!analogia] O casamento
>
> A festa dura cinco horas, e o roteiro tem **meses**. Quem busca a noiva, quem está com as alianças, o que fazer se chover. Houve ensaio na quinta. No dia, ninguém inventa nada: cada um olha a própria linha. O improviso fica para a dança.

```animacao
roteiro-do-casamento-arq
```

## O roteiro como código

Escrever em uma lista que o programa lê tem uma vantagem: ele calcula o horário e confere se cabe na janela.

```js roteiro.mjs
const passos = [
  { faz: "avisar no canal e no site",          min: 5,  dono: "Bia",  confere: "aviso visível" },
  { faz: "antigo só aceita leitura",           min: 2,  dono: "Caio", confere: "pedido de teste é recusado com aviso" },
  { faz: "esperar o novo alcançar",            min: 5,  dono: "Caio", confere: "atraso = 0" },
  { faz: "conferir contagem, somas e pesos",   min: 12, dono: "Ana",  confere: "0 diferenças" },
  { faz: "novo vira o dono; antigo acompanha", min: 3,  dono: "Caio", confere: "cópia no sentido contrário" },
  { faz: "pedido real de ponta a ponta",       min: 8,  dono: "Bia",  confere: "chegou à cozinha" },
];
const janela = 60, volta = 10, inicio = 10 * 60;             // 10h, e a volta leva 10 min
const hora = (m) => `${Math.floor(m / 60)}h${String(Math.round(m) % 60).padStart(2, "0")}`;
let t = inicio;
for (const p of passos) { console.log(`${hora(t)}  ${p.faz.padEnd(36)} ${p.dono.padEnd(5)} ${p.confere}`); t += p.min; }
console.log(`fim previsto ${hora(t)}; sobra ${janela - (t - inicio)} min na janela`);
console.log(`hora limite para desistir: ${hora(inicio + janela - volta)}`);
```

O resultado:

```text saída
10h00  avisar no canal e no site            Bia   aviso visível
10h05  antigo só aceita leitura             Caio  pedido de teste é recusado com aviso
10h07  esperar o novo alcançar              Caio  atraso = 0
10h12  conferir contagem, somas e pesos     Ana   0 diferenças
10h24  novo vira o dono; antigo acompanha   Caio  cópia no sentido contrário
10h27  pedido real de ponta a ponta         Bia   chegou à cozinha
fim previsto 10h35; sobra 25 min na janela
hora limite para desistir: 10h50
```

A última linha é a mais importante da folha. A **hora limite** já conta o tempo que a volta leva.

## Dá para não parar?

A parte em que ninguém grava dura uns vinte minutos. Dá para esconder, conforme o caso:

```ramos
O que fazer com quem quer pedir nessa hora?
A loja fecha de madrugada -> Faça às 4h, com gente descansada
Dá para aceitar e processar depois -> Ponha os pedidos em uma fila e solte no fim
Ninguém percebe uma leitura -> Só leitura: o cardápio abre, o botão espera
Não pode parar nem um minuto -> Vire por fatias de clientes, em vários dias
```

O último galho é o mais tranquilo de todos: em vez de um dia da virada, há **dez viradas pequenas**, e a terceira já é rotina.

## O ensaio

**Três ensaios antes do dia**

```fluxo
Primeiro: só a técnica, com uma cópia dos dados. Tudo dá errado, ótimo
Segundo: com o roteiro na mão e o relógio
Terceiro: igual ao dia, com as mesmas pessoas, incluindo a volta
Se o terceiro teve surpresa, faça o quarto
```

## Quem está na sala

| Papel | Faz | Não faz |
| --- | --- | --- |
| Quem conduz | Lê o roteiro em voz alta e marca a hora | Digitar comandos |
| Quem executa | Só o passo que foi lido | Pular adiante |
| Quem confere | Olha os números | Aceitar "deve estar certo" |
| Quem avisa | Fala com clientes e chefia | Interromper quem executa |

> [!sim] Congele o resto
>
> Nada mais é publicado naquele dia. Se algo estranho aparecer, você sabe de onde veio.

> [!nao] Sexta à noite
>
> Todos cansados, fornecedores fechados, e o defeito aparece no sábado de maior movimento. Terça ou quarta de manhã.

> [!atencao] Acabou às 10h35. E depois?
>
> Alguém fica olhando até o dia seguinte, e a equipe se reúne em uma semana para contar o que surpreendeu. O antigo **continua ligado**.
