> [!definicao]
>
> A **Vercel CLI** é o programa que controla a Vercel pelo terminal.

> [!analogia] O controle remoto
>
> A televisão tem botões atrás do aparelho. O **controle** faz o mesmo do sofá, e tem um botão que você não quer apertar sem querer: o `--prod`.

```animacao
controle-remoto-vercel
```

## Instalar

```bash
npm install -g vercel
vercel login
```

Precisa do Node 22 ou mais novo.

## O dia a dia

```bash
vercel link          # liga esta pasta a um projeto
vercel env pull      # traz as variáveis para .env.local
vercel dev           # roda como se fosse lá
vercel               # publica um preview
vercel --prod        # publica em produção
```

O `link` cria a pasta `.vercel`, com o número do projeto. Ela fica fora do Git.

## Antes de ter conta

```bash
vercel dev --local
```

Sem projeto ligado, ele avisa que não vai buscar variáveis e roda com o que está na pasta:

```text
WARNING! Running dev server in local mode without a project setup:
  - Environment variables will not be pulled from Vercel
  - Project settings are defined by local configuration
```

## Investigar

| Comando | Mostra |
| --- | --- |
| `vercel list` | Os deploys do projeto |
| `vercel inspect <endereço>` | Os detalhes de um deploy |
| `vercel logs` | O diário do projeto ligado, últimos 30 minutos |
| `vercel open` | Abre o painel do projeto |

## Voltar e promover

```bash
vercel rollback <endereço>   # volta para um deploy anterior
vercel promote <endereço>    # põe um deploy escolhido em produção
```

> [!sim] Rode `vercel build` quando o log não ajuda
>
> Ele faz no seu computador o mesmo build de lá.

> [!nao] Rodar `vercel` na raiz errada
>
> Ele oferece criar um projeto novo. Leia a pergunta antes de apertar Enter, ou você terá três projetos iguais.

> [!atencao] No CI, use token
>
> Em um robô não há navegador. Crie um token na conta, guarde como segredo e passe com `--token`. Para a maioria dos projetos, o Git conectado já basta.
