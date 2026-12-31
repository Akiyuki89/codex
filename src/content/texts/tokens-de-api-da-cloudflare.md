> [!definicao]
>
> Um **token de API** é uma chave para programas. Diferente da sua senha, ele nasce com **limites**: o que pode fazer, em qual domínio, até quando e de onde. Se cair em mãos erradas, o estrago é do tamanho do que ele podia.

> [!analogia] A chave do manobrista
>
> Alguns carros vêm com uma chave extra que **liga o motor e abre a porta**, mas não abre o porta-malas nem o porta-luvas. Você a entrega ao manobrista sem medo. O token é essa chave. A Global API Key é a chave completa, com o documento do carro junto.

```animacao
chave-do-manobrista-cloudflare
```

## Três tipos de chave

| Tipo | De quem é | Começa com |
| --- | --- | --- |
| Token de usuário | seu; some se você sair | `cfut_` |
| Token de conta | da conta; continua sem você | `cfat_` |
| Global API Key | seu; pode **tudo** o que você pode | `cfk_` |

Para um script que a empresa depende, use o **token de conta**. Se for de usuário e a pessoa sair, o sistema para no dia da despedida. A documentação trata a Global API Key como antiga e pede para trocar por tokens.

## Criar um, passo a passo

Em dezembro de 2026:

1. Abra as configurações e entre em **API tokens** (seus) ou **Account API tokens** (da conta).
2. **Create token**. Dê um nome que diga o uso: "deploy da loja, GitHub".
3. Escolha um modelo pronto ou comece do zero.
4. Marque o **escopo**: só um domínio, só um Worker, só um bucket.
5. Marque a **permissão**: ler ou editar, apenas do que precisa.
6. Ponha **prazo** (de 7 dias a 1 ano) e, se der, o **IP** de onde ele será usado.
7. Copie. O segredo aparece **uma vez só**.

O próprio resumo mostra o equivalente em Terraform, o que ajuda a repetir depois.

## Quanto poder cada tarefa pede

```ramos
A tarefa pede...
Publicar um Worker -> editar aquele Worker, naquela conta
Atualizar um IP no DNS -> editar DNS, em um domínio
Relatório de tráfego -> ler Analytics
Limpar cache depois do deploy -> só limpar cache, em um domínio
```

Na dúvida, comece com pouco. A resposta de erro diz que faltou permissão, e você acrescenta uma.

## Conferir se vale

Este pedido só pergunta "este token está ativo?":

```bash
curl https://api.cloudflare.com/client/v4/user/tokens/verify \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN"
```

Usar a variável evita que o segredo fique no histórico do terminal.

## O começo do nome ajuda a achar vazamento

Os prefixos existem para que robôs reconheçam uma chave perdida. O GitHub varre os commits: em repositório **público**, a Cloudflare recebe o aviso e **cancela sozinha** o token vazado.

Não espere por isso. Faça a sua varredura antes do commit. Um exemplo pequeno, com arquivos e chaves de mentira montados na hora:

```js procura.mjs
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

mkdirSync("projeto", { recursive: true });
const mentira = (tipo) => tipo + "_" + "exemplo".repeat(6);
writeFileSync("projeto/deploy.sh", `# publica\nexport CLOUDFLARE_API_TOKEN=${mentira("cfut")}\n`);
writeFileSync("projeto/certo.sh", "# publica\nnpx wrangler deploy # o token vem do ambiente\n");

const padrao = /\bcf(ut|at|k|oat)_[A-Za-z0-9]{20,}/g;
let achados = 0;
for (const arquivo of readdirSync("projeto")) {
  readFileSync(`projeto/${arquivo}`, "utf8").split("\n").forEach((linha, i) => {
    for (const [chave] of linha.matchAll(padrao)) {
      achados++;
      console.log(`${arquivo}:${i + 1}  ${chave.slice(0, 9)}...  parece um token`);
    }
  });
}
console.log(achados ? "NÃO faça o commit" : "limpo");
```

```text varredura num projeto de mentira
deploy.sh:2  cfut_exem...  parece um token
NÃO faça o commit
```

Repare que a mensagem **não** mostra o token inteiro. Ferramenta que imprime o segredo vaza de novo, no log.

> [!nao] Vazou? Nesta ordem
>
> 1. Use **Roll** no painel: o segredo antigo morre na hora. 2. Ponha o novo onde é usado. 3. Abra a [auditoria](/conceitos/auditoria-na-cloudflare) e veja o que foi feito com ele. Apagar o commit não resolve: o histórico e as cópias continuam.

## Onde guardar

- **No computador**: num arquivo fora do Git ou no cofre do sistema.
- **No GitHub Actions**: em *Secrets*, como em [Workers com GitHub Actions](/conceitos/workers-com-github-actions).
- **Num Worker**: raramente é preciso. [Bindings](/conceitos/bindings-dos-workers) dão acesso a KV, D1 e R2 sem token nenhum.

> [!atencao] Pouco poder, pouco tempo
>
> Um token por tarefa, com nome, escopo e prazo. Assim, trocar um não derruba os outros.
