> [!definicao]
>
> O **create-next-app** é um programa de terminal que **monta um projeto novo**: cria as pastas, baixa os pacotes e escreve a configuração.

> [!analogia] O móvel com manual
>
> Comprar tábuas e parafusos soltos dá liberdade, e dá um fim de semana de trabalho. O kit vem com as peças **já cortadas**, na quantidade certa, e só pergunta a cor. O `create-next-app` é o kit.

```animacao
kit-de-montar-nextjs
```

## Antes: o Node.js

O Next.js roda sobre o [Node.js](/conceitos/introducao-ao-nodejs), versão **20.9 ou mais nova**. Confira:

```bash
node --version
```

Se o comando não existir, instale a versão LTS pelo site do Node.js.

## Crie o projeto

```bash
npx create-next-app@latest restaurante
```

O `npx` baixa e executa o programa sem instalá-lo no computador. Ele pergunta se você quer as **opções recomendadas**. Aceite. Você recebe:

| Opção | Para que serve |
| --- | --- |
| TypeScript | Avisa de erros enquanto você digita |
| ESLint | Aponta código suspeito |
| Tailwind CSS | Estilo escrito direto nas classes |
| Cache Components | O modelo atual de cache do Next.js |
| `AGENTS.md` | Um bilhete para [agentes de IA](/conceitos/agentes-de-ia-no-nextjs) lerem a documentação certa |

Para pular as perguntas e aceitar tudo, acrescente `--yes`.

## Ligue

```bash
cd restaurante
npm run dev
```

```text
▲ Next.js 16.5.3 (Turbopack)
- Local:         http://localhost:3000
✓ Ready in 260ms
- Cache Components enabled
- Partial Prefetching enabled
```

Abra `http://localhost:3000`. A página inicial está em `app/page.tsx`. Troque o conteúdo por isto e salve:

```tsx app/page.tsx
export default function Page() {
  return <h1>Restaurante aberto!</h1>;
}
```

O navegador muda sozinho, sem recarregar. É o [Fast Refresh](/conceitos/fast-refresh).

## Os três comandos

**Do rascunho à inauguração**

```fluxo
npm run dev: a cozinha de testes, muda a cada salvamento
npm run build: confere tudo e prepara a versão final
npm start: abre as portas com a versão preparada
```

`npm start` **não** enxerga mudanças novas. Mexeu no código, rode o `build` outra vez.

> [!nao] Publicar com next dev
>
> O modo de desenvolvimento confere mais coisas, guarda menos e responde mais devagar. Ele existe para quem programa. No ar, use sempre `build` e depois `start`.

## Se der errado

| Sintoma | Causa comum |
| --- | --- |
| A porta 3000 está em uso | Outro projeto está aberto. Use `npm run dev -- -p 3001` |
| `next: not found` | Você não entrou na pasta, ou falta rodar `npm install` |
| Erro de versão do Node.js | Node.js mais antigo que 20.9 |

> [!atencao] Suba para o Git a pasta certa
>
> O projeto já traz um `.gitignore` que deixa de fora `node_modules`, `.next` e os arquivos `.env`. Os dois primeiros são refeitos com `npm install` e `next build`. O terceiro guarda [segredos](/conceitos/variaveis-de-ambiente-no-nextjs).
