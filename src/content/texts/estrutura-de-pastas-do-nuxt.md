> [!definicao]
>
> No Nuxt, **o lugar do arquivo é a configuração**. Um `.vue` em `app/pages` vira página. Um `.ts` em `server/api` vira rota de API. Você quase não escreve ligações entre arquivos: coloca cada um na sua pasta.

> [!analogia] A cozinha organizada
>
> Numa cozinha profissional, faca fica na barra, panela no gancho, tempero na prateleira. Quem entra para cobrir um turno acha tudo **sem perguntar**. O Nuxt trabalha assim: ele olha a prateleira e já sabe para que serve o que está ali.

```animacao
cada-coisa-no-lugar-nuxtjs
```

## O mapa

```arvore
pousada/
├── app/                # tudo o que é tela
│   ├── assets/         # CSS e imagens que o Vite processa
│   ├── components/     # peças da tela
│   ├── composables/    # lógica reaproveitada, com estado
│   ├── layouts/        # molduras das páginas
│   ├── middleware/     # portaria: roda antes de abrir a página
│   ├── pages/          # cada arquivo é uma rota
│   ├── plugins/        # roda ao ligar a aplicação
│   ├── utils/          # funções pequenas
│   ├── app.vue         # o componente principal
│   └── error.vue       # a página de erro
├── server/             # tudo o que é servidor
│   ├── api/            # rotas que começam com /api
│   ├── middleware/     # roda em toda requisição
│   └── utils/          # funções do servidor
├── shared/             # serve aos dois lados
├── public/             # arquivos servidos como estão
├── nuxt.config.ts      # as configurações
└── package.json
```

Nenhuma dessas pastas é obrigatória. Crie cada uma quando precisar dela.

## Os três mundos

| Pasta | Onde o código roda | Exemplo |
| --- | --- | --- |
| `app/` | No servidor **e** no navegador | Página, componente |
| `server/` | Só no servidor | Senha do banco, rota de API |
| `shared/` | Onde for chamado | Função que formata preço |

A separação é uma proteção. O que está em `server/` **não vai** para o navegador. Por isso a senha do banco mora lá, e o Nuxt impede que uma tela importe esse código.

## Endereços curtos

Em vez de `../../../utils/preco`, use um **alias**, um apelido de caminho:

| Alias | Aponta para |
| --- | --- |
| `~` ou `@` | A pasta `app/` |
| `~~` ou `@@` | A raiz do projeto |
| `#shared` | A pasta `shared/` |
| `#server` | A pasta `server/`, só dentro dela mesma |

```ts app/dados/contato.ts
export const telefone = '(48) 5555-0134'
```

```vue app/pages/index.vue
<script setup lang="ts">
import { telefone } from '~/dados/contato'
</script>

<template>
  <p>Ligue: {{ telefone }}</p>
</template>
```

A pasta `dados` não é especial para o Nuxt: foi inventada aqui. Pastas suas funcionam, mas pedem o `import`.

## As pastas geradas

- **`.nuxt/`** nasce no `npm run dev`. Tem os tipos e o código que o Nuxt escreve a partir das suas pastas.
- **`.output/`** nasce no `npm run build`. É o que vai para produção.
- **`node_modules/`** guarda as dependências.

> [!nao] Editar essas pastas
>
> Tudo ali é refeito no próximo comando, e a sua mudança some. O `.gitignore` do projeto já deixa as três fora do Git.

## Um erro comum: a pasta na raiz

No Nuxt 3, `pages/` e `components/` ficavam na raiz do projeto. No Nuxt 4, ficam dentro de `app/`. Se a sua página nova dá 404, confira se ela não foi parar em `pousada/pages/`.

> [!atencao] Projeto antigo continua valendo
>
> O Nuxt 4 reconhece a organização antiga e funciona com ela. Num projeto que veio da versão 3, mude as pastas quando houver tempo. O caminho está em [migrar do Nuxt 3 para o 4](/conceitos/migrar-do-nuxt-3-para-o-4).
