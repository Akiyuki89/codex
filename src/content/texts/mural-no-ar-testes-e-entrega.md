> [!definicao]
>
> A **entrega** liga tudo: um push na `main` testa, constrói, publica a API sem parar e, por fim, o front.

> [!analogia] A linha de montagem com um botão vermelho
>
> Cada posto confere o anterior. Qualquer um aperta o **botão** e a linha para. Carro sem freio não chega à loja.

```animacao
linha-de-montagem-mural
```

## Os testes da API

```js api/testes/mural.test.js
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import http from "node:http";
import { after, before, test } from "node:test";
import { listarAvisos } from "../src/aplicacao/listar-avisos.js";
import { publicarAviso } from "../src/aplicacao/publicar-aviso.js";
import { criarAviso, ErroDeRegra } from "../src/dominio/aviso.js";
import { avisosEmMemoria } from "../src/infra/avisos-em-memoria.js";
import { criarHttp } from "../src/infra/http.js";
import { memoriaCurta } from "../src/infra/memoria-curta.js";

const bom = { autor: "Ana", tipo: "venda", texto: "Bicicleta aro 26" };

test("o domínio recusa tipo desconhecido e texto curto", () => {
  assert.throws(() => criarAviso({ ...bom, tipo: "fofoca" }), ErroDeRegra);
  assert.throws(() => criarAviso({ ...bom, texto: "oi" }), ErroDeRegra);
});

test("a mesma chave não publica duas vezes", async () => {
  const publicar = publicarAviso({ avisos: avisosEmMemoria() });
  const chave = randomUUID();
  const primeiro = await publicar({ ...bom, chave });
  const segundo = await publicar({ ...bom, chave });
  assert.equal(primeiro.novo, true);
  assert.equal(segundo.novo, false);
  assert.equal(segundo.aviso.id, primeiro.aviso.id);
});

test("as páginas não repetem nem pulam avisos", async () => {
  const avisos = avisosEmMemoria();
  const publicar = publicarAviso({ avisos });
  for (let i = 0; i < 45; i++) await publicar({ ...bom, chave: randomUUID() });

  const listar = listarAvisos({ avisos });
  const vistos = [];
  let antesDe;
  do {
    const pagina = await listar({ antesDe });
    vistos.push(...pagina.itens.map((aviso) => aviso.id));
    antesDe = pagina.proxima ?? undefined;
  } while (antesDe);

  assert.equal(vistos.length, 45);
  assert.equal(new Set(vistos).size, 45);
});

test("cem pedidos iguais juntos fazem uma busca só, e erro não fica guardado", async () => {
  let buscas = 0;
  const buscar = memoriaCurta(async () => ++buscas);
  await Promise.all(Array.from({ length: 100 }, () => buscar({})));
  assert.equal(buscas, 1);

  let falhas = 0;
  const instavel = memoriaCurta(async () => {
    falhas += 1;
    if (falhas === 1) throw new Error("caiu");
    return "voltou";
  });
  await assert.rejects(instavel({}));
  assert.equal(await instavel({}), "voltou");
});

let servidor;
let endereco;
const estado = { saindo: false };

before(async () => {
  const avisos = avisosEmMemoria();
  const app = criarHttp({
    avisos,
    estado,
    publicar: publicarAviso({ avisos }),
    listar: listarAvisos({ avisos }),
  });
  await new Promise((pronto) => {
    servidor = app.listen(0, "127.0.0.1", pronto);
  });
  endereco = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => servidor.close());

function enviar(corpo, chave) {
  return fetch(`${endereco}/avisos`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(chave && { "Idempotency-Key": chave }) },
    body: JSON.stringify(corpo),
  });
}

test("a API responde 201, 200 na repetição e 400 sem chave", async () => {
  const chave = randomUUID();
  assert.equal((await enviar(bom, chave)).status, 201);
  assert.equal((await enviar(bom, chave)).status, 200);
  assert.equal((await enviar(bom)).status, 400);
});

async function status(caminho, headers) {
  const [resposta] = await once(http.get(endereco + caminho, { headers }), "response");
  resposta.resume();
  return resposta.statusCode;
}

test("quem já tem a lista recebe 304", async () => {
  const primeira = await fetch(`${endereco}/avisos`);
  const etag = primeira.headers.get("etag");
  assert.equal(await status("/avisos", { "If-None-Match": etag }), 304);
  assert.equal(await status("/avisos", { "If-None-Match": '"outra"' }), 200);
});

test("ao sair, a API deixa de se dizer pronta, mas continua viva", async () => {
  estado.saindo = true;
  assert.equal((await fetch(`${endereco}/pronto`)).status, 503);
  assert.equal((await fetch(`${endereco}/saude`)).status, 200);
  estado.saindo = false;
});
```

