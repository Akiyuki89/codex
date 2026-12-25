## O que é?

> [!definicao]
>
> Uma **transição** é uma atualização que pode esperar. O React a prepara em segundo plano e deixa a tela responder a cliques e teclas enquanto isso.

```tsx
const [pendente, startTransition] = useTransition();
```

- **`startTransition`** recebe uma função. As atualizações feitas nela viram transição.
- **`pendente`** fica `true` até a nova tela estar pronta.

## Trocar de aba sem travar

```tsx
function Abas() {
  const [aba, setAba] = useState("resumo");
  const [pendente, startTransition] = useTransition();

  function trocar(proxima: string) {
    startTransition(() => setAba(proxima));
  }

  return (
    <>
      <button onClick={() => trocar("resumo")}>Resumo</button>
      <button onClick={() => trocar("vendas")}>Vendas</button>

      <div style={{ opacity: pendente ? 0.6 : 1 }}>
        {aba === "vendas" ? <TabelaDeVendas /> : <Resumo />}
      </div>
    </>
  );
}
```

Se a pessoa clicar em outra aba enquanto a tabela pesada é montada, o React larga a primeira e vai para a segunda.

## Actions — com função assíncrona

Desde o React 19, a função pode ser `async`. Ela passa a se chamar **Action**, e o `pendente` cobre a espera toda:

```tsx
function BotaoSalvar({ perfil }: { perfil: Perfil }) {
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, startTransition] = useTransition();

  function salvar() {
    startTransition(async () => {
      const resultado = await salvarPerfil(perfil);

      startTransition(() => setErro(resultado.erro));
    });
  }

  return (
    <>
      <button onClick={salvar} disabled={pendente}>
        {pendente ? "Salvando…" : "Salvar"}
      </button>
      {erro && <p role="alert">{erro}</p>}
    </>
  );
}
```

Você não precisa mais de um `useState` só para o carregamento.

> [!atencao] Depois do await, abra outra transição
>
> Atualizações feitas **depois** de um `await` saem da transição. Por isso o segundo `startTransition`. É uma limitação conhecida, que o time do React pretende remover.

Se a Action lançar um erro, ele vai para o error boundary mais próximo. Erros esperados, como “e-mail já usado”, devolva como valor.

## Cuidados

> [!nao] Campo de texto em transição
>
> O valor de um input controlado precisa mudar na hora. Colocá-lo em uma transição trava a digitação. Para adiar só o resultado da busca, use `useDeferredValue`.

> [!nao] Respostas fora de ordem
>
> Duas chamadas seguidas podem responder trocadas, e a mais antiga vencer. O `useActionState` enfileira as chamadas e evita isso.
