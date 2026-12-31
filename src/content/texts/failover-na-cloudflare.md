> [!definicao]
>
> **Failover** é a **troca automática** para um servidor reserva quando o principal falha. Na Cloudflare, você põe os pools **em ordem**: enquanto o primeiro está saudável, ele recebe tudo. Quando é condenado, o segundo assume.

> [!analogia] O goleiro reserva
>
> O reserva fica no banco, **aquecido** e com o mesmo uniforme. Se o titular se machuca, a troca leva um minuto e o jogo segue. Um reserva que nunca treinou, ou que está em casa, não salva ninguém.

```animacao
goleiro-reserva-cloudflare
```

## Os dois desenhos

| | Um trabalha, um espera | Os dois trabalham |
| --- | --- | --- |
| Nome | Ativo e reserva | Ativo e ativo |
| Política | **Off - Failover** | **Random** ou outra |
| Vantagem | Dados mais fáceis de manter | Você sabe que os dois funcionam |
| Risco | O reserva pode estar quebrado sem ninguém saber | Os dois precisam gravar dados sem conflito |

## A troca, passo a passo

Dois servidores locais e um balanceador de brinquedo, com monitor a cada 100 milésimos e duas falhas para condenar:

```js servidores.mjs
import http from "node:http";
http.createServer((q, r) => (q.url === "/cair" ? process.exit() : r.end("principal"))).listen(5002, "127.0.0.1");
```

```js reserva.mjs
import http from "node:http";
http.createServer((q, r) => r.end("reserva")).listen(5003, "127.0.0.1");
```

```js balanceador.mjs
const pools = [
  { nome: "principal", url: "http://127.0.0.1:5002/", falhas: 0 },
  { nome: "reserva", url: "http://127.0.0.1:5003/", falhas: 0 },
];
const saudavel = (p) => p.falhas < 2;
setInterval(async () => {
  for (const p of pools) p.falhas = await fetch(p.url).then(() => 0, () => p.falhas + 1);
}, 100).unref();

async function visita() {
  const alvo = pools.find(saudavel) ?? pools.at(-1);
  return fetch(alvo.url).then((r) => r.text(), () => `ERRO (ainda mandava para ${alvo.nome})`);
}
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

console.log("tudo bem:         ", await visita());
await fetch("http://127.0.0.1:5002/cair").catch(() => {});
console.log("logo após cair:   ", await visita());
await espera(500);
console.log("meio segundo após:", await visita());
```

O resultado:

```text saída
tudo bem:          principal
logo após cair:    ERRO (ainda mandava para principal)
meio segundo após: reserva
```

A linha do meio é o **buraco**: entre a queda e a condenação, alguns pedidos falham. Quanto menor o intervalo do monitor, menor o buraco.

## Fechando o buraco

O recurso **zero-downtime failover** tenta o mesmo pedido em outro servidor **uma vez**, na hora, sem esperar o monitor. Pela documentação de dezembro de 2026, ele age com os erros **521, 522, 523, 525 e 526**, e quando há outro servidor saudável no mesmo pool. A opção **Failover across pools** estende isso para os outros pools.

**Uma visita durante a queda**

```fluxo
O pedido chega à borda
O servidor escolhido recusa a conexão
A borda tenta outro, uma vez
O visitante recebe a página, um pouco mais devagar
O monitor condena o servidor caído nos segundos seguintes
```

## A volta

Quando o principal responde bem de novo, o tráfego **volta sozinho**. É o *failback*. Às vezes isso não é bom: se o principal voltou com dados velhos, você quer conferir antes. Nesse caso, desligue o pool à mão até ter certeza.

E se **todos** estiverem doentes? Vale o **fallback pool**, por padrão o último da lista. Ele recebe o tráfego mesmo condenado, porque tentar é melhor que nada. Uma boa ideia é pôr ali uma página estática de aviso.

## O que o failover não copia

| Coisa | Quem cuida |
| --- | --- |
| Código | A sua entrega precisa publicar nos dois |
| Banco de dados | Réplica, com o atraso que ela tiver |
| Arquivos enviados | Um armazenamento comum, como o [R2](/conceitos/r2-da-cloudflare) |
| Senhas e configurações | Os dois precisam das mesmas |

> [!nao] Geografia muda a regra
>
> Se você usa a política **Geo**, a troca acontece só **dentro da mesma região** configurada. Para a Europa cobrir a América, ponha o pool europeu também na lista da América.

> [!atencao] Reserva que nunca jogou
>
> Marque um dia por trimestre e derrube o principal **de propósito**, num horário calmo e com a equipe avisada. É nesse treino que se descobre a senha errada do reserva, e não às três da manhã.
