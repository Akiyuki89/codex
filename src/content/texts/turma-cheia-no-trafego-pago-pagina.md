> [!definicao]
>
> A **captura** é o momento em que uma visita vira um contato com origem conhecida. Se a origem se perder aqui, nenhuma ferramenta a recupera depois. E é também aqui que a pessoa entrega um dado dela, então é aqui que ela precisa **saber para quê**.

> [!analogia] A lista de espera do restaurante
>
> Na porta, a recepcionista anota nome e tamanho da mesa. O marido chega cinco minutos depois e pede para anotar também. Ela olha a lista e diz: “já estão aqui, os Moreira, quatro lugares”. **Uma família, uma linha.** No fim da noite ela sabe quantas famílias vieram, e rasga a folha.

```animacao
lista-de-espera-turma
```

## A página

```html pagina/index.html
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Inglês para começar do zero: aula experimental sem custo</title>
<style>
  body { font: 18px/1.5 system-ui; max-width: 34rem; margin: 2rem auto; padding: 0 1rem }
  label { display: block; margin: 1rem 0 }
  input[type=tel] { font: inherit; padding: .6rem; width: 100%; box-sizing: border-box }
  button { font: inherit; padding: .7rem 1.2rem }
</style>
</head>
<body>
<h1>Inglês para quem vai começar do zero</h1>
<p>Turmas de até 12 pessoas, à noite. Mensalidade de R$ 289, sem taxa de matrícula. A primeira aula é uma experiência, sem custo.</p>
<form id="contato">
  <label>Telefone com DDD
    <input name="telefone" type="tel" autocomplete="tel" required aria-describedby="uso"></label>
  <p id="uso">Usamos o número para marcar a sua aula. Ele é apagado em 180 dias.</p>
  <label><input name="consentiu" type="checkbox"> Aceito que a escola informe à plataforma do anúncio que a minha visita virou matrícula. É opcional.</label>
  <button>Quero a aula experimental</button>
  <p id="resposta" role="status"></p>
</form>
<script type="module">
  const formulario = document.querySelector("#contato"), resposta = document.querySelector("#resposta");
  const id = crypto.randomUUID(); // um por visita: clicar duas vezes não cria dois contatos
  formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    const campos = new FormData(formulario);
    resposta.textContent = "Enviando…";
    const r = await fetch("/contato", {
      method: "POST",
      body: JSON.stringify({ id, telefone: campos.get("telefone"), consentiu: campos.has("consentiu"), endereco: location.pathname + location.search }),
    }).catch(() => null);
    resposta.textContent = r ? await r.text() : "Sem internet. Tente de novo em instantes.";
  });
</script>
</body>
</html>
```

Cada escolha tem um motivo:

- **O preço aparece antes do formulário.** Menos gente deixa o telefone, e quem deixa já sabe quanto custa. O contato fica mais caro, e a matrícula, mais barata.
- **Um campo.** Nome e e-mail podem ser perguntados na ligação.
- **A caixa vem desmarcada**, e a aula não depende dela. Consentimento obrigatório não é uma escolha.
- **O `id` nasce com a visita.** Dois cliques nervosos no botão mandam o mesmo `id`, e o caderno reconhece.

## Ler a origem

```ts src/dominio/origem.ts
// De onde a pessoa veio, lido do endereço que o anúncio abriu.
const CANAIS: Record<string, string> = { "busca/cpc": "busca", "social/cpc": "social", "portal/cpc": "portal" };
const CLIQUES = ["gclid", "fbclid", "msclkid"];

export function origem(endereco: string) {
  const q = new URL(endereco, "http://escola").searchParams;
  const par = `${q.get("utm_source") ?? ""}/${q.get("utm_medium") ?? ""}`.toLowerCase();
  return {
    canal: CANAIS[par] ?? (par === "/" ? "direto" : "desconhecido"), // etiqueta errada aparece, em vez de virar "direto"
    campanha: (q.get("utm_campaign") ?? "").slice(0, 80),
    clique: CLIQUES.map((c) => q.get(c)).find((v) => v && v.length <= 200) ?? null,
  };
}
export function telefoneLimpo(texto: string): string | null {
  const numeros = texto.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  return /^[1-9]\d(9\d{8}|[2-5]\d{7})$/.test(numeros) ? `55${numeros}` : null;
}
```

A função não tenta adivinhar. Quando a etiqueta não está na lista, ela responde `desconhecido`. Parece detalhe, mas é o que revela na segunda-feira que alguém escreveu `utm_medium=anuncio` em metade das campanhas. Se o erro virasse “direto”, a escola acharia que **a marca ficou famosa**.

`telefoneLimpo` deixa cinco jeitos de escrever o mesmo número iguais, e devolve nada quando o número não tem formato de telefone brasileiro.

## Receber

