> [!definicao]
>
> Um **atestado de procedência** é um documento assinado que diz: “este arquivo, com esta impressão digital, saiu **deste fluxo, deste repositório, deste commit**”. Quem baixa consegue conferir.

> [!analogia] O selo do queijo
>
> O produtor faz o queijo na fazenda dele. Quem carimba o selo da região é o **fiscal**, que não mexe na receita e nem entra na cozinha. Ele recebe o queijo pronto, confere e carimba. Se o produtor tivesse o carimbo na gaveta, o selo não provaria nada.

```animacao
selo-do-queijo-gha
```

## Dois jobs, dois poderes

```yaml .github/workflows/_publicar.yml
name: Publicar um projeto
on:
  workflow_call:
    inputs:
      projeto:
        description: Pasta do projeto, como servicos/regas
        type: string
        required: true

permissions: {}

jobs:
  # Roda o código do repositório. Não consegue escrever em lugar nenhum.
  empacotar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    outputs:
      pacote: ${{ steps.pacote.outputs.nome }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - id: pacote
        run: echo "nome=$(node ferramentas/empacotar.mjs "$PROJETO")" >> "$GITHUB_OUTPUT"
        env:
          PROJETO: ${{ inputs.projeto }}
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: ${{ steps.pacote.outputs.nome }}
          path: ${{ steps.pacote.outputs.nome }}
          retention-days: 7

  # Consegue escrever. Não roda nenhum código do repositório.
  lancar:
    needs: empacotar
    runs-on: ubuntu-latest
    timeout-minutes: 10
    environment: producao
    concurrency:
      group: publicar-${{ inputs.projeto }}
      cancel-in-progress: false
    permissions:
      contents: write # criar a versão
      id-token: write # provar quem é para assinar
      attestations: write # guardar o atestado
    steps:
      - uses: actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2
        with:
          name: ${{ needs.empacotar.outputs.pacote }}
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4.2.2
        with:
          subject-path: ${{ needs.empacotar.outputs.pacote }}
      - run: gh release create "${PACOTE%.tgz}/${GITHUB_SHA:0:7}" "$PACOTE" --repo "$GITHUB_REPOSITORY" --target "$GITHUB_SHA" --generate-notes
        env:
          GH_TOKEN: ${{ github.token }}
          PACOTE: ${{ needs.empacotar.outputs.pacote }}
```

| | `empacotar` | `lancar` |
| --- | --- | --- |
| Roda código do repositório | Sim | **Não** |
| Consegue escrever | **Não** | Sim |
| Se for invadido | Estraga um pacote, que ainda passa por uma aprovação | Só pode ser invadido por dentro do GitHub |

Imagine um teste malicioso ou uma dependência trocada rodando em `empacotar`. Ele procura uma credencial para criar uma versão falsa e encontra uma que só **lê**.

Entre os dois passa um arquivo, e mais nada. É por isso que `lancar` não tem `actions/checkout`. Um teste do projeto garante que ninguém acrescente um.

## O pacote

```js ferramentas/empacotar.mjs
// uso: node ferramentas/empacotar.mjs servicos/regas → servicos-regas.tgz, com o projeto e o que ele usa
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const projetos = JSON.parse(readFileSync("projetos.json", "utf8")), projeto = process.argv[2];
if (!projetos[projeto]?.publica) throw new Error(`Projeto desconhecido ou que não se publica: ${projeto}`);
const pastas = new Set();
const juntar = (p) => { if (!pastas.has(p)) { pastas.add(p); projetos[p].depende.forEach(juntar); } };
juntar(projeto);
const saida = `${projeto.replaceAll("/", "-")}.tgz`;
execFileSync("tar", ["--sort=name", "--mtime=@0", "--owner=0", "--group=0", "--numeric-owner", "--exclude=testes",
  "-czf", saida, "package.json", ...[...pastas].sort()]);
console.log(saida);
```

O pacote leva o projeto **e o que ele usa**. Os avisos dependem das regas, que dependem do clima e do calendário:

```bash
node ferramentas/empacotar.mjs servicos/avisos
tar tzf servicos-avisos.tgz
```

```text
package.json
pacotes/calendario/calendario.mjs
pacotes/clima/clima.mjs
servicos/avisos/avisos.mjs
servicos/regas/regas.mjs
```

Tiramos as linhas das pastas. O nome do projeto é conferido na lista de `projetos.json` antes de virar nome de arquivo. Rodamos o programa duas vezes, e as impressões digitais saíram iguais.

## O atestado

`id-token: write` não deixa escrever no seu código. Ele permite que o *job* peça ao GitHub um **documento de identidade** de curta duração, o mesmo do [OIDC](/conceitos/oidc-no-github-actions). Com ele, a assinatura é feita sem chave guardada em lugar nenhum.

Quem baixa confere assim:

```bash
gh attestation verify servicos-avisos.tgz --repo hortas/hortas
```

## A fila de cada um

O `concurrency` leva o nome do projeto. Duas versões das regas nunca são publicadas ao mesmo tempo. Uma das regas e outra do painel, sim.

Por padrão, a fila guarda **uma** execução esperando: se chega uma terceira, a segunda é cancelada. Com um grupo por projeto, isso é o que queremos, porque a terceira já contém as mudanças da segunda.

`environment: producao` acrescenta a aprovação de uma pessoa, se você configurar revisores nesse ambiente.

> [!nao] Publicar no mesmo job que testa
>
> É mais curto, e junta no mesmo cômodo o código de todas as dependências e a chave da publicação. Basta **uma** dependência ruim, em qualquer nível, para alguém publicar em seu nome.

> [!atencao] A mudança que ninguém publicou
>
> Publicamos os projetos atingidos **desde o envio anterior**. Se a volta das regas falhar por uma queda de rede e o envio seguinte mexer só no painel, as regas ficam para trás. Repita a volta que falhou, ou use o botão do `workflow_dispatch`, que testa e publica tudo. Este fluxo passou no inspetor e no leitor de sintaxe, e **não foi executado**: assinar e publicar só existe nos servidores do GitHub.
