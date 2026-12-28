> [!definicao]
>
> Medir **até o pagamento** é seguir o mesmo contato por semanas, do anúncio à primeira mensalidade. A parte difícil não é guardar: é não perder o fio entre um sistema e outro, e **não contar o mesmo aluno duas vezes**.

> [!analogia] A etiqueta da bagagem
>
> No balcão, a mala ganha uma etiqueta com um código, e você fica com o canhoto. Ela passa por esteiras, um caminhão e dois aviões. Em cada ponto, alguém lê **o mesmo código**. Se ela é lida três vezes na mesma esteira, continua sendo uma mala. No destino, o código diz de onde ela veio.

```animacao
etiqueta-da-bagagem-turma
```

## O que o caderno sabe fazer

```ts src/aplicacao/portas.ts
export type Marco = "aula" | "matricula" | "pagou";
export type Contato = { id: string; pessoa: string; quando: number; canal: string; campanha: string; clique: string | null; consentiu: boolean };
export type Conversao = { id: string; clique: string; tipo: Marco; quando: number; valorCentavos: number };

export interface Caderno {
  anotarContato(c: Contato): "novo" | "repetido";
  // Guarda o marco e, quando há consentimento e clique, deixa a conversão na caixa de saída.
  anotarMarco(contato: string, marco: Marco, quando: number, valorCentavos: number): "novo" | "repetido" | "desconhecido";
  // Dos contatos que chegaram neste período, quantos atingiram o marco?
  leitura(marco: Marco, de: number, ate: number): { canal: string; contatos: number; sucessos: number }[];
}
```

```ts src/infra/caderno-sqlite.ts
import type { DatabaseSync } from "node:sqlite";
import type { Caderno } from "../aplicacao/portas.ts";

const DIA = 86_400_000, MESMA_PESSOA_DIAS = 90;

export function cadernoSqlite(banco: DatabaseSync): Caderno {
  banco.exec(`
    create table if not exists contatos (
      id text primary key, pessoa text not null, quando integer not null, canal text not null, campanha text not null, clique text, consentiu integer not null
    ) strict;
    create index if not exists contatos_pessoa on contatos (pessoa, quando);
    create table if not exists marcos (contato text not null references contatos, tipo text not null, quando integer not null, valor integer not null, primary key (contato, tipo)) strict;
    create table if not exists conversoes (id text primary key, clique text not null, tipo text not null, quando integer not null, valor integer not null, enviada integer not null default 0) strict;`);
  const conhecida = banco.prepare("select 1 from contatos where pessoa = ? and quando > ? limit 1");
  const novo = banco.prepare("insert into contatos values (?, ?, ?, ?, ?, ?, ?) on conflict (id) do nothing");
  const dono = banco.prepare("select clique, consentiu from contatos where id = ?");
  const marco = banco.prepare("insert into marcos values (?, ?, ?, ?) on conflict do nothing");
  const saida = banco.prepare("insert into conversoes (id, clique, tipo, quando, valor) values (?, ?, ?, ?, ?)");
  const leitura = banco.prepare(`
    select c.canal, count(*) contatos, count(m.contato) sucessos
    from contatos c left join marcos m on m.contato = c.id and m.tipo = ?
    where c.quando >= ? and c.quando < ? group by c.canal order by c.canal`);
  return {
    anotarContato(c) {
      if (conhecida.get(c.pessoa, c.quando - MESMA_PESSOA_DIAS * DIA)) return "repetido"; // o canal que trouxe primeiro fica com a pessoa
      return novo.run(c.id, c.pessoa, c.quando, c.canal, c.campanha, c.clique, Number(c.consentiu)).changes ? "novo" : "repetido";
    },
    anotarMarco(contato, tipo, quando, valor) {
      const de = dono.get(contato) as { clique: string | null; consentiu: number } | undefined;
      if (!de) return "desconhecido";
      banco.exec("begin immediate");
      try {
        const mudou = marco.run(contato, tipo, quando, valor).changes > 0;
        if (mudou && de.consentiu && de.clique) saida.run(`${contato}:${tipo}`, de.clique, tipo, quando, valor); // o mesmo id em toda tentativa
        banco.exec("commit");
        return mudou ? "novo" : "repetido";
      } catch (erro) { banco.exec("rollback"); throw erro; }
    },
    leitura: (tipo, de, ate) => leitura.all(tipo, de, ate) as { canal: string; contatos: number; sucessos: number }[],
  };
}
```

