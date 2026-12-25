## Um contexto por assunto

Sessão, tema e carrinho mudam em momentos diferentes e por motivos diferentes. Cada um no seu contexto.

```tsx App.tsx
export function App() {
  return (
    <SessaoProvider>
      <TemaProvider>
        <CarrinhoProvider>
          <Loja />
        </CarrinhoProvider>
      </TemaProvider>
    </SessaoProvider>
  );
}
```

```tsx Cabecalho.tsx
function Cabecalho() {
  const { usuario } = useSessao();
  const { tema } = useTema();

  return <header className={tema}>Olá, {usuario.nome}</header>;
}
```

Cada componente lê só o que precisa, e só renderiza quando aquilo muda.

## A ordem importa?

Só quando um provider **usa** outro. Se o carrinho precisa saber quem está logado, ele fica dentro da sessão:

```tsx
function CarrinhoProvider({ children }: { children: ReactNode }) {
  const { usuario } = useSessao(); // exige SessaoProvider acima
  // …
}
```

## Muitos providers

Quando a escada incomodar, junte-os em um componente. O comportamento é o mesmo, e a `App` fica limpa.

```tsx
export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessaoProvider>
      <TemaProvider>
        <CarrinhoProvider>{children}</CarrinhoProvider>
      </TemaProvider>
    </SessaoProvider>
  );
}
```

> [!nao] Resolver juntando os valores
>
> Trocar os três por um único contexto com tudo dentro acaba com a escada, mas liga os assuntos: mudar o tema renderiza quem lê o carrinho. Junte os **providers**, e não os **valores**.

> [!sim] Sinal de que passou do ponto
>
> Se você tem muitos contextos que mudam toda hora e se consultam entre si, uma store como o Redux Toolkit ou o Zustand resolve melhor.
