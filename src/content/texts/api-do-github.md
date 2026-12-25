> [!definicao]
>
> A **API do GitHub** permite fazer por código o que você faz no site: criar issues, ler PRs, disparar workflows.

## REST ou GraphQL?

### REST

Um endereço para cada coisa. Simples, com ampla documentação. Comece por ela.

### GraphQL

Você descreve os campos e recebe tudo em um pedido só. Bom para juntar dados ligados entre si, e necessário para alguns recursos, como o Projects.

---

```bash
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
     -H "Accept: application/vnd.github+json" \
     https://api.github.com/repos/empresa/loja/issues
```

Em JavaScript, a biblioteca oficial é a **Octokit**:

```ts
import { Octokit } from "octokit";

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

// percorre todas as páginas
const issues = await octokit.paginate("GET /repos/{owner}/{repo}/issues", {
  owner: "empresa",
  repo: "loja",
  state: "open",
  per_page: 100,
});

// esta rota também devolve pull requests
const soIssues = issues.filter((item) => !item.pull_request);
```

## Limites

- **Sem token:** 60 pedidos por hora, por endereço IP.
- **Com token de usuário:** 5.000 por hora.
- **Limite secundário:** muitos pedidos ao mesmo tempo também são barrados.

Ao passar do limite, a resposta é 403 ou 429. Respeite o `retry-after`, ou espere até o horário do `x-ratelimit-reset`.

> [!nao] Perguntar a cada segundo se algo mudou
>
> Gasta o limite e chega atrasado. Use um [webhook](/conceitos/webhooks-do-github): o GitHub avisa você.
