## Um mapa das novidades

Boa parte do que você viu nesta trilha chegou com o React 19. Aqui está tudo junto, para consulta.

## React 19 — dezembro de 2024

| Novidade | O que mudou |
| --- | --- |
| Actions | `startTransition` aceita funções assíncronas |
| `useActionState` | Resultado e andamento de uma ação |
| `useFormStatus` | O botão sabe se o formulário está enviando |
| `useOptimistic` | Mostra o resultado antes da resposta |
| `use` | Lê Promises e contextos, até dentro de `if` |
| `ref` como prop | O `forwardRef` deixou de ser necessário |
| Contexto como provider | `<Tema value={…}>`, sem `.Provider` |
| Metadados | `<title>` e `<meta>` dentro do componente |
| Folhas de estilo | A prop `precedence` |
| Limpeza em refs | A função da ref pode devolver a limpeza |

## React 19.2 — outubro de 2025

- **`<Activity>`** esconde uma parte da tela sem perder o estado.
- **`useEffectEvent`** separa eventos dos efeitos.

O **React Compiler 1.0** saiu na mesma época, como um pacote à parte.

## React 19.3 — setembro de 2026

- **`<ViewTransition>`** anima a troca de telas.
- **Fragment refs** dão acesso aos elementos de um fragmento.
- **`browser()`** marca o que só existe no navegador.
- **Transições independentes:** uma lenta não segura mais as outras.

## O que saiu

> [!nao] Não existe mais no React 19
>
> - `ReactDOM.render` e `ReactDOM.hydrate`: use `createRoot` e `hydrateRoot`.
> - `propTypes` e `defaultProps` em funções: use TypeScript e valores padrão.
> - Refs em texto, como `ref="campo"`.
> - `findDOMNode`: use uma ref.
> - O contexto antigo, com `contextTypes` e `getChildContext`.

As classes **continuam funcionando**, com o `contextType` e o `defaultProps` delas.

## Atualizando um projeto

```fluxo
React 18.3: mostra os avisos
Corrija os avisos: um por um
Codemods: trocam o repetitivo
React 19: atualize os tipos junto
Teste: formulários e refs primeiro
```

```bash
npx codemod@latest react/19/migration-recipe
```

> [!atencao] Mantenha atualizado
>
> Em dezembro de 2025, uma falha grave nos **React Server Components** permitia executar código no servidor. Quem usa um framework com esse recurso precisa estar em uma versão corrigida. Aplicações só de navegador não foram afetadas.
