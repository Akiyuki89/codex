## O que é?

> [!definicao]
>
> **Renderização condicional** é escolher o que aparece na tela de acordo com uma condição. No React, você usa o próprio JavaScript para isso.

## Quatro formas de fazer

### 1. Retorno antecipado

Ótimo quando só um dos casos pode acontecer. Cada situação é resolvida e sai do caminho.

```tsx
function Pedidos({ carregando, erro, pedidos }: PedidosProps) {
  if (carregando) return <Carregando />;
  if (erro) return <Erro mensagem={erro.message} />;

  return <ListaDePedidos pedidos={pedidos} />;
}
```

### 2. Ternário

Bom para duas opções simples.

```tsx
{logado ? <Painel /> : <Login />}
```

### 3. Operador &&

Bom para algo que aparece ou não aparece.

```tsx
{ehAdmin && <PainelDoAdmin />}
```

### 4. Retornar null

O componente existe, mas não mostra nada.

```tsx
function Aviso({ visivel }: { visivel: boolean }) {
  if (!visivel) return null;
  return <p role="status">Alterações salvas.</p>;
}
```

---

> [!atencao] Cuidado com o zero
>
> `{itens.length && <Lista />}` mostra um **0** na tela quando a lista está vazia. Escreva `{itens.length > 0 && <Lista />}`.

## Modele a tela com um estado só

Três booleanos separados permitem combinações que não deveriam existir, como “carregando” e “erro” ao mesmo tempo.

> [!nao] Combinações impossíveis
>
> `carregando`, `erro` e `sucesso`, cada um em um `useState`.

> [!sim] Um estado por vez
>
> Um único valor que diz em qual situação a tela está.

```tsx
type Tela =
  | { tipo: "carregando" }
  | { tipo: "erro"; mensagem: string }
  | { tipo: "pronto"; pedidos: string[] };

function Conteudo({ tela }: { tela: Tela }) {
  switch (tela.tipo) {
    case "carregando":
      return <p>Carregando...</p>;
    case "erro":
      return <p role="alert">{tela.mensagem}</p>;
    case "pronto":
      return <p>{tela.pedidos.length} pedidos</p>;
  }
}
```

O TypeScript ajuda: `tela.pedidos` só existe dentro do caso `"pronto"`.

## Qual escolher

| Situação | Use |
| --- | --- |
| Casos que se excluem, como carregando, erro e pronto | Retorno antecipado ou `switch` |
| Duas opções no meio do JSX | Ternário |
| Mostrar ou não mostrar | `&&` com um booleano de verdade |
| Ternário dentro de ternário | Extraia para um componente |

> [!atencao] Esconder não é o mesmo que proteger
>
> Não mostrar o painel do administrador é só aparência. O código dele continua no navegador, e a API precisa checar a permissão por conta própria.