## Três regras que moram no banco

**Um marco por contato.** A chave de `marcos` é o par contato e tipo. A secretaria pode clicar em “pagou” cinco vezes: a primeira grava, e as outras respondem “repetido”. Uma regra dessas no código depende de todo mundo lembrar dela. No banco, não há como esquecer.

**A pessoa fica com o primeiro canal.** Se alguém deixou o telefone pela busca e voltou pelo social duas semanas depois, o contato continua da busca, por 90 dias. É uma escolha, e outra escola poderia escolher o último. O importante é ter **uma regra só, escrita**, porque cada plataforma usa a dela e todas dirão que a matrícula é sua.

**A notícia sai do mesmo gesto.** Quando um marco é gravado, a conversão que vai para a plataforma entra na mesma transação. Ou existem os dois, ou nenhum. É a [caixa de saída](/conceitos/outbox-de-conversoes), que a trilha já explicou por dentro.

## O que vai para a plataforma

```ts src/infra/enviar.ts
import type { DatabaseSync } from "node:sqlite";
import type { Conversao } from "../aplicacao/portas.ts";

// Tira da caixa e envia. Só marca depois do "ok", então pode repetir, sempre com o mesmo id.
export async function enviarConversoes(banco: DatabaseSync, enviar: (c: Conversao) => Promise<void>): Promise<{ enviadas: number; falhas: number }> {
  // Quem retirou o consentimento sai da fila, mesmo que a conversão já estivesse nela.
  const linhas = banco.prepare(`
    select v.id, v.clique, v.tipo, v.quando, v.valor valorCentavos
    from conversoes v join contatos c on v.id = c.id || ':' || v.tipo
    where v.enviada = 0 and c.consentiu = 1 order by v.quando limit 100`).all() as Conversao[];
  const marcar = banco.prepare("update conversoes set enviada = 1 where id = ?");
  let enviadas = 0;
  for (const c of linhas) {
    try { await enviar(c); marcar.run(c.id); enviadas++; } catch { /* fica para a próxima volta */ }
  }
  return { enviadas, falhas: linhas.length - enviadas };
}
```

A consulta confere o consentimento **na hora de enviar**, e não só na hora de gravar. Quem mudou de ideia sai da fila. O `id` é sempre `contato:marco`, então um envio repetido chega com o mesmo nome, e a plataforma pode descartá-lo.

Por que contar para a plataforma? Porque ela otimiza para o que consegue ver. Se só vê contatos, procura gente que deixa contato. Se vê aulas e pagamentos, tem chance de procurar gente parecida com aluno.

`enviar` é uma função recebida de fora. Nos testes, é uma plataforma de mentira que cai no meio. Para usar uma de verdade, escreva um adaptador com a documentação dela aberta: os artigos da [Meta](/conceitos/conversions-api-da-meta) e do [Google Ads](/conceitos/conversoes-no-google-ads) mostram os campos.

## O caminho de um aluno

```text
POST /contato  {"id":"…","telefone":"(11) 91234-5678","consentiu":true,"endereco":"/?utm_source=busca&utm_medium=cpc&gclid=…"}
POST /marco    {"contato":"…","marco":"aula","valorCentavos":0}          → novo
POST /marco    {"contato":"…","marco":"pagou","valorCentavos":28900}     → novo
POST /marco    {"contato":"…","marco":"pagou","valorCentavos":28900}     → repetido
```

`/marco` pede a chave da escola. Sem ela, um visitante poderia inventar matrículas e **ensinar a plataforma a trazer mais gente como ele**.

> [!nao] Somar os painéis das plataformas
>
> Se a busca diz 30 matrículas e o social diz 25, a escola não tem 55. As duas contam a mesma pessoa quando ela viu os dois anúncios. O número de alunos sai do caderno da escola, que tem uma linha por pessoa. O painel serve para comparar anúncios **dentro** da mesma plataforma.

> [!atencao] O caderno não vê tudo
>
> Quem viu o vídeo, não clicou e procurou a escola pelo nome uma semana depois aparece como busca ou como direto. O social leva menos crédito do que merece. Só um experimento mostra essa parte: parar o canal em uma região e comparar, como em [incrementalidade](/conceitos/incrementalidade).