```text
✔ o domínio recusa tipo desconhecido e texto curto
✔ a mesma chave não publica duas vezes
✔ as páginas não repetem nem pulam avisos
✔ cem pedidos iguais juntos fazem uma busca só, e erro não fica guardado
✔ a API responde 201, 200 na repetição e 400 sem chave
✔ quem já tem a lista recebe 304
✔ ao sair, a API deixa de se dizer pronta, mas continua viva
```

O teste do 304 usa `node:http`, e não `fetch`, por um motivo que custou uma falha: ao receber `If-None-Match`, o `fetch` do Node acrescenta sozinho `Cache-Control: no-cache`, e o Express então responde 200.

## Os testes do front

```js web/testes/api.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { publicar } from "../src/api.js";

const semPausa = async () => {};

test("a segunda tentativa usa a mesma chave", async () => {
  const chaves = [];
  const buscar = async (url, { headers }) => {
    chaves.push(headers["Idempotency-Key"]);
    if (chaves.length === 1) throw new Error("rede caiu");
    return Response.json({ id: "1" }, { status: 201 });
  };
  const aviso = await publicar({ texto: "Oi, vizinhos" }, "chave-1", buscar, semPausa);
  assert.equal(aviso.id, "1");
  assert.deepEqual(chaves, ["chave-1", "chave-1"]);
});

test("erro de regra não é repetido", async () => {
  let vezes = 0;
  const buscar = async () => {
    vezes += 1;
    return Response.json({ erro: "Texto curto." }, { status: 400 });
  };
  await assert.rejects(publicar({}, "chave-2", buscar, semPausa), /Texto curto/);
  assert.equal(vezes, 1);
});
```

A função recebe `buscar` e `pausa` por parâmetro. O teste troca as duas e não espera nem um segundo.

Também abri o conjunto inteiro em um navegador, com o repasse da Netlify rodando em casa: a lista carregou, publiquei um aviso, pedi os mais antigos e recarreguei a página. Nenhum erro no console.

## O caminho do push

```yaml .github/workflows/publicar.yml
name: Publicar o mural
on:
  push:
    branches: [main]

concurrency:
  group: producao

permissions:
  contents: read
  packages: write

jobs:
  api:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - name: Testar
        run: |
          npm ci --prefix api && npm test --prefix api
          npm ci --prefix web && node --test "web/testes/*.test.js"
      - name: Construir e enviar a imagem
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          docker build -t "ghcr.io/ana/mural-api:$GITHUB_SHA" api
          docker push "ghcr.io/ana/mural-api:$GITHUB_SHA"
        env:
          TOKEN: ${{ secrets.GITHUB_TOKEN }}
      - name: Preparar o SSH
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$CHAVE" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519
          printf '%s\n' "$IDENTIDADE" > ~/.ssh/known_hosts
        env:
          CHAVE: ${{ secrets.VPS_CHAVE }}
          IDENTIDADE: ${{ vars.VPS_IDENTIDADE }}
      - name: Trocar a versão no VPS
        run: ssh deploy@${{ vars.VPS_HOST }} "bash mural/publicar.sh $GITHUB_SHA"
      - name: Publicar o front
        run: curl -fsS -X POST "$GANCHO"
        env:
          GANCHO: ${{ secrets.NETLIFY_GANCHO }}
```

No `.env` do VPS, `IMAGEM=ghcr.io/ana/mural-api`. Imagem privada pede um `docker login ghcr.io` lá, uma vez, com uma chave só de leitura.

O fluxo troca a imagem, e não os arquivos da pasta `mural/`. Mudou o `compose.yaml`, o `Caddyfile` ou o `publicar.sh`? Copie para o VPS antes, com `scp`.

O último passo chama um **build hook** da Netlify: um endereço secreto que inicia o build. Desligue o deploy automático da `main` por lá, para o front sair sempre **depois** da API.

Este fluxo não foi executado no GitHub. O que foi testado é cada parte dele: os testes, a imagem, o script e a troca com visitas.

## O que falta para produção

- [ ] Backup diário do banco, com um ensaio de volta. No laboratório, o banco de 100 mil avisos virou um arquivo de 3,2 MB e voltou com a contagem certa.
- [ ] Aviso no celular quando `/pronto` falhar, por um serviço de fora do VPS.
- [ ] Limite de publicações por pessoa, para conter robôs.
- [ ] Login de moderador para tirar um aviso do ar.
- [ ] Limpeza das imagens velhas: cada versão deixa uma. `docker image prune -a --filter until=168h` apaga as que estão sem uso e têm mais de uma semana.

> [!sim] Prove que a volta funciona no primeiro dia
>
> Publique uma versão com `/pronto` quebrado antes de ter usuários. Depois, você vai confiar no script.

> [!nao] Construir a imagem no VPS
>
> O build disputa memória com o banco e com as visitas. O computador do GitHub existe para isso.

> [!atencao] O que levar daqui
>
> Duas cópias, uma pergunta honesta (`/pronto`), uma troca por vez e um jeito de voltar. Trocam-se as ferramentas, e a ideia é a mesma do Kubernetes.
