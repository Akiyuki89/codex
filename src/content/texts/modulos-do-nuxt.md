> [!definicao]
>
> Um **módulo** é um pacote que ensina algo novo ao Nuxt. Ele roda **quando o projeto é montado** e pode registrar componentes, composables, plugins, rotas e configurações. Você só o lista no `nuxt.config`.

> [!analogia] O instalador do ar-condicionado
>
> Você não compra tubo, suporte e fio. Chama o instalador, e ele **fura, passa a fiação e testa**. Quando vai embora, há um botão na parede. O plugin seria o aparelho na caixa: funciona, mas a instalação é sua.

```animacao
instalador-do-ar-nuxtjs
```

## Instalar

```bash
npx nuxt add pinia
```

O comando baixa o pacote e o escreve no `nuxt.config`:

```ts nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  pinia: {
    storesDirs: ['./stores/**'],
  },
})
```

As opções de cada módulo ficam em uma chave com o nome dele. O editor mostra quais existem.

## Módulo, plugin, composable ou layer

| | Roda quando | Serve para |
|---|---|---|
| [Composable](/conceitos/composables-no-nuxt) | Um componente chama | Lógica reaproveitada |
| [Plugin](/conceitos/plugins-do-nuxt) | O app nasce | Ligar uma biblioteca do Vue |
| Módulo | O projeto é montado | Um recurso inteiro, com configuração |
| [Layer](/conceitos/layers-do-nuxt) | O projeto é montado | Um pedaço de site, com páginas e componentes |

## Os mais usados

| Módulo | O que traz |
|---|---|
| [`@pinia/nuxt`](/conceitos/pinia-no-nuxt) | Estado em lojas |
| [`@nuxt/image`](/conceitos/nuxt-image) | Fotos no tamanho certo |
| [`@nuxt/fonts`](/conceitos/nuxt-fonts) | Fontes hospedadas no seu site |
| [`@nuxt/scripts`](/conceitos/nuxt-scripts) | Scripts de terceiros |
| `@nuxt/icon` | Milhares de ícones por nome |
| `@nuxt/eslint` | Regras de código prontas para o Nuxt |
| [`@nuxt/content`](/conceitos/nuxt-content) | Páginas em Markdown |
| [`@nuxtjs/i18n`](/conceitos/i18n-no-nuxt) | Vários idiomas |
| [`@nuxt/test-utils`](/conceitos/testes-no-nuxt) | Testes |
| `@vueuse/nuxt` | As funções do [VueUse](/conceitos/vueuse), sem importar |
| [`nuxt-auth-utils`](/conceitos/login-no-nuxt) | Login com redes sociais |
| [`nuxt-security`](/conceitos/seguranca-no-nuxt) | Cabeçalhos de segurança |

A lista completa está em [nuxt.com/modules](https://nuxt.com/modules), com busca por assunto.

## Antes de instalar

```ramos
Vale instalar?
- Resolve em dez linhas suas? -> escreva você
- Última versão tem mais de um ano? -> procure outro
- Não diz que aceita o Nuxt 4? -> teste antes, em um ramo separado
- Mantido, usado e do tamanho do problema -> instale
```

> [!nao] Módulo mexe em tudo
>
> Ele roda com acesso total ao projeto durante o build. É código de terceiros, e merece o mesmo cuidado de qualquer [pacote do npm](/conceitos/npm-e-pacotes).

## Ligar só em um ambiente

```ts Só em desenvolvimento
export default defineNuxtConfig({
  $development: {
    modules: ['@nuxt/hints'],
  },
})
```

Mais sobre isso em [nuxt.config](/conceitos/nuxt-config).

## Quando algo para de funcionar

1. Leia o aviso do terminal: o Nuxt diz qual módulo falhou.
2. Comente a linha dele e rode de novo. Se voltar, achou o culpado.
3. Apague o cache com `npx nuxt cleanup`.
4. Procure a mensagem nas *issues* do repositório do módulo.
