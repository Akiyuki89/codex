> [!definicao]
>
> Uma **fila** guarda trabalho para fazer daqui a pouco. **Fila com limite** é a que tem um tamanho máximo e uma regra para quando enche.

> [!analogia] A senha do cartório
>
> Dão senha até as 15h, para atender todos até as 17h. Se dessem senha a **todo mundo**, às 17h haveria oitenta pessoas com papel na mão e nenhuma esperança. O aviso "senhas esgotadas" parece antipático, mas poupou a tarde delas.

```animacao
senha-do-cartorio-arq
```

## Pico ou enchente?

```js pico.mjs
function dia(chegadas, porMinuto) {
  let fila = 0, maior = 0, vazia = null;
  chegadas.forEach((c, min) => { fila = Math.max(0, fila + c - porMinuto); maior = Math.max(maior, fila); if (fila === 0 && maior && vazia === null) vazia = min + 1; });
  return `maior fila ${maior}, ${fila ? `terminou com ${fila} na fila` : `esvaziou no minuto ${vazia}`}`;
}
const pico = [...Array(5).fill(300), ...Array(55).fill(50)];  // almoço: 5 minutos fortes
const enchente = Array(60).fill(130);                          // um pouco acima, o tempo todo
console.log("pico de almoço:     ", dia(pico, 100));
console.log("sempre um pouco mais:", dia(enchente, 100));
```

O resultado:

```text saída
pico de almoço:      maior fila 1000, esvaziou no minuto 25
sempre um pouco mais: maior fila 1800, terminou com 1800 na fila
```

O pico de três vezes a capacidade foi **digerido** sozinho. Já os 30% a mais, o tempo todo, viraram uma pilha que só cresce. Contra enchente, fila nenhuma resolve: faltam braços.

## Que tamanho?

Comece pela pergunta de quem espera, e faça a conta de trás para a frente:

**Do prazo ao tamanho**

```fluxo
Quanto a pessoa aceita esperar? 30 segundos
Quantos eu atendo por segundo? 10
O fim da fila espera 30 s quando ela tem 300
Então o limite é 300, e o 301º recebe um não na hora
```

## Encheu. E agora?

| Regra | Boa para |
| --- | --- |
| Recusar o novo | Pedidos de gente, que pode voltar depois |
| Frear quem manda | Programas seus dos dois lados |
| Jogar fora o mais velho | Posição no mapa: só a última interessa |
| Guardar em disco | Trabalho que não pode sumir |

Frear quem manda tem nome próprio, **contrapressão**:

```js freio.mjs
class Fila {
  #itens = []; #esperando = [];
  constructor(limite) { this.limite = limite; }
  async poe(x) { while (this.#itens.length >= this.limite) await new Promise((r) => this.#esperando.push(r)); this.#itens.push(x); }
  tira() { const x = this.#itens.shift(); this.#esperando.shift()?.(); return x; }
  get tamanho() { return this.#itens.length; }
}
const fila = new Fila(3); let feitos = 0, maior = 0;
const produz = (async () => { for (let i = 1; i <= 10; i++) { await fila.poe(i); maior = Math.max(maior, fila.tamanho); } })();
while (feitos < 10) { await new Promise((r) => setTimeout(r, 5)); if (fila.tira() !== undefined) feitos++; }
await produz;
console.log(`${feitos} feitos, e a fila nunca passou de ${maior}`);
```

O resultado:

```text saída
10 feitos, e a fila nunca passou de 3
```

Quem produzia era muito mais rápido. Em vez de encher a memória, ele **esperou** um lugar.

## O número para vigiar

Tamanho da fila sozinho diz pouco: mil itens podem ser um segundo ou um dia. Acompanhe a **idade do mais antigo**. "O mais velho está aqui há 4 minutos" qualquer pessoa entende, e serve de alarme.

> [!sim] Uma fila para cada pressa
>
> Senha de recuperação e boletim de promoção na mesma fila fazem a pessoa esperar 40 mil e-mails para entrar na conta.

> [!nao] Fila na memória sem limite
>
> A lista cresce, a memória acaba, o programa morre e leva **todos** os itens junto. O limite evita a morte; o disco evita a perda.

> [!atencao] Fila não apaga erro
>
> Um item que sempre falha volta para a fila e trava os outros. Ele precisa de um lugar próprio: a [Dead Letter Queue](/conceitos/dead-letter-queues).
