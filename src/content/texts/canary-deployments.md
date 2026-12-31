> [!definicao]
>
> Em um ***canary deployment***, a versão nova recebe uma fatia pequena das pessoas. A fatia cresce em degraus (1%, 10%, 50%, 100%) enquanto erros e tempo de resposta continuam iguais aos da velha.

> [!analogia] Provar a sopa
>
> Antes de servir 200 pessoas, a cozinheira prova **uma colher**. Se está salgada, conserta, e só ela fez careta. O nome técnico vem de uma história mais triste: mineiros levavam um **canário** para a mina, porque o passarinho sentia o gás antes deles.

```animacao
colher-de-sopa-arq
```

## Quem vê a nova?

Sortear a cada clique faria a mesma pessoa pular entre duas versões. Use a identidade dela:

```js fatia.mjs
import { createHash } from "node:crypto";
export const fatia = (id) => createHash("sha256").update("frete-novo:" + id).digest().readUInt32BE() % 100; // 0 a 99

const pessoas = Array.from({ length: 10_000 }, (_, i) => `cliente-${i}`);
let antes = new Set();
for (const p of [1, 10, 50, 100]) {
  const agora = new Set(pessoas.filter((x) => fatia(x) < p));
  console.log(`${String(p).padStart(3)}%: ${agora.size} pessoas; quem já via a nova continua vendo? ${[...antes].every((x) => agora.has(x))}`);
  antes = agora;
}
```

O resultado:

```text saída
  1%: 101 pessoas; quem já via a nova continua vendo? true
 10%: 998 pessoas; quem já via a nova continua vendo? true
 50%: 5047 pessoas; quem já via a nova continua vendo? true
100%: 10000 pessoas; quem já via a nova continua vendo? true
```

O texto `frete-novo:` na conta faz com que cada lançamento sorteie gente **diferente**. Sem ele, os mesmos 1% azarados testariam tudo, sempre.

## Crescer ou parar

```js canario.mjs
const degraus = [1, 10, 50, 100];
function lanca(nome, erroNova, erroVelha = 0.004) {
  for (const p of degraus) {
    const pedidos = 1000 * p, errosNova = Math.round(pedidos * erroNova(p));
    const taxa = errosNova / pedidos;
    const ruim = taxa > erroVelha * 2 && errosNova >= 10;       // o dobro da velha, e não por azar de 2 pedidos
    console.log(`${nome} ${String(p).padStart(3)}%: ${(taxa * 100).toFixed(1)}% de erro (velha: ${erroVelha * 100}%) ${ruim ? `-> PAROU, ${errosNova} pessoas viram erro` : "-> segue"}`);
    if (ruim) return;
  }
}
lanca("boa    ", () => 0.004);
lanca("ruim   ", () => 0.05);
lanca("cansada", (p) => (p < 50 ? 0.004 : 0.09));               // só quebra com movimento
```

O resultado:

```text saída
boa       1%: 0.4% de erro (velha: 0.4%) -> segue
boa      10%: 0.4% de erro (velha: 0.4%) -> segue
boa      50%: 0.4% de erro (velha: 0.4%) -> segue
boa     100%: 0.4% de erro (velha: 0.4%) -> segue
ruim      1%: 5.0% de erro (velha: 0.4%) -> PAROU, 50 pessoas viram erro
cansada   1%: 0.4% de erro (velha: 0.4%) -> segue
cansada  10%: 0.4% de erro (velha: 0.4%) -> segue
cansada  50%: 9.0% de erro (velha: 0.4%) -> PAROU, 4500 pessoas viram erro
```

A "ruim" foi pega no primeiro degrau. Lançada para todos de uma vez, teriam sido **cem vezes** mais pessoas. A "cansada" ensina que passar em 1% não garante nada: há defeito que só aparece com carga.

## Os números que param

| Olhe | Pare se |
| --- | --- |
| Erros | Passar do dobro da velha |
| Tempo (p99) | Ficar 20% pior |
| Pedidos fechados | Cair, mesmo sem erro |
| Memória | Subir sem parar |

O terceiro pega o defeito silencioso: o botão de pagar ficou escondido no celular. Nenhum erro, nenhuma venda.

Compare sempre com a **velha agora**, e não com a velha de ontem. Às 12h tudo fica mais lento, nas duas.

## Quanto tempo por degrau?

```ramos
O degrau já me disse algo?
1% deu 12 pedidos -> Ainda não: espere juntar pelo menos algumas centenas
Passou por um pico de movimento -> Bom sinal
O defeito que temo é lento, como memória -> Horas, e não minutos
Todos os números iguais aos da velha -> Suba o degrau
```

> [!sim] Comece pela casa
>
> O primeiro degrau pode ser a própria equipe, depois os clientes que gostam de novidade, e só então o sorteio.

> [!nao] Canário sem ninguém olhando
>
> Subir de 1% a 100% por relógio, sem comparar nada, é um lançamento comum em câmera lenta.

> [!atencao] As duas versões convivem por dias
>
> Todas as regras de [Versões convivendo](/conceitos/versoes-convivendo) valem aqui, e por mais tempo. Para a versão com ferramentas, veja [Canary no Kubernetes](/conceitos/canary-no-kubernetes).