```ts src/http.ts
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { Caderno, Marco } from "./aplicacao/portas.ts";
import { origem, telefoneLimpo } from "./dominio/origem.ts";

const MARCOS = new Set(["aula", "matricula", "pagou"]);
type Pecas = { caderno: Caderno; guardarTelefone(id: string, telefone: string): void; segredo: string; chaveDaEscola: string; agora?: () => number };

export const servidor = ({ caderno, guardarTelefone, segredo, chaveDaEscola, agora = Date.now }: Pecas) => createServer(async (pedido, resposta) => {
  const responder = (status: number, corpo: string, tipo = "text/plain") => resposta.writeHead(status, { "content-type": `${tipo}; charset=utf-8` }).end(corpo);
  try {
    if (pedido.method === "GET" && pedido.url?.split("?")[0] === "/") return responder(200, readFileSync("pagina/index.html", "utf8"), "text/html");
    if (pedido.method !== "POST") return responder(404, "não existe");
    const pedacos: Buffer[] = [];
    let tamanho = 0;
    for await (const p of pedido) { if ((tamanho += p.length) > 10_000) return responder(413, "grande demais"); pedacos.push(p); }
    const dados = JSON.parse(Buffer.concat(pedacos).toString());

    if (pedido.url === "/contato") {
      const telefone = telefoneLimpo(String(dados.telefone ?? ""));
      if (!telefone || !/^[0-9a-f-]{36}$/.test(dados.id)) return responder(400, "Confira o telefone, com DDD.");
      const pessoa = createHmac("sha256", segredo).update(telefone).digest("hex");
      if (caderno.anotarContato({ id: dados.id, pessoa, quando: agora(), ...origem(String(dados.endereco ?? "/")), consentiu: dados.consentiu === true }) === "novo") guardarTelefone(dados.id, telefone);
      return responder(200, "Recebemos. A escola liga em um dia útil."); // a mesma resposta para novo e repetido
    }
    if (pedido.url === "/marco") {
      const chave = Buffer.from(String(pedido.headers.authorization ?? "")), certa = Buffer.from(`Bearer ${chaveDaEscola}`);
      if (chave.length !== certa.length || !timingSafeEqual(chave, certa)) return responder(401, "sem permissão");
      if (!MARCOS.has(dados.marco) || !Number.isInteger(dados.valorCentavos)) return responder(400, "marco inválido");
      const r = caderno.anotarMarco(String(dados.contato), dados.marco as Marco, agora(), dados.valorCentavos);
      return responder(r === "desconhecido" ? 404 : 200, r);
    }
    responder(404, "não existe");
  } catch (erro) {
    if (erro instanceof SyntaxError) return responder(400, "não entendi o pedido");
    console.error(erro);
    responder(500, "erro interno");
  }
});
```

```ts src/main.ts
import { DatabaseSync } from "node:sqlite";
import { servidor } from "./http.ts";
import { cadernoSqlite } from "./infra/caderno-sqlite.ts";

const { SEGREDO, CHAVE_DA_ESCOLA, PORTA = "28950", BANCO = "escola.db" } = process.env;
if (!SEGREDO || !CHAVE_DA_ESCOLA) throw new Error("Defina SEGREDO e CHAVE_DA_ESCOLA");
const banco = new DatabaseSync(BANCO);
// O telefone fica em uma tabela só dele: some sozinho em 180 dias, e nenhum relatório precisa abri-la.
banco.exec("create table if not exists telefones (contato text primary key, telefone text not null, quando integer not null) strict");
const limpar = () => banco.prepare("delete from telefones where quando < ?").run(Date.now() - 180 * 86_400_000);
limpar();
setInterval(limpar, 86_400_000).unref();
const guardar = banco.prepare("insert into telefones values (?, ?, ?)");

servidor({ caderno: cadernoSqlite(banco), segredo: SEGREDO, chaveDaEscola: CHAVE_DA_ESCOLA, guardarTelefone: (id, telefone) => guardar.run(id, telefone, Date.now()) })
  .listen(Number(PORTA), "127.0.0.1", () => console.log(`Escola aberta em http://127.0.0.1:${PORTA}`));
```

O telefone segue dois caminhos:

| Para quê | O que fica guardado | Quem usa |
| --- | --- | --- |
| Ligar e marcar a aula | O número, em uma tabela só dele, por 180 dias | A secretaria |
| Contar pessoas | Um código calculado com um segredo (HMAC) | Os relatórios |

Com o código dá para saber que duas visitas são da mesma pessoa, sem mostrar quem ela é. Diferente do [hash comum](/conceitos/lgpd-no-trafego-pago), quem tem uma lista de telefones **não consegue refazer a conta sem o segredo**. Ainda é dado pessoal, porque a escola tem o segredo, e merece os mesmos cuidados.

A resposta ao visitante é igual para contato novo e repetido. Se fosse diferente, qualquer um poderia digitar o número de um conhecido e **descobrir se ele procurou a escola**.

> [!nao] Guardar tudo “porque um dia pode ser útil”
>
> Data de nascimento, renda, endereço: cada campo a mais espanta visitantes e aumenta o estrago de um vazamento. Pergunte só o que alguém vai usar esta semana. A lei brasileira chama isso de princípio da necessidade.

> [!atencao] Faltam peças para ir ao ar
>
> Este servidor não limita quantos envios um mesmo endereço faz, e um robô poderia enchê-lo de telefones falsos. Antes de abrir ao público, ponha um limite na borda, use HTTPS e publique a política de privacidade com o contato de quem responde por ela. O artigo de [tráfego inválido](/conceitos/trafego-invalido) mostra o que procurar.
