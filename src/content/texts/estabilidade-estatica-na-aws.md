> [!definicao]
>
> Um sistema tem **estabilidade estática** quando continua funcionando durante uma falha **sem mudar nada**: sem criar máquinas, sem buscar configuração, sem decisão de ninguém. A folga já estava lá. O contrário é o sistema que, na hora da queda, precisa correr.

> [!analogia] O avião de dois motores
>
> O avião voa com **um** motor só. O segundo não é reserva guardada no porão, esperando alguém instalar em pleno voo: ele está ligado, dividindo o peso. Quando um para, o outro já gira. O piloto tem tempo para pensar.

```animacao
aviao-de-dois-motores-aws
```

## Correndo ou pronto

**Uma zona cai, e o sistema precisa reagir**

```fluxo
Duas zonas, metade cada | uma delas some
Sobra metade | ela recebe o dobro, e começa a falhar
Auto Scaling | pede máquinas novas
Todo mundo pede junto | a zona que sobrou pode não ter máquinas para entregar
Dez minutos depois | se tudo der certo, volta ao normal
```

**Uma zona cai, e nada precisa acontecer**

```fluxo
Três zonas, com folga | uma delas some
Balanceador | para de mandar gente para lá
As outras duas | já aguentam tudo
Com calma | alguém investiga
```

O primeiro depende do plano de controle, do balanceador e da sorte. O segundo, só do balanceador.

## Quanto custa a folga

O pico pede 12 cópias. Para aguentar perder uma zona:

```py folga.py
from math import ceil
PICO, VCPU, GB = 12, 0.0557, 0.00612                       # Fargate ARM em São Paulo; 1 vCPU e 2 GB
mes = lambda copias: copias * 730 * (VCPU + 2 * GB)
print("zonas  por zona  total  folga   dólares por mês")
print(f"{'sem folga':>9}{'':>6}{PICO:>7}{0:>6}%{mes(PICO):>12.0f}")
for z in (2, 3, 4):
    por_zona = ceil(PICO / (z - 1))
    print(f"{z:>5}{por_zona:>10}{por_zona * z:>7}{100 * (por_zona * z - PICO) // PICO:>6}%{mes(por_zona * z):>12.0f}")
```

```text conta
zonas  por zona  total  folga   dólares por mês
sem folga           12     0%         595
    2        12     24   100%        1190
    3         6     18    50%         893
    4         4     16    33%         794
```

Com duas zonas, paga-se o dobro. Com três, metade a mais. É a razão prática para usar **três** zonas mesmo em sistemas pequenos. São Paulo tem três.

## Vale para configuração também

Estabilidade estática não trata só de máquinas. Um programa que busca a configuração em outro serviço precisa decidir o que faz se ele sumir:

```js config.mjs
let boa = { limite: 100 };                       // valor de fábrica, para o primeiro minuto

export async function atualizar(buscar) {
  try {
    const nova = await buscar();
    if (!(nova.limite > 0)) throw new Error("configuração inválida");
    boa = nova;
    return "atualizada";
  } catch (e) {
    return `mantive a anterior (${e.message})`;  // e um alarme conta há quanto tempo está velha
  }
}
export const atual = () => boa;
```

```js prova.mjs
import { atualizar, atual } from "./config.mjs";
const passos = {
  "chega uma boa": async () => ({ limite: 250 }),
  "serviço fora do ar": async () => { throw new Error("sem resposta"); },
  "chega uma vazia": async () => ({}),
};
for (const [nome, f] of Object.entries(passos))
  console.log(nome.padEnd(20), (await atualizar(f)).padEnd(52), "limite =", atual().limite);
```

O resultado:

```text saída
chega uma boa        atualizada                                           limite = 250
serviço fora do ar   mantive a anterior (sem resposta)                    limite = 250
chega uma vazia      mantive a anterior (configuração inválida)           limite = 250
```

O terceiro caso é o mais perigoso. Uma configuração **vazia** aceita sem conferir já derrubou sistemas enormes.

## Onde a folga se esconde

| Peça | Pronta quer dizer |
|---|---|
| Aplicação | cópias sobrando nas outras zonas |
| Banco | réplica ligada em outra zona, e do **mesmo tamanho** |
| NAT | um por zona, e não um só para todas |
| Credencial | renovada bem antes de vencer |
| DNS | endereço guardado por mais tempo se a consulta falhar |

## Nem tudo merece

```ramos
Vale pagar a folga?
Caixa, pedido, login -> sim
Relatório interno -> não; ele pode esperar uma hora
Fila de trabalho -> em geral não: ela guarda, e o atraso é aceito
Ambiente de testes -> não
```

> [!atencao] A folga que some
>
> Em seis meses, o uso cresce 30%, e a folga vira capacidade normal. Ninguém nota, porque tudo funciona, até a zona cair. Ponha um alarme: "se uma zona sumir agora, o que sobra passa de 80%?". É uma conta que dá para fazer com as métricas que você já tem.
