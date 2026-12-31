> [!definicao]
>
> **Migrar** é levar um sistema de um lugar para outro: outro código, outro banco, outra casa. **Modernizar** é migrar para um lugar onde é mais barato mudar. Os dois acontecem com gente usando.

> [!analogia] A reforma com a família dentro
>
> Ninguém derruba a casa inteira se há crianças dormindo nela. Reforma-se **um cômodo por vez**. Por uns dias, a geladeira fica na sala, e o banho é no banheiro de cima. É incômodo, demora mais, e ninguém dormiu na rua.

```animacao
reforma-com-gente-arq
```

## Por que não parar tudo e trocar?

Uma migração em 20 etapas, cada uma com 95% de chance de dar certo:

```js etapas.mjs
const p = 0.95, etapas = 20;
console.log(`tudo em um dia só: ${(p ** etapas * 100).toFixed(0)}% de chance de nada dar errado`);
console.log(`uma por semana, com volta: em média ${(etapas / p - etapas).toFixed(0)} etapa refeita, e as outras ficam prontas`);
```

O resultado:

```text saída
tudo em um dia só: 36% de chance de nada dar errado
uma por semana, com volta: em média 1 etapa refeita, e as outras ficam prontas
```

O risco de cada etapa é o **mesmo** nos dois casos. A diferença está no que se perde quando uma falha: a noite inteira ou uma etapa.

## O que faz um passo ser bom

| Pergunta | Passo bom | Passo ruim |
| --- | --- | --- |
| Tem volta? | Em minutos | "Depois do sábado, não" |
| Serve sozinho? | O frete já ficou melhor | Só vale quando tudo acabar |
| Dá para medir? | Erros e tempo, lado a lado | "Parece que foi" |
| Cabe em quanto? | Dias | Meses |

## O mapa deste módulo

**Do primeiro dia ao último**

```fluxo
Entender o que existe e decidir se vale a pena
Trocar o código por partes, com os dois convivendo
Mover os dados sem perder nenhum
Lançar para pouca gente, e depois para todos
Desligar o antigo e contar o que melhorou
```

## Os três motivos que valem

```ramos
Por que migrar?
Mudar qualquer coisa leva semanas e quebra outras -> Bom motivo
A base não recebe mais correção de segurança -> Bom motivo, e urgente
Custa caro demais, com a conta na mão -> Bom motivo
A tecnologia nova é mais bonita -> Não é motivo: volte quando houver um dos três
```

> [!sim] Escreva a frase da chegada
>
> "A migração acaba quando **o frete antigo estiver desligado** e o preço mudar em um dia, em vez de três semanas". Sem ela, a obra não tem fim.

> [!nao] Migrar e melhorar tudo junto
>
> Mudar de casa e de comportamento ao mesmo tempo deixa todos sem saber de onde veio o defeito. Leve igual; melhore depois.

> [!atencao] A história que vamos seguir
>
> Um site de marmitas com dez anos, um programa só, um banco só. O cálculo do frete é a parte que mais muda e mais quebra. Ele será o primeiro a sair.
