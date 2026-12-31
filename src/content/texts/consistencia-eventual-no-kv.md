> [!definicao]
>
> **Consistência eventual** quer dizer que todos vão ver o valor novo, **mas não ao mesmo tempo**. No KV, cada centro de dados guarda uma cópia do que leu. Se o valor muda, a cópia continua valendo até vencer. Pela documentação, isso leva **até 60 segundos, ou mais**.

> [!analogia] A notícia no grupo da família
>
> A prima avisa que a festa mudou para domingo. Quem está com o telefone na mão sabe na hora. O tio que só olha à noite ainda diz "sábado" para quem perguntar. Ninguém mentiu. **A notícia ainda não chegou nele.**

```animacao
noticia-da-familia-cloudflare
```

## Uma imitação com duas cidades

No computador, o KV imitado é único, e essa demora não aparece. O programa abaixo é um **modelo** da ideia, com o relógio acelerado:

```js modelo.mjs
let agora = 0;
const central = new Map();
class Cidade {
  constructor(nome) { this.nome = nome; this.copias = new Map(); }
  ler(chave) {
    const c = this.copias.get(chave);
    if (c && agora < c.vence) return `${c.valor ?? "não existe"} (cópia)`;
    const valor = central.get(chave);
    this.copias.set(chave, { valor, vence: agora + 60 });       // guarda até a resposta "não existe"
    return `${valor ?? "não existe"} (central)`;
  }
  gravar(chave, valor) { central.set(chave, valor); this.copias.set(chave, { valor, vence: agora + 60 }); }
}
const recife = new Cidade("Recife"), lisboa = new Cidade("Lisboa");
const mostrar = () => console.log(`${String(agora).padStart(3)}s  Recife: ${recife.ler("festa").padEnd(20)} Lisboa: ${lisboa.ler("festa")}`);

central.set("festa", "sábado");
mostrar();
agora = 10; recife.gravar("festa", "domingo"); console.log(" 10s  Recife grava: domingo");
agora = 11; mostrar();
agora = 40; mostrar();
agora = 61; mostrar();
```

```text a mesma pergunta em duas cidades
  0s  Recife: sábado (central)     Lisboa: sábado (central)
 10s  Recife grava: domingo
 11s  Recife: domingo (cópia)      Lisboa: sábado (cópia)
 40s  Recife: domingo (cópia)      Lisboa: sábado (cópia)
 61s  Recife: domingo (cópia)      Lisboa: domingo (central)
```

Por 50 segundos, as duas cidades deram respostas diferentes. Nenhum erro apareceu.

## A pegadinha do "não existe"

A ausência **também** vira cópia. Um caso real de projeto:

**O cadastro que "falha"**

```fluxo
O site pergunta: o nome "padaria-da-ana" está livre?
O KV responde: não existe. A cidade guarda essa resposta
Você grava "padaria-da-ana"
Outro Worker, em outra cidade que também tinha perguntado, lê
Ele ouve "não existe" por até um minuto
```

Por isso, não teste se a chave existe logo antes de criá-la.

## Quatro jeitos de conviver

| Situação | Solução |
| --- | --- |
| A pessoa salva e recarrega a tela | Mostre o que ela acabou de enviar, sem reler do KV |
| Conteúdo com versão | Grave com **nome novo**, `cardapio:v8`, e nunca mude o antigo |
| Leitura muito repetida, e atraso não incomoda | Aumente o `cacheTtl`, e o KV fica mais rápido |
| Todos precisam ver na hora | Não use KV: [D1](/conceitos/d1-sql-na-borda) ou [Durable Object](/conceitos/durable-objects) |

```js trecho: cópia por 10 minutos em cada lugar
const regras = await env.CONFIG.get("regras", { type: "json", cacheTtl: 600 });
```

Em dezembro de 2026, o padrão é 60 segundos, e o mínimo é **30**. Diminuir não garante ver o valor novo na hora.

## O que nunca pôr aqui

- **Saldo, estoque e vaga.** Alguém decide com base num número velho.
- **Bloqueio de acesso imediato.** A conta demitida continua entrando por um minuto.
- **Contador.** Duas gravações ao mesmo tempo, e só a última fica.

```ramos
O atraso é um problema?
Imagine o pior caso com um minuto de atraso
A pessoa vê o aviso antigo -> KV serve
A pessoa compra o que acabou -> KV não serve
Alguém sem permissão entra -> KV não serve sozinho
```

> [!nao] Funciona no computador e falha no ar
>
> O `wrangler dev` guarda tudo num lugar só, então a leitura vem certa sempre. O teste passa, e o problema aparece com pessoas em cidades diferentes. Procure no código todo lugar que **grava e lê logo em seguida**.

> [!atencao] Existe um KV instantâneo, ainda fechado
>
> A documentação de dezembro de 2026 cita o **KV Instant**, em beta privado, com no máximo 1 MB por namespace. Não conte com ele num projeto de agora: escolha hoje o produto que já faz o que você precisa.
