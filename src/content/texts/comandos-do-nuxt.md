> [!definicao]
>
> O **Nuxt CLI** é o programa de terminal que **liga, constrói e cuida do projeto**. Você o chama com `npx nuxt` e o nome do comando, ou pelos atalhos do `package.json`, como `npm run dev`.

> [!analogia] O controle remoto
>
> O controle da TV tem cinquenta botões, e você usa seis. Ligar, volume, canal. Os outros existem para o dia em que a imagem some. Os comandos do Nuxt são assim: `dev` e `build` no dia a dia, e os demais para **quando algo pede**.

```animacao
controle-remoto-nuxtjs
```

## Os botões de todo dia

| Comando | O que faz | Quando |
| --- | --- | --- |
| `npx nuxt dev` | Liga o servidor de desenvolvimento | Programando |
| `npx nuxt build` | Gera a versão de produção em `.output/` | Antes de publicar |
| `npx nuxt preview` | Roda o que o build gerou | Conferir antes de publicar |
| `npx nuxt generate` | Gera [todas as páginas prontas](/conceitos/geracao-estatica-no-nuxt) | Site estático |
| `npx nuxt typecheck` | Confere os tipos | Antes de enviar o código |

Alguns detalhes que ajudam:

```bash
npx nuxt dev --port 4000 --open
```

O `--port` troca a porta, e o `--open` abre o navegador. Para ver o site no celular, na mesma rede, some `--host`.

## Os botões de vez em quando

```bash
npx nuxt add image
```

Instala um [módulo](/conceitos/modulos-do-nuxt) e já o escreve no `nuxt.config.ts`.

```bash
npx nuxt add-template page quartos
```

Cria o arquivo `app/pages/quartos.vue` com um esqueleto. Também vale para `component`, `composable`, `layout`, `middleware`, `api` e outros.

| Comando | O que faz |
| --- | --- |
| `npx nuxt prepare` | Refaz a pasta `.nuxt/`, com os tipos |
| `npx nuxt cleanup` | Apaga arquivos gerados e caches |
| `npx nuxt info` | Mostra versões, para colar num pedido de ajuda |
| `npx nuxt analyze` | Mostra [o que pesa no pacote](/conceitos/desempenho-no-nuxt) |
| `npx nuxt upgrade` | [Atualiza o Nuxt](/conceitos/atualizar-o-nuxt) |
| `npx nuxt task` | Lista e roda [tarefas](/conceitos/tarefas-no-nitro) no servidor de desenvolvimento |

## O build não confere os tipos

Este é o engano mais comum. O `nuxt build` **ignora** erros de TypeScript, para ser rápido. Um projeto pode publicar com um tipo errado e quebrar na tela. Por isso existe o `typecheck`. Ele usa dois pacotes:

```bash
npm install -D vue-tsc typescript@6
npx nuxt typecheck
```

> [!sim] Junte os dois na publicação
>
> No `package.json`, um atalho como `"verificar": "nuxt typecheck && nuxt build"` para no primeiro erro.

## O DevTools

Com o `npm run dev` ligado e `devtools: { enabled: true }` no [`nuxt.config.ts`](/conceitos/nuxt-config), a página ganha um botão flutuante. Na primeira vez, ele oferece a instalação do **Nuxt DevTools** e espera a sua confirmação no terminal. Depois disso, abre um painel com o projeto **visto por dentro**. As partes mais úteis:

- **Pages**: todas as rotas, com o arquivo de cada uma.
- **Components**: os componentes e quem usa quem.
- **Imports**: tudo o que chega por [auto-import](/conceitos/auto-imports-no-nuxt) e de onde vem.
- **Payload**: os [dados que o servidor mandou](/conceitos/payload-do-nuxt) para a página.
- **Virtual Files**: o que o Nuxt gerou em `.nuxt/`.

Ele só existe em desenvolvimento. O build de produção não o inclui.

## Quando nada faz sentido

O editor acusa um componente que existe, ou uma página nova insiste no 404. Antes de duvidar do seu código, refaça o que é gerado:

```bash
npx nuxt cleanup
npm run dev
```

> [!atencao] `preview` lê o `.env`, produção não
>
> O `nuxt preview` carrega o arquivo `.env` por conveniência. O servidor de verdade, ligado com `node .output/server/index.mjs`, **não lê**. Se funciona no preview e falha no ar, quase sempre falta uma [variável de ambiente](/conceitos/runtime-config).
