> [!definicao]
>
> O **caminho crítico** é a corrente mais longa de tarefas que precisam acontecer uma depois da outra. A esteira inteira nunca termina antes dele, por mais máquinas que você alugue.

> [!analogia] A faxina de sábado
>
> Quatro pessoas limpam a casa. Varrer vem **antes** de passar pano. Lavar a varanda não depende de ninguém. Se todos começam pelas tarefas curtas, sobra a cozinha para o fim, e três ficam **olhando** uma pessoa esfregar o fogão. Comece pela cozinha.

```animacao
faxina-de-sabado-ci-cd
```

## O caso de uso

```js esteira/rodar.mjs
import { chaveDaTarefa } from "./nucleo/chave.mjs";
import { planejar, prontas, urgencias } from "./nucleo/plano.mjs";

// O caso de uso. Arquivos, cache, oficina e aviso chegam como portas.
export async function rodar({ tarefas, alvo, vagas = 4, arquivos, cache, oficina, maquina, avisar = () => {} }) {
  const plano = planejar(tarefas, alvo);
  const urgencia = urgencias(plano, await cache.duracoes());
  const estado = new Map(), produziu = new Map(), rodando = new Map();

  const cuidarDe = async (nome) => {
    const tarefa = plano.get(nome);
    const herdadas = tarefa.depende.map((d) => produziu.get(d));
    const chave = chaveDaTarefa({
      tarefa, maquina,
      arquivos: await arquivos.resumir(tarefa.entradas),
      heranca: herdadas.map((h) => h.resumo),
    });
    let feito = await cache.buscar(chave);
    const doCache = Boolean(feito);
    if (!feito) {
      const r = await oficina.executar(tarefa, herdadas.map((h) => h.pasta));
      try {
        if (r.codigo === 0) feito = await cache.guardar(chave, { nome, ms: r.ms, pasta: r.pasta, saidas: tarefa.saidas });
        else avisar({ nome, resultado: "falhou", ms: r.ms, texto: r.texto });
      } finally { await oficina.limpar(r.pasta); }
      if (!feito) return "falhou";
    }
    produziu.set(nome, feito);
    avisar({ nome, resultado: doCache ? "cache" : "feito", ms: doCache ? 0 : feito.ms });
    return "ok";
  };

  while (true) {
    for (const nome of prontas(plano, estado, urgencia).slice(0, vagas - rodando.size)) {
      estado.set(nome, "rodando");
      rodando.set(nome, cuidarDe(nome)
        .catch((erro) => { avisar({ nome, resultado: "falhou", ms: 0, texto: erro.message }); return "falhou"; })
        .then((fim) => { estado.set(nome, fim); rodando.delete(nome); }));
    }
    if (!rodando.size) break;
    await Promise.race(rodando.values());
  }
  for (const nome of plano.keys()) if (!estado.has(nome)) avisar({ nome, resultado: "pulada", ms: 0 });
  return { ok: estado.get(alvo) === "ok", produziu: produziu.get(alvo) };
}
```

O laço cabe em uma frase: **preencha as vagas com o que está pronto, espere alguém terminar, repita**.

`Promise.race` acorda no primeiro que acaba. Compare com o jeito mais comum, em etapas:

| | Etapas | Por dependência |
| --- | --- | --- |
| Quem espera quem | Todos esperam a etapa inteira | Cada um espera só os seus |
| Tarefa lenta | Segura a etapa toda | Segura só quem precisa dela |
| No GitHub Actions | Um *job* depois do outro | `needs` com nomes |

## Quem entra primeiro

Há seis tarefas livres no começo, e quatro vagas. `urgencias` soma, para cada uma, a duração dela com a do caminho que vem depois. As durações vêm do próprio cache: a esteira lembra quanto cada tarefa levou da última vez.

Na nossa medição, as tabelas entraram antes de `teste:calculo`, porque delas dependem o site e a API.

## Quando alguém falha

Estragamos o cálculo de propósito:

```text
feito   tabela:norte       917 ms
falhou  teste:calculo      621 ms
feito   tabela:sul         782 ms
feito   site               52 ms
feito   teste:api          123 ms
pulada  pacote
Falhou em 1.8 s
```

Tiramos o texto do erro e três tabelas.

As outras tarefas seguem até o fim. Se três coisas estão quebradas, você descobre as três **numa volta só**, e não em três. O pacote é pulado, porque depende de quem falhou.

## Quantas vagas?

Mais vagas ajudam até acabar o processador ou o caminho crítico. O nosso caminho é uma tabela, o site e o pacote: perto de **1 segundo**. Com quatro vagas, a volta leva 1,9 s, porque são cinco tabelas e o teste do cálculo para quatro lugares.

Para baixar mais, há dois caminhos: mais vagas, ou tabelas menores. Abaixo de um segundo, só encurtando a própria corrente.

> [!nao] Paralelizar tarefas que brigam
>
> Dois testes que usam a mesma porta ou o mesmo banco falham “às vezes”. A pasta separada resolve os arquivos. Portas e bancos você precisa separar por conta própria, com um número diferente para cada tarefa.

> [!atencao] Paralelo não é de graça
>
> Quatro máquinas por 2 minutos custam mais que uma por 6. Você compra tempo de gente com tempo de máquina, e quase sempre vale. O [cache](/conceitos/mare-em-ci-cd-cache) é melhor ainda: ele economiza os dois.
