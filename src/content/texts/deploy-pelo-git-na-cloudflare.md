> [!definicao]
>
> O **Workers Builds** liga o seu repositório à Cloudflare. A cada `git push`, uma máquina deles baixa o código, roda o **build** e roda o **deploy**. Você não instala nada e não guarda a chave da conta no seu computador.

> [!analogia] O robô da gráfica
>
> A gráfica tem uma pasta compartilhada. Você salva o arquivo novo ali, e o robô percebe, confere, imprime e troca o cartaz da vitrine. Se o arquivo veio rasgado, ele **avisa e deixa o cartaz antigo** no lugar. A vitrine nunca fica vazia.

```animacao
robo-da-grafica-cloudflare
```

## Os passos por dentro

**Do push ao site**

```fluxo
Você faz git push
A Cloudflare recebe o aviso do GitHub ou do GitLab
Uma máquina nova baixa o código e instala as dependências
Roda o comando de build: npm run build
Deu certo? Roda o comando de deploy: npx wrangler deploy
Deu errado? Para aqui, e o site no ar não muda
```

## Uma imitação para ver acontecer

Este laboratório é uma **imitação**, com Git e um script no próprio computador. O "servidor" é uma pasta com um gancho, que roda a cada push:

```js montar.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const { titulo } = JSON.parse(readFileSync("conteudo.json", "utf8"));   // arquivo torto quebra aqui
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", `<h1>${titulo}</h1>\n`);
```

```bash post-receive
#!/bin/bash
# o "Workers Builds" de brinquedo: roda no servidor depois de cada push
while read antigo novo ref; do
  ramo=${ref#refs/heads/}
  obra=$(mktemp -d)
  git --work-tree="$obra" checkout -qf "$novo" -- .
  echo "[$ramo] build: node montar.mjs"
  if ! (cd "$obra" && node montar.mjs 2>/dev/null); then
    echo "[$ramo] build FALHOU. Nada foi publicado."
    continue
  fi
  destino=$([ "$ramo" = main ] && echo no-ar || echo "preview-$ramo")
  mkdir -p "../$destino" && cp "$obra/dist/index.html" "../$destino/"
  echo "[$ramo] deploy em $destino: $(cat "../$destino/index.html")"
done
```

```text quatro pushes seguidos
$ git push origin main
[main] build: node montar.mjs
[main] deploy em no-ar: <h1>Doces da Ana</h1>
$ git push origin main
[main] build: node montar.mjs
[main] build FALHOU. Nada foi publicado.
no ar: <h1>Doces da Ana</h1>
$ git push origin main
[main] build: node montar.mjs
[main] deploy em no-ar: <h1>Doces da Ana, agora com brigadeiro</h1>
$ git push origin natal
[natal] build: node montar.mjs
[natal] deploy em preview-natal: <h1>Feliz Natal!</h1>
no ar: <h1>Doces da Ana, agora com brigadeiro</h1>
```

O segundo push tinha uma chave `}` faltando. O build falhou, e **o site ficou como estava**. O quarto foi numa branch, e saiu num [endereço de teste](/conceitos/preview-por-branch-na-cloudflare), sem encostar no site principal.

## Ligar o repositório de verdade

Os nomes do painel são os da documentação de dezembro de 2026.

1. No painel, abra **Workers & Pages** e escolha **Create application**.
2. Escolha **GitHub** ou **GitLab** e autorize a Cloudflare. Dê acesso **só ao repositório do site**.
3. Escolha o repositório e confira os comandos.
4. Clique em **Save and Deploy**.

Já tem o Worker publicado? O caminho é **Settings** → **Builds** → **Connect**.

| Campo | Exemplo | Para que serve |
| --- | --- | --- |
| Git branch | `main` | A branch que vai para o ar |
| Build command | `npm run build` | Monta o site |
| Deploy command | `npx wrangler deploy` | Publica |
| Preview command | `npx wrangler preview` | Publica o teste das outras branches |
| Root directory | `apps/loja` | Útil quando há vários projetos no repositório |

Se o repositório não tem `wrangler.jsonc`, a Cloudflare detecta o framework e **abre um pull request** com a configuração sugerida.

## Os tropeços mais comuns

| Aconteceu | Causa provável | Conserto |
| --- | --- | --- |
| Build falha logo no começo | O nome do Worker no painel é diferente do `name` no arquivo | Deixe os dois iguais |
| Funciona no seu computador e não lá | Versão do Node diferente | Crie um arquivo `.nvmrc` com a versão |
| `VITE_...` chega vazia | Você pôs a variável no Worker, e não no build | Cadastre em **Build variables and secrets** |
| Mudei o README e ele publicou tudo de novo | Todo arquivo dispara | Ajuste os **Build watch paths** |
| A montagem demora | As dependências são baixadas toda vez | Ligue o **build cache** |

Em dezembro de 2026, a máquina usa Node.js **24** quando você não escolhe.

## Publicar sem push

O texto do site mora num painel de conteúdo? Então ninguém faz push quando um artigo muda. O **Deploy Hook** é um endereço secreto que dispara o build:

```bash
curl -X POST "https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/CODIGO-SECRETO"
```

Não há senha nesse pedido: **o próprio endereço é a senha**. Guarde-o como segredo.

## Quanto custa

Valores de **dezembro de 2026**:

| | Grátis | Pago |
| --- | --- | --- |
| Minutos de build por mês | 3.000 | 6.000, depois US$ 0,005 por minuto |
| Builds ao mesmo tempo | 1 | 6 |
| Tempo máximo de um build | 20 minutos | 20 minutos |

## Workers Builds ou GitHub Actions

```ramos
Quem deve publicar?
Olhe para o que acontece antes do deploy
Só montar e publicar -> Workers Builds
Rodar testes, revisar segurança, publicar em outros lugares -> GitHub Actions
Uso Bitbucket ou GitLab instalado na empresa -> a ferramenta de CI de vocês, com o Wrangler
```

O segundo caminho está em [Workers com GitHub Actions](/conceitos/workers-com-github-actions).

> [!nao] O build passa, mas os testes rodaram?
>
> O Workers Builds só para quando um comando **falha**. Se quiser que os testes segurem a publicação, ponha-os no comando: `npm test && npm run build`.

> [!atencao] Quem pode dar push pode publicar
>
> Depois de ligar o repositório, qualquer pessoa com permissão na `main` troca o seu site. [Proteja a branch](/conceitos/protecao-de-branches): exija pull request e a aprovação de outra pessoa.
