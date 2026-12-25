## O objeto do evento

O React chama o manipulador passando um objeto com os detalhes do que aconteceu.

```tsx
import type { MouseEvent } from "react";

export function Exemplo() {
  function aoClicar(evento: MouseEvent<HTMLButtonElement>) {
    console.log(evento.type); // click
    console.log(evento.currentTarget); // o botão
    console.log(evento.clientX, evento.clientY); // posição do ponteiro
  }

  return (
    <button onClick={aoClicar}>
      <strong>Salvar</strong>
    </button>
  );
}
```

> [!atencao] target ou currentTarget?
>
> O `target` é onde o clique caiu, que aqui pode ser o `<strong>`. O `currentTarget` é o elemento que tem o manipulador, o `<button>`. Na dúvida, use o `currentTarget`.

## Como passar parâmetros

### Com uma função de seta

É a forma mais comum. A função de fora espera o clique e então chama a sua, com o argumento.

```tsx
function ListaDeTarefas({ tarefas, aoRemover }: ListaProps) {
  return (
    <ul>
      {tarefas.map((tarefa) => (
        <li key={tarefa.id}>
          {tarefa.texto}
          <button onClick={() => aoRemover(tarefa.id)}>Remover</button>
        </li>
      ))}
    </ul>
  );
}
```

Se precisar também do evento, repasse: `onClick={(evento) => aoRemover(tarefa.id, evento)}`.

### Lendo do próprio componente

Se o valor já está nas props ou no estado, não precisa de parâmetro. A função declarada dentro do componente enxerga tudo.

```tsx
function Produto({ id, nome, aoComprar }: ProdutoProps) {
  function aoClicar() {
    aoComprar(id); // o id vem das props
  }

  return <button onClick={aoClicar}>Comprar {nome}</button>;
}
```

### Com bind

Funciona, e o evento chega como último argumento. É mais comum em código antigo.

```tsx
<button onClick={aoRemover.bind(null, tarefa.id)}>Remover</button>
```

---

## A função criada a cada renderização pesa?

Não a ponto de se preocupar. Criar uma função é barato. Só faz diferença quando ela é passada a um componente com `memo`, assunto dos hooks avançados.

## Como nomear

| Onde | Padrão comum | Exemplo |
| --- | --- | --- |
| Prop que recebe a função | `on` + acontecimento | `onRemover` |
| Função que trata | `handle` + acontecimento | `handleRemover` |

Em português, muitos times usam `ao` nos dois casos, como nos exemplos daqui: `aoRemover`. Dê o nome pelo **que aconteceu** (`aoRemover`), e não pelo gesto (`aoClicarNoBotaoVermelho`).

## Eventos assíncronos

O manipulador pode ser `async`. O React não espera por ele nem captura os erros, então trate-os ali mesmo:

```tsx
async function aoSalvar() {
  setErro(null);
  setSalvando(true);
  try {
    await salvarPerfil(perfil);
  } catch {
    setErro("Não foi possível salvar. Tente de novo.");
  } finally {
    setSalvando(false);
  }
}
```
