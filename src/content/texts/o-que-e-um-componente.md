## Definição

> [!definicao]
>
> Um **componente** é uma função JavaScript que **recebe dados** e **devolve a descrição de uma parte da tela**.

```tsx
interface UsuarioProps {
  nome: string;
  online: boolean;
}

function Usuario({ nome, online }: UsuarioProps) {
  return (
    <span>
      {nome}
      {online && " • online"}
    </span>
  );
}
```

O nome começa com **letra maiúscula**. É assim que o JSX separa o seu componente `<Usuario />` de uma tag comum como `<span>`.

## Do componente até a tela

O componente não desenha nada. Ele descreve a próxima versão da interface, e o React faz o resto.

```fluxo
Props e estado entram
O componente é executado
Ele devolve elementos React
O React compara com a versão anterior
O DOM recebe só o que mudou
```

> [!nao] “É uma função que retorna HTML”
>
> Quase todo mundo começa pensando assim, mas não é isso. O JSX vira **elementos React**, que são objetos JavaScript. O HTML da página só muda depois, quando o React aplica o resultado.

## Um componente não precisa de estado

Muitos componentes só recebem props e mostram algo. São os mais fáceis de entender e de testar:

```tsx
function Preco({ valor }: { valor: number }) {
  return <span>R$ {valor.toFixed(2)}</span>;
}
```

## Por que dividir em componentes

Reutilizar é o motivo mais lembrado, mas há outros:

- **Leitura:** a tela vira uma lista curta de nomes que fazem sentido.
- **Isolamento:** o comportamento de uma parte não se mistura com o das outras.
- **Teste:** dá para testar uma peça sem montar a página inteira.
- **Consistência:** todos os botões do sistema são o mesmo botão.

```tsx
function PaginaDePerfil() {
  return (
    <Pagina>
      <Cabecalho />
      <CartaoDePerfil />
      <ListaDeAtividades />
    </Pagina>
  );
}
```

## O que pertence a um componente

> [!sim] Fica dentro
>
> - A estrutura visual de uma parte da tela.
> - O estado e os eventos dessa parte.
> - A acessibilidade dela, como rótulos e foco.

> [!nao] Fica fora
>
> - Regras de negócio, que cabem em funções comuns.
> - Um componente que busca dados, valida, registra métricas e ainda desenha dez variações.

## A regra de ouro — a função precisa ser pura

Com as mesmas props e o mesmo estado, o componente deve devolver sempre a mesma coisa. O React pode executá-lo **mais de uma vez**, então ele não pode causar efeitos no meio do caminho.

Durante a renderização, não faça requisições, não crie temporizadores, não grave no `localStorage` e não altere variáveis de fora. O lugar disso é um **evento** ou um **efeito**.
