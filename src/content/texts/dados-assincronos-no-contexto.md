## A ideia

O provider busca os dados uma vez, e todos leem o resultado, o carregamento e o erro do mesmo lugar.

```tsx produtos.tsx
type Estado =
  | { situacao: "carregando" }
  | { situacao: "erro"; mensagem: string }
  | { situacao: "pronto"; produtos: Produto[] };

export function ProdutosProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ situacao: "carregando" });

  useEffect(() => {
    const controle = new AbortController();

    async function buscar() {
      try {
        const resposta = await fetch("/api/produtos", {
          signal: controle.signal,
        });
        if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
        setEstado({ situacao: "pronto", produtos: await resposta.json() });
      } catch (erro) {
        if (controle.signal.aborted) return;
        setEstado({ situacao: "erro", mensagem: (erro as Error).message });
      }
    }

    buscar();
    return () => controle.abort();
  }, []);

  return <ProdutosContexto value={estado}>{children}</ProdutosContexto>;
}
```

```tsx Lista.tsx
function Lista() {
  const estado = useProdutos();

  if (estado.situacao === "carregando") return <p>Carregando…</p>;
  if (estado.situacao === "erro") return <p role="alert">{estado.mensagem}</p>;

  return (
    <ul>
      {estado.produtos.map((produto) => (
        <li key={produto.id}>{produto.nome}</li>
      ))}
    </ul>
  );
}
```

## Os três cuidados

- **Conferir a resposta:** o `fetch` não dá erro em 404 ou 500. Sem o `resposta.ok`, a página de erro vira “dado”.
- **Cancelar:** o `AbortController` evita que uma resposta antiga chegue depois da tela sair.
- **Um estado só:** três variáveis (`dados`, `carregando`, `erro`) permitem combinações impossíveis, como carregando **e** com erro.

## O que ainda falta

Isso funciona para um dado que se carrega uma vez. Em uma aplicação real, logo aparecem outras perguntas: quando buscar de novo? E se duas telas pedirem a mesma coisa? E ao salvar?

> [!sim] Dado do servidor pede um cache
>
> O **TanStack Query** já resolve isso: guarda, atualiza, evita pedidos repetidos e tenta de novo. Deixe o contexto para o que é da aplicação, e não do servidor.
