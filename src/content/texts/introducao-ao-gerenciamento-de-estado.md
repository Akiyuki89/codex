## O que é?

> [!definicao]
>
> **Gerenciar estado** é decidir onde cada dado que muda vai morar, quem pode alterá-lo e quem precisa saber da mudança.

Antes de escolher uma biblioteca, descubra que tipo de estado você tem. Cada tipo já tem um lugar natural.

## Os tipos de estado

### Local

Só um componente usa: um menu aberto, uma aba escolhida. Fica no `useState`.

### Do servidor

Uma cópia de algo que mora no banco: produtos, pedidos, perfil. Fica em um cache, como o TanStack Query.

### Da URL

Filtros, página atual, busca. Fica no endereço, para o link poder ser compartilhado.

### De formulário

O que a pessoa está digitando. Fica no formulário ou em uma biblioteca como o React Hook Form.

### Global

Muitas telas distantes usam: tema, idioma, carrinho. Fica no contexto ou em uma store.

### Derivado

Dá para calcular a partir de outro. Não fica em lugar nenhum: calcule durante a renderização.

---

## Suba só o necessário

Quando dois componentes precisam do mesmo dado, mova o estado para o **pai comum mais próximo** e desça por props.

```tsx
function Loja() {
  const [filtro, setFiltro] = useState("");

  return (
    <>
      <Busca valor={filtro} aoMudar={setFiltro} />
      <Lista filtro={filtro} />
    </>
  );
}
```

O problema aparece quando o dado precisa atravessar vários componentes que nem o usam. Isso se chama **prop drilling**.

> [!analogia]
>
> É pedir para cinco pessoas passarem um bilhete adiante, sendo que só a última precisa ler. O contexto é o mural na parede: quem precisa, olha.

## A ordem das tentativas

```fluxo
Dá para calcular?: não guarde
Um componente usa?: useState
Poucos próximos?: suba para o pai
Vem do servidor?: cache de servidor
Muitos e distantes?: contexto ou store
```

> [!nao] Colocar tudo no global
>
> O estado global fica fácil de ler e difícil de entender: qualquer tela pode mudar qualquer coisa. Comece local e suba só quando precisar.
