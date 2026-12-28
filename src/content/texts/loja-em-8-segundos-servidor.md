> [!definicao]
>
> O tempo do servidor se divide em **trabalhar** e **esperar**. Um índice reduz o trabalho. Para a espera, há três saídas: esperar várias coisas ao mesmo tempo, **desistir** depois de um prazo e não perguntar de novo o que acabou de ser respondido.

> [!analogia] Dois filhos, duas compras
>
> A mãe precisa de pão e de um remédio. O pai vai à padaria, volta, e só então vai à farmácia. A vizinha manda **um filho a cada lugar**, no mesmo minuto, e avisa: “se a farmácia estiver com fila, volte sem”. E guarda pão no congelador, para a manhã em que a padaria não abrir.

```animacao
dois-filhos-duas-compras-loja
```

## Juntos, e com prazo

```ts src/infra/recados.ts
import { type Recado, SEM_RECADO } from "../dominio/vitrine.ts";
import type { Recados } from "../aplicacao/vitrine.ts";

const pedir = async (url: string, prazoMs?: number): Promise<string> =>
  (await fetch(url, prazoMs ? { signal: AbortSignal.timeout(prazoMs) } : {})).text();

export const recadosEmFila = (parceiros: string): Recados => ({
  async buscar(): Promise<Recado> {
    const entrega = await pedir(`${parceiros}/entrega`);
    const promocao = await pedir(`${parceiros}/promocao`);
    return { entrega, promocao };
  },
});

// Juntos, com prazo, e com um plano para quando não vierem: recado não pode derrubar a vitrine.
export const recadosJuntos = (parceiros: string): Recados => ({
  async buscar(): Promise<Recado> {
    const [entrega, promocao] = await Promise.all([
      pedir(`${parceiros}/entrega`, 800).catch(() => SEM_RECADO.entrega),
      pedir(`${parceiros}/promocao`, 800).catch(() => SEM_RECADO.promocao),
    ]);
    return { entrega, promocao };
  },
});
```

A primeira versão espera um parceiro para depois chamar o outro, embora as respostas não dependam uma da outra. `Promise.all` dispara os dois juntos: 300 em vez de 600.

O prazo de 800 milésimos muda algo mais importante do que a velocidade. Na versão antiga, se um parceiro travasse, **a loja travava com ele**. Agora a vitrine sai com “Prazo calculado no carrinho”. O recado é um enfeite, e um enfeite não pode derrubar a venda.

## Guardar o que não muda a cada segundo

A lista dos mais vendidos muda poucas vezes por dia, e era montada do zero em cada visita.

```ts src/infra/guardar.ts
// Guarda a resposta por um tempo. Vencida, ainda serve, enquanto uma única busca traz a próxima.
export function guardar<T>(buscar: (chave: string) => Promise<T>, validadeMs: number, agora = Date.now) {
  const guardados = new Map<string, { valor: T; quando: number }>();
  const aCaminho = new Map<string, Promise<T>>();
  const renovar = (chave: string) => {
    const existente = aCaminho.get(chave);
    if (existente) return existente; // cem pessoas ao mesmo tempo, uma busca
    const nova = buscar(chave)
      .then((valor) => { guardados.set(chave, { valor, quando: agora() }); return valor; })
      .finally(() => aCaminho.delete(chave));
    aCaminho.set(chave, nova);
    return nova;
  };
  return async (chave: string): Promise<T> => {
    const guardado = guardados.get(chave);
    if (!guardado) return renovar(chave);
    if (agora() - guardado.quando > validadeMs) renovar(chave).catch(() => {}); // renova por trás
    return guardado.valor;
  };
}
```

Há três cuidados escondidos em vinte linhas:

| Cuidado | O que evita |
| --- | --- |
| `aCaminho` guarda a busca em andamento | Cem visitantes juntos disparando cem buscas iguais |
| Vencida, a resposta antiga ainda é entregue | Um azarado por meio minuto pagando a espera |
| O erro ao renovar é ignorado | Um banco fora do ar por um instante apagar a vitrine |

O nome técnico do segundo é *stale-while-revalidate*: servir o vencido enquanto se busca o novo.

```ts testes/servidor.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { guardar } from "../src/infra/guardar.ts";
import { recadosJuntos } from "../src/infra/recados.ts";
import { SEM_RECADO } from "../src/dominio/vitrine.ts";

const depois = (ms: number) => new Promise((v) => setTimeout(v, ms));

test("cem pedidos juntos fazem uma busca só", async () => {
  let buscas = 0;
  const ler = guardar(async () => { buscas++; await depois(20); return "vitrine"; }, 1000);
  await Promise.all(Array.from({ length: 100 }, () => ler("botoes")));
  assert.equal(buscas, 1);
});
test("vencida, a resposta antiga sai na hora e a nova vem por trás", async () => {
  let agora = 0, versao = 0;
  const ler = guardar(async () => ++versao, 1000, () => agora);
  assert.equal(await ler("x"), 1);
  agora = 1500;
  assert.equal(await ler("x"), 1);
  await depois(5);
  assert.equal(await ler("x"), 2);
});
test("um erro não fica guardado, e renovar com erro não derruba quem já tinha resposta", async () => {
  let agora = 0, falhar = true;
  const ler = guardar(async () => { if (falhar) throw new Error("banco fora"); return "ok"; }, 1000, () => agora);
  await assert.rejects(ler("x"));
  falhar = false;
  assert.equal(await ler("x"), "ok");
  falhar = true; agora = 5000;
  assert.equal(await ler("x"), "ok");
  await depois(5);
  assert.equal(await ler("x"), "ok");
});
test("parceiro travado não segura a vitrine", async () => {
  const servidor = createServer((p, r) => { if (p.url === "/entrega") r.end("Entrega em 3 dias úteis"); }).listen(28931, "127.0.0.1");
  const inicio = performance.now();
  const recado = await recadosJuntos("http://127.0.0.1:28931").buscar();
  assert.deepEqual(recado, { entrega: "Entrega em 3 dias úteis", promocao: SEM_RECADO.promocao });
  assert.ok(performance.now() - inicio < 1100);
  servidor.close(); servidor.closeAllConnections();
});
```

## O resultado

| | Antes | Depois |
| --- | --- | --- |
| Resposta | 0,61 s | 0,15 s |
| Maior pintura | 7,53 s | 7,06 s |

Este 0,15 segundo é exatamente a demora da rede que simulamos. **Não há mais nada para tirar do servidor**, e a página ainda leva 7 segundos. Quem parasse aqui, com o gráfico do servidor no chão, diria que o trabalho acabou.

O número é o de quem encontra a vitrine guardada. A primeira visita de todas, depois que a loja liga, ainda espera 0,3 segundo pelos parceiros.

> [!nao] Guardar o que é de uma pessoa
>
> A chave aqui é só a categoria, porque a vitrine é igual para todos. Se a página mostrasse “Olá, Rosa” ou um preço especial, guardar com a mesma chave mostraria **os dados de Rosa a outra pessoa**. Guarde o que é comum e busque à parte o que é pessoal.

> [!atencao] Meio minuto de atraso é uma decisão
>
> Se um preço mudar, a vitrine pode mostrar o antigo por até 30 segundos, e um pouco mais se ninguém visitar. Para botões, tudo bem, desde que o carrinho confira o preço de verdade. Para ingressos ou estoque, seria um problema. E cada cópia do servidor guarda a sua: com dez servidores, são dez buscas.
