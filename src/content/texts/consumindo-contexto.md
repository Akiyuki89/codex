## Três formas de ler

### Com useContext

A forma padrão nos componentes de função. É um hook: fica no topo do componente.

### Com use

A função `use(Contexto)` faz o mesmo e **pode** ficar dentro de um `if` ou de um laço.

### Com Consumer

A forma antiga, com uma função como filho. Você ainda vai encontrar em código legado.

### Em uma classe

A propriedade estática `contextType` liga a classe a um contexto.

---

## Com hooks

```tsx useContext
function Titulo() {
  const { tema } = useContext(TemaContexto);
  return <h1 className={tema}>Olá</h1>;
}
```

```tsx use
import { use } from "react";

function Aviso({ visivel }: { visivel: boolean }) {
  if (!visivel) return null;

  const { tema } = use(TemaContexto); // depois de um return: só o use permite
  return <p className={tema}>Aviso</p>;
}
```

## Sem hooks

```tsx Consumer
function Titulo() {
  return (
    <TemaContexto.Consumer>
      {({ tema }) => <h1 className={tema}>Olá</h1>}
    </TemaContexto.Consumer>
  );
}
```

```tsx Classe
class Titulo extends Component {
  static contextType = TemaContexto;
  declare context: ContextType<typeof TemaContexto>;

  render() {
    return <h1 className={this.context.tema}>Olá</h1>;
  }
}
```

O `contextType` aceita **um** contexto. Para ler vários em uma classe, use um `Consumer` dentro do outro.

## Qual provider responde?

Vale sempre o **mais próximo acima**. Dá para sobrepor um valor em uma parte da tela:

```tsx
<TemaContexto value={{ tema: "claro" }}>
  <Pagina />

  <TemaContexto value={{ tema: "escuro" }}>
    <Rodape /> {/* lê "escuro" */}
  </TemaContexto>
</TemaContexto>
```

> [!atencao] O provider não vale para quem o desenha
>
> Um componente não lê o provider que ele mesmo devolve no JSX. O provider precisa estar **acima** dele na árvore.
