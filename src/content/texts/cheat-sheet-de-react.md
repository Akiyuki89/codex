> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Cada bloco tem o link do assunto completo. Os hooks estão na [cola de hooks](/conceitos/cheat-sheet-de-hooks).

## Comandos

```bash
npm create vite@latest meu-app -- --template react-ts
npm run dev        # desenvolver
npm run build      # gerar a pasta dist
npm run preview    # abrir a dist
npx vitest         # testes de componente
npx playwright test   # testes no navegador
```

## Componente e JSX

```tsx Componente.tsx
import type { ReactNode } from "react";

type CartaoProps = {
  titulo: string;
  destaque?: boolean; // opcional
  aoFechar?: () => void; // aviso para o pai
  children: ReactNode; // o que vai dentro
};

export function Cartao({ titulo, destaque = false, aoFechar, children }: CartaoProps) {
  return (
    <section className={destaque ? "cartao destaque" : "cartao"}>
      <h2>{titulo}</h2>
      {children}
      {aoFechar && <button onClick={aoFechar}>Fechar</button>}
    </section>
  );
}
```

| No HTML | No JSX |
| --- | --- |
| `class` | `className` |
| `for` | `htmlFor` |
| `onclick="f()"` | `onClick={f}` |
| `style="color: red"` | `style={{ color: "red" }}` |
| `<br>` | `<br />` |
| Vários elementos soltos | `<>…</>` ([fragment](/conceitos/fragments-no-react)) |

## Mostrar ou não mostrar

| Quero | Escrevo |
| --- | --- |
| Um ou outro | `{logado ? <Painel /> : <Entrar />}` |
| Só se | `{total > 0 && <p>{total}</p>}` |
| Nada | `return null` |
| Uma lista | `{itens.map((i) => <li key={i.id}>{i.nome}</li>)}` |
| Recomeçar do zero | `<Formulario key={usuario.id} />` |

## Mudar objetos e listas

| Quero | Escrevo |
| --- | --- |
| Um campo | `setP({ ...p, nome: "Ana" })` |
| Incluir | `setL((l) => [...l, novo])` |
| Remover | `setL((l) => l.filter((x) => x.id !== id))` |
| Alterar um | `setL((l) => l.map((x) => (x.id === id ? { ...x, feito: true } : x)))` |
| Ordenar | `setL((l) => l.toSorted(comparar))` |

Mais em [objetos e listas](/conceitos/atualizar-objetos-e-listas-no-estado).

## Onde guardar

| O dado | Lugar |
| --- | --- |
| Dá para calcular | Em lugar nenhum |
| Só um componente usa | `useState` |
| Dois irmãos usam | [No pai comum](/conceitos/compartilhar-estado-entre-componentes) |
| Vem do servidor | [TanStack Query](/conceitos/tanstack-query) |
| Vai no link | [Search params](/conceitos/search-params) |
| Muitos leem, pouco muda | [Contexto](/conceitos/introducao-ao-contexto) |
| Muitos leem e mudam | [Store](/conceitos/zustand) |

## Formulário

```tsx Formulario.tsx
import { useActionState } from "react";

export function Contato({ enviar }: { enviar: (email: string) => Promise<void> }) {
  const [erro, acao, enviando] = useActionState(
    async (_antes: string, dados: FormData) => {
      const email = String(dados.get("email"));
      if (!email.includes("@")) return "E-mail inválido.";
      await enviar(email);
      return "";
    },
    "",
  );

  return (
    <form action={acao}>
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" />
      <button disabled={enviando}>Enviar</button>
      {erro && <p role="alert">{erro}</p>}
    </form>
  );
}
```

Depois da action, o React **limpa os campos**. Para manter o que foi digitado, devolva o valor no estado e use `defaultValue`, como no [projeto completo](/conceitos/projeto-completo-em-react).

Muitos campos e regras: [React Hook Form](/conceitos/react-hook-form) com [Zod](/conceitos/validacao-de-formularios-com-zod).

## Esperar, falhar, separar

```tsx Uma área protegida
<ErrorBoundary fallback={<p>Não deu para abrir.</p>}>
  <Suspense fallback={<p>Carregando…</p>}>
    <Relatorio />   {/* lazy, use() ou useSuspenseQuery */}
  </Suspense>
</ErrorBoundary>
```

## Desempenho, na ordem

1. [Meça](/conceitos/medir-desempenho-no-react) na versão de produção.
2. [Desça o estado](/conceitos/evitar-renderizacoes-desnecessarias) ou passe a parte pesada como `children`.
3. Ligue o [React Compiler](/conceitos/react-compiler).
4. [Virtualize](/conceitos/listas-virtualizadas-no-react) listas de milhares de linhas.
5. [Divida o bundle](/conceitos/tamanho-do-bundle-no-react) por rota.

## Teste em três passos

```tsx Preparar, agir, conferir
render(<Contador />);
await userEvent.click(screen.getByRole("button", { name: "Somar" }));
expect(screen.getByText("Total: 1")).toBeVisible();
```

`getBy` exige, `queryBy` confere ausência, `findBy` espera.

## O que ficou para trás

| Código antigo | Hoje |
| --- | --- |
| `create-react-app` | Vite ou um framework |
| `ReactDOM.render` | `createRoot(…).render(…)` |
| `forwardRef` | `ref` como prop |
| `<Tema.Provider value>` | `<Tema value>` |
| `propTypes`, `defaultProps` em funções | TypeScript e valor padrão |
| Classe com `this.setState` | Função com `useState` |

> [!atencao] Antes de abrir o pedido de revisão
>
> Teclado funciona? Há tela de carregando, de erro e de vazio? Alguma `key` é índice? Algum `useEffect` poderia ser uma conta ou um clique? Quatro perguntas, e a maior parte dos comentários da revisão deixa de existir.
