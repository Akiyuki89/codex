## Quem lê é atualizado sozinho

Quando o `value` do provider muda, o React renderiza de novo **todos os componentes que leem** aquele contexto. Você não precisa escutar nada.

```tsx
function Saudacao() {
  const { usuario } = useSessao();
  return <p>Olá, {usuario.nome}</p>; // sempre o nome atual
}
```

> [!nao] Não copie para um estado
>
> Guardar o valor do contexto em um `useState` e sincronizar com `useEffect` cria duas versões do mesmo dado, e uma renderização a mais. Leia direto.

## Quando usar um efeito

Use `useEffect` só para avisar algo **fora do React** sobre a mudança, como o título da aba, um mapa ou o armazenamento do navegador.

```tsx
function SalvarTema() {
  const { tema } = useTema();

  useEffect(() => {
    localStorage.setItem("tema", tema);
  }, [tema]);

  return null;
}
```

## Renderizações demais

O React compara o `value` com `Object.is`. Um objeto escrito direto no JSX é **novo a cada renderização** do provider:

```tsx Objeto novo sempre
<SessaoContexto value={{ usuario, sair }}>{children}</SessaoContexto>
```

```tsx Objeto memorizado
const sair = useCallback(() => setUsuario(null), []);
const valor = useMemo(() => ({ usuario, sair }), [usuario, sair]);

<SessaoContexto value={valor}>{children}</SessaoContexto>
```

Isso só pesa quando o **provider** renderiza sem que o valor tenha mudado, por exemplo porque o pai dele renderizou. Com o React Compiler ligado, essa memorização é automática.

> [!atencao] memo não segura o contexto
>
> Um componente com `memo` ainda renderiza quando o contexto que ele lê muda. E o contexto não tem seleção: ler só `usuario.nome` não evita a renderização quando outro campo muda.

## Separe o valor das ações

Quem só dispara ações não precisa renderizar quando o valor muda. Dois contextos resolvem:

```tsx
<TarefasContexto value={tarefas}>
  <TarefasDispatchContexto value={dispatch}>
    {children}
  </TarefasDispatchContexto>
</TarefasContexto>
```

O `dispatch` do `useReducer` é sempre o mesmo. Um botão que só usa ele fica parado enquanto a lista muda.
