> [!definicao]
>
> Um banco D1 mora **num lugar só**. Quem está longe espera a viagem. As **réplicas de leitura** são cópias dele em outras regiões, só para ler. A gravação continua indo ao banco **principal**, que depois avisa as cópias. Para usá-las, o código abre uma **sessão**.

> [!analogia] A apostila nas filiais do cursinho
>
> A matriz corrige a apostila, e cada filial tem uma cópia para consulta. A correção leva um tempo para chegar. Um aluno que **viu a correção 14** na matriz diz isso na filial. A atendente olha: "a nossa ainda está na 12, espere chegar". Ele nunca recebe uma versão anterior à que já viu.

```animacao
apostila-nas-filiais-cloudflare
```

## O problema que o marcador resolve

Sem cuidado, a pessoa grava e em seguida lê de uma cópia atrasada. O comentário que ela acabou de escrever **sumiu**. O modelo abaixo é uma imitação das regras da documentação:

```js modelo.mjs
const principal = { versao: 0, comentarios: [] };
const replica = { versao: 0, comentarios: [] };
const copiar = () => { replica.versao = principal.versao; replica.comentarios = [...principal.comentarios]; };

function gravar(texto) { principal.comentarios.push(texto); principal.versao++; return principal.versao; }
function ler(marcador = 0) {
  if (replica.versao >= marcador) return `réplica (versão ${replica.versao}): ${replica.comentarios.length} comentário(s)`;
  copiar();                                  // a réplica espera até alcançar o marcador
  return `réplica esperou e chegou à versão ${replica.versao}: ${replica.comentarios.length} comentário(s)`;
}

const marcador = gravar("Adorei o bolo!");
console.log("sem marcador  ->", ler());
console.log("com marcador", marcador, "->", ler(marcador));
```

```text a mesma leitura, com e sem marcador
sem marcador  -> réplica (versão 0): 0 comentário(s)
com marcador 1 -> réplica esperou e chegou à versão 1: 1 comentário(s)
```

## No código de verdade

O marcador (*bookmark*) vai para o navegador e volta no pedido seguinte:

```js index.js
export default {
  async fetch(request, env) {
    const marcador = request.headers.get("x-marcador") ?? "first-unconstrained";
    const sessao = env.BANCO.withSession(marcador);

    if (request.method === "POST")
      await sessao.prepare("INSERT INTO comentarios (texto) VALUES (?1)").bind(await request.text()).run();

    const { results } = await sessao.prepare("SELECT texto FROM comentarios").run();
    const resposta = Response.json(results);
    resposta.headers.set("x-marcador", sessao.getBookmark() ?? "");
    return resposta;
  },
};
```

```text no computador: o cabeçalho sai e volta
veio um marcador de 59 letras
[{"texto":"Adorei o bolo!"}]
```

No computador existe um banco só, sem réplica. O teste mostra que o caminho do marcador funciona, e não mostra ganho de tempo.

## Por onde começar a sessão

| `withSession(...)` | A primeira leitura vai para | Quando usar |
| --- | --- | --- |
| `"first-unconstrained"`, o padrão | A cópia mais próxima | Lista pública, blog, catálogo |
| `"first-primary"` | O principal | Logo depois de um login ou pagamento |
| um marcador guardado | Uma cópia que já chegou até ali | A mesma pessoa, na página seguinte |

Dentro da mesma sessão, as leituras **nunca voltam no tempo**.

## Ligar

A réplica é ligada por banco. No painel, em dezembro de 2026: o banco D1 → **Settings** → **Enable Read Replication**. Você não escolhe as cidades: a Cloudflare cuida das cópias.

Ligar **não basta**. Consulta feita direto em `env.BANCO.prepare(...)`, sem `withSession`, continua indo ao principal. Cada resposta traz no `meta` os campos `served_by_region` e `served_by_primary`, para você conferir quem atendeu. No computador, eles vêm vazios.

Não há custo a mais pelas cópias. A conta segue por linha lida e gravada.

```ramos
Preciso de réplica?
Olhe onde estão as pessoas e o que elas fazem
Todo mundo está perto do banco -> não
Gente em vários continentes, lendo muito -> sim
O site quase só grava -> não ajuda
O Worker faz muitas consultas por página -> veja antes o Smart Placement
```

> [!nao] O marcador precisa sobreviver à viagem
>
> Se ele se perde entre uma página e outra, a pessoa pode ver a versão anterior ao próprio comentário. Guarde-o num cookie ou numa variável do front, e mande em **todo** pedido.

> [!atencao] Não decida nada sério numa cópia
>
> Conferir saldo ou vaga pede o principal: `withSession("first-primary")`. Melhor ainda, deixe a decisão **dentro da gravação**, com `UPDATE ... WHERE vagas > 0`, e veja quantas linhas mudaram.
