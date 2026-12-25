## O problema

Em um menu, a pessoa precisa saber **onde está**. O `NavLink` faz isso.

> [!definicao]
>
> O **`NavLink`** é um `Link` que sabe se o endereço dele é o atual.

## O jeito mais simples

Ele coloca sozinho a classe `active` no link da página aberta. Basta estilizar:

```tsx
import { NavLink } from "react-router";

export function Menu() {
  return (
    <nav className="menu">
      <NavLink to="/" end>Início</NavLink>
      <NavLink to="/produtos">Produtos</NavLink>
      <NavLink to="/contato">Contato</NavLink>
    </nav>
  );
}
```

```css
.menu a.active {
  font-weight: 700;
  border-bottom: 2px solid currentColor;
}
```

Ele também acrescenta `aria-current="page"`, e o leitor de tela anuncia a página atual.

## Escolhendo a classe

`className` e `style` aceitam uma função. É útil com Tailwind ou CSS Modules:

```tsx
<NavLink
  to="/produtos"
  className={({ isActive }) => (isActive ? "link link-atual" : "link")}
>
  Produtos
</NavLink>
```

> [!atencao] activeClassName não existe mais
>
> Exemplos da versão 5 usam `activeClassName="active"`. Essa prop foi removida na versão 6. Use a classe `active`, que já vem pronta, ou a função.

## Para que serve o end

Por padrão, o link também fica ativo nas páginas **de dentro**. Em `/produtos/42`, o link `/produtos` continua marcado, o que costuma ser bom.

Com `end`, ele só fica ativo no endereço **exato**.

| Endereço atual | `to="/produtos"` | `to="/produtos" end` |
| --- | --- | --- |
| `/produtos` | Ativo | Ativo |
| `/produtos/42` | Ativo | Inativo |

A raiz é um caso à parte: `to="/"` só fica ativo em `/`, mesmo sem o `end`. Escrevê-lo não faz mal e deixa a intenção clara.

> [!nao] Só a cor não basta
>
> Quem não distingue cores não percebe a diferença. Use também negrito, sublinhado ou uma borda.
