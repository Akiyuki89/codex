> [!definicao]
>
> ***Circuit breaker*** é um **disjuntor** para chamadas. Ele conta as falhas de um serviço. Passou do limite, ele "desarma": as próximas chamadas falham na hora, **sem** incomodar o serviço. Depois de um tempo, ele deixa passar uma, como teste.

> [!analogia] O disjuntor da casa
>
> Chuveiro, ferro e forno ligados juntos. Em vez de a fiação pegar fogo, o disjuntor **cai**. A casa fica sem luz naquele circuito, mas continua de pé. Você desliga o ferro, sobe a chavinha e testa. Se cair de novo, ainda não era hora.

```animacao
disjuntor-de-casa-arq
```

## Os três estados

**A vida de um disjuntor**

```fluxo
Fechado: tudo passa, e as falhas são contadas
Muitas falhas seguidas: abre
Aberto: recusa na hora, sem chamar o serviço
Passou a pausa: meio aberto, deixa ir um teste
Teste bom: fecha. Teste ruim: abre de novo
```

Os nomes confundem no começo. Pense em eletricidade: circuito **fechado** é quando a luz acende; **aberto**, quando o fio está cortado.

## O código

```js disjuntor.mjs
export class Disjuntor {
  #falhas = 0; #abertoAte = 0; #testando = false;
  constructor({ limite = 3, pausaMs = 5000, relogio = Date.now } = {}) { Object.assign(this, { limite, pausaMs, relogio }); }

  get estado() {
    if (this.#falhas < this.limite) return "fechado";
    return this.relogio() < this.#abertoAte ? "aberto" : "meio aberto";
  }
  async chama(acao) {
    const estado = this.estado;
    if (estado === "aberto" || (estado === "meio aberto" && this.#testando)) throw new Error("disjuntor aberto");
    this.#testando = estado === "meio aberto"; // só um teste por vez
    try { const r = await acao(); this.#falhas = 0; return r; }
    catch (erro) {
      if (erro.culpaDeQuemPediu) throw erro; // um 400 não diz nada sobre a saúde do serviço
      this.#falhas++;
      if (this.#falhas >= this.limite) this.#abertoAte = this.relogio() + this.pausaMs;
      throw erro;
    } finally { this.#testando = false; }
  }
}
```

O relógio entra de fora para dar para testar sem esperar de verdade. O frete fica fora do ar do segundo 2 ao segundo 9:

```js dia.mjs
import { Disjuntor } from "./disjuntor.mjs";
let agora = 0, visitas = 0;
const d = new Disjuntor({ limite: 3, pausaMs: 4000, relogio: () => agora });
const frete = async () => { visitas++; if (agora >= 2000 && agora < 9000) throw new Error("503"); return "R$ 12"; };

for (agora = 0; agora <= 14000; agora += 1000) {
  const antes = d.estado, v = visitas;
  const r = await d.chama(frete).catch((e) => e.message);
  console.log(`${String(agora / 1000).padStart(2)} s  ${antes.padEnd(12)} ${r.padEnd(17)} ${visitas > v ? "chamou o frete" : "-"}`);
}
console.log(`15 pedidos, ${visitas} visitas ao frete`);
```

O resultado:

```text saída
 0 s  fechado      R$ 12             chamou o frete
 1 s  fechado      R$ 12             chamou o frete
 2 s  fechado      503               chamou o frete
 3 s  fechado      503               chamou o frete
 4 s  fechado      503               chamou o frete
 5 s  aberto       disjuntor aberto  -
 6 s  aberto       disjuntor aberto  -
 7 s  aberto       disjuntor aberto  -
 8 s  meio aberto  503               chamou o frete
 9 s  aberto       disjuntor aberto  -
10 s  aberto       disjuntor aberto  -
11 s  aberto       disjuntor aberto  -
12 s  meio aberto  R$ 12             chamou o frete
13 s  fechado      R$ 12             chamou o frete
14 s  fechado      R$ 12             chamou o frete
15 pedidos, 9 visitas ao frete
```

Siga as linhas: três falhas, abriu. Aos 8 segundos, um teste, que falhou, e abriu de novo. Aos 12, outro teste, que passou, e a vida voltou.

Repare no custo: o frete voltou aos 9 segundos, e o site só descobriu aos 12. A **pausa** é esse meio-termo entre dar sossego e voltar logo.

## Escolher os números

| Ajuste | Baixo demais | Alto demais |
| --- | --- | --- |
| Falhas até abrir | Abre por um soluço | Demora a proteger |
| Pausa | Martela o doente | Fica fechado à toa |

Em serviços movimentados, prefira **porcentagem**: "metade das últimas 100 chamadas falhou". Três falhas seguidas em um milhão de chamadas não querem dizer nada.

## O que responder com ele aberto

```ramos
Aberto. E a pessoa na tela?
Existe um valor recente guardado -> Mostre, com a hora dele
Dá para fazer mais tarde -> Aceite e ponha na fila
É enfeite -> Esconda o quadro
É o pagamento -> Diga a verdade e ofereça outra forma
```

> [!sim] Um disjuntor por destino
>
> Um para o frete, outro para o pagamento. Um só para tudo desliga a loja inteira quando o mapa cai.

> [!nao] Disjuntor sem prazo
>
> Se a chamada nunca termina, ela nunca **falha**, e a conta fica em zero. O [prazo](/conceitos/timeout-na-arquitetura) vem primeiro.

> [!atencao] Cada cópia tem o seu
>
> Com dez cópias do site, são dez disjuntores que não conversam. O serviço doente ainda recebe dez testes por pausa. Quase sempre está ótimo.
