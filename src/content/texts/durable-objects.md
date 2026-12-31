> [!definicao]
>
> Um **Durable Object** é um pedacinho de programa com **nome**, **memória** e **disco**. Para cada nome existe **um só no mundo inteiro**. Se mil pessoas falam com "sala-42", todas falam com o mesmo objeto, e ele atende uma coisa de cada vez. É assim que se evita a confusão de dois ao mesmo tempo.

> [!analogia] A dona do caderninho
>
> Na escola, a lista do passeio fica com a dona Rita. Só ela escreve. Duas mães ligam juntas pela última vaga, e a dona Rita atende **uma, depois a outra**. Se cada professora tivesse uma cópia da lista, a vaga sairia duas vezes. E cada passeio tem a sua responsável: a dona Rita não cuida de todos.

```animacao
dona-do-caderninho-cloudflare
```

## O problema que ele resolve

Um [Worker](/conceitos/o-que-e-um-worker) roda em muitos lugares ao mesmo tempo, e uma cópia não sabe da outra. O [KV](/conceitos/workers-kv) leva até um minuto para espalhar uma mudança. Para contar, reservar e coordenar, falta alguém que seja **o único**.

| | Worker | Durable Object |
| --- | --- | --- |
| Quantos existem | Quantos forem precisos | Um por nome |
| Onde | Perto de cada visita | Num lugar só |
| Lembra do pedido anterior | Não | Sim |
| Disco próprio | Não | Sim, até 10 GB |

## O primeiro

```js index.js
import { DurableObject } from "cloudflare:workers";

export class Passeio extends DurableObject {
  async reservar(aluno) {
    const lista = (await this.ctx.storage.get("lista")) ?? [];
    if (lista.length >= 2) return { ok: false, motivo: "lotado" };
    lista.push(aluno);
    await this.ctx.storage.put("lista", lista);
    return { ok: true, lugar: lista.length };
  }
}

export default {
  async fetch(request, env) {
    const [, passeio, aluno] = new URL(request.url).pathname.split("/");
    const responsavel = env.PASSEIOS.getByName(passeio);        // sempre a mesma, para este nome
    return Response.json(await responsavel.reservar(aluno));    // chama o método como se estivesse aqui
  },
};
```

```json wrangler.jsonc
{
  "name": "passeios",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "durable_objects": { "bindings": [{ "name": "PASSEIOS", "class_name": "Passeio" }] },
  "exports": { "Passeio": { "type": "durable-object", "storage": "sqlite" } }
}
```

```text quatro mães ligam ao mesmo tempo, para dois passeios
museu/ana: {"ok":false,"motivo":"lotado"}
museu/bia: {"ok":true}
museu/caio: {"ok":true}
praia/duda: {"ok":true}

aprovadas no museu: 2 de 3
```

O museu tem duas vagas, e só duas foram aprovadas. **Quem** fica de fora depende da ordem de chegada. A praia é outro objeto e nem soube do aperto.

## Três partes do nome

| Palavra | O que é |
| --- | --- |
| **Classe** | A receita: `Passeio` |
| **Objeto** | Um passeio de verdade: "museu" |
| **Stub** | O ramal: o que `getByName` devolve para você ligar |

Pegar o ramal não acorda ninguém. O objeto só nasce na **primeira chamada**, num centro de dados perto de quem ligou. Depois disso, não muda de lugar. Em dezembro de 2026, ainda [não há esse serviço na América do Sul](/conceitos/quando-nao-usar-durable-objects): os do Brasil nascem na América do Norte.

## Memória e disco

| | Dura | Use para |
| --- | --- | --- |
| `this.algo` | Enquanto o objeto está acordado | Cópia rápida |
| `this.ctx.storage` | Para sempre | **Tudo o que importa** |

Parado por uns 10 segundos, o objeto pode dormir e **esquecer a memória**. Na próxima chamada, o `constructor` roda de novo.

## Preço

De **dezembro de 2026**. O plano grátis já inclui Durable Objects com SQLite:

| | Grátis por dia | Pago por mês |
| --- | --- | --- |
| Pedidos | 100 mil | 1 milhão, depois US$ 0,15 por milhão |
| Tempo acordado | 13 mil GB-s | 400 mil GB-s, depois US$ 12,50 por milhão |
| Linhas lidas | 5 milhões | 25 bilhões, depois US$ 0,001 por milhão |
| Linhas escritas | 100 mil | 50 milhões, depois US$ 1,00 por milhão |

Cada objeto conta 128 MB de memória. Acordado por uma hora, gasta 450 GB-s.

```ramos
O que merece um objeto?
Procure aquilo que precisa ser decidido por um só
Uma sala de conversa -> um objeto por sala
Um carrinho -> um objeto por carrinho
O site inteiro -> não: vira gargalo
Uma página que só mostra texto -> não precisa
```

> [!nao] O exports é novo
>
> Muitos tutoriais usam `migrations` com `new_sqlite_classes`. Os dois jeitos funcionam, e um Worker usa **um só**. Em dezembro de 2026, a documentação recomenda o `exports`, em que você declara o que existe em vez de escrever cada mudança.

> [!atencao] Não crie um objeto chamado global
>
> É o erro mais comum. Um único objeto atende por volta de mil pedidos por segundo, no melhor caso. Escolha o nome pelo **menor pedaço que precisa concordar**: o passeio, a sala, o pedido.
