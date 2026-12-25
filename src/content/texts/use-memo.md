## O que é?

> [!definicao]
>
> O **`useMemo`** guarda o **resultado de um cálculo** e só refaz a conta quando uma das dependências muda.

```tsx
const visiveis = useMemo(
  () => filtrarProdutos(produtos, busca),
  [produtos, busca],
);
```

## Exemplo — filtrar uma lista grande

```tsx
function Catalogo({ produtos }: { produtos: Produto[] }) {
  const [busca, setBusca] = useState("");
  const [escuro, setEscuro] = useState(false);

  const visiveis = useMemo(() => {
    const termo = busca.toLowerCase();
    return produtos.filter((p) => p.nome.toLowerCase().includes(termo));
  }, [produtos, busca]);

  return (
    <div className={escuro ? "escuro" : "claro"}>
      <input
        aria-label="Buscar"
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
      />
      <button onClick={() => setEscuro(!escuro)}>Tema</button>
      <Lista itens={visiveis} />
    </div>
  );
}
```

Trocar o tema renderiza o componente, mas não refaz o filtro.

## Os dois motivos para usar

### O cálculo é caro

Milhares de itens, ordenações, textos longos. Somar dois números não conta.

### A referência importa

O resultado é uma lista ou um objeto que vai para um componente com `memo` ou para as dependências de um hook.

---

## Meça antes

```tsx
console.time("filtro");
const visiveis = filtrarProdutos(produtos, busca);
console.timeEnd("filtro");
```

Teste no build de produção e, de preferência, em um aparelho lento. Uma fração de milissegundo não justifica nada.

> [!nao] Memorizar tudo por garantia
>
> Cada `useMemo` ocupa memória, compara dependências a cada renderização e deixa o código mais difícil de ler. Se as dependências mudam sempre, ele só atrapalha.

> [!atencao] É uma otimização, não uma garantia
>
> O React pode descartar o valor guardado. O programa precisa funcionar **igual** sem o `useMemo`. Se algo tem de acontecer uma vez só, use ref ou estado.

## E o React Compiler?

Com ele ligado, essa memorização é feita no build, e você quase não escreve `useMemo`. Vale aprender para ler código existente e para os casos em que ele não atua.
