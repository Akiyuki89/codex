> [!definicao]
>
> **Importar um projeto** é ligar um repositório à Vercel. Ela reconhece a ferramenta, sugere os comandos e publica.

> [!analogia] O hóspede e o quarto certo
>
> O hotel recebe a mala e já sabe onde ficam cama e chuveiro. Só precisa que você diga **o número do quarto**. Mala no quarto errado, e ninguém acha nada. O número do quarto é o *Root Directory*.

```animacao
quarto-certo-vercel
```

## Passo a passo

1. Entre em `vercel.com/new`.
2. Autorize o GitHub e clique em **Import** ao lado do repositório `recados`.
3. Confira os campos:

| Campo | Valor para o Recados |
| --- | --- |
| **Framework Preset** | Vite |
| **Root Directory** | `web` |
| **Build Command** | `npm run build` (já vem preenchido) |
| **Output Directory** | `dist` (já vem preenchido) |

4. Abra **Environment Variables** e crie `VITE_API_URL` com o endereço da sua API.
5. Clique em **Deploy**.

Em cerca de um minuto aparece um endereço terminado em `vercel.app`.

## A regra do F5

Crie o arquivo na pasta `web`, ao lado do `package.json`:

```json web/vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Sem ela, `/sobre` abre pelo link e dá **404: NOT_FOUND** ao atualizar. A explicação está em [preparar o front](/conceitos/preparar-o-front-para-o-deploy).

## Publicar de novo

```bash
git push
```

| Você fez | O que acontece |
| --- | --- |
| Push na `main` | Deploy de produção |
| Push em outra branch | Preview, com endereço próprio |
| Pull request | Comentário com o endereço do preview |

## Sem Git, pelo terminal

```bash
npm install -g vercel
cd web
vercel
```

A CLI pergunta o nome do projeto e publica. Detalhes em [Vercel CLI](/conceitos/vercel-cli).

> [!sim] Fixe o Node no package.json
>
> `"engines": { "node": "24.x" }` vence o que está no painel. O padrão de projeto novo é o Node 26.

> [!nao] Apontar o Root Directory para a raiz de um repositório com front e back
>
> A Vercel não sabe qual dos dois você quer, e o build falha ou publica a coisa errada.

> [!atencao] Mudou de pasta depois?
>
> Se você mover o front de `web` para `apps/web`, atualize o Root Directory. O deploy seguinte falha dizendo que a pasta não existe.
