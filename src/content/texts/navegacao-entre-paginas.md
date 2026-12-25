## O componente Link

> [!definicao]
>
> O **`Link`** cria um link que troca de tela **sem recarregar a página**. Na tela, ele é um `<a>` comum.

```tsx
import { Link, Route, Routes } from "react-router";

export function App() {
  return (
    <>
      <nav>
        <ul>
          <li><Link to="/">Início</Link></li>
          <li><Link to="/sobre">Sobre</Link></li>
          <li><Link to="/contato">Contato</Link></li>
        </ul>
      </nav>

      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/contato" element={<Contato />} />
      </Routes>
    </>
  );
}
```

O menu fica **fora** do `Routes`. Por isso, ele permanece na tela em todas as páginas.

## Link ou a?

| | `<Link to>` | `<a href>` |
| --- | --- | --- |
| Destino | Telas da sua aplicação | Outros sites, arquivos, `mailto:` |
| Recarrega a página | Não | Sim |
| Estado dos componentes que continuam na tela | Mantido | Perdido |

Usar `<a>` para uma tela interna funciona, mas baixa tudo de novo e apaga o estado.

## Caminho absoluto e relativo

```tsx
<Link to="/pedidos">Sempre vai para /pedidos</Link>
<Link to="novo">Relativo: em /pedidos, vai para /pedidos/novo</Link>
<Link to="..">Sobe um nível na árvore de rotas</Link>
```

> [!atencao] O .. não apaga um pedaço do endereço
>
> Ele sobe um nível **das rotas**. Se a rota é `path="pedidos/:id"`, um `..` nela sai dos dois pedaços de uma vez.

## Opções úteis

- **`replace`:** troca a entrada atual do histórico. O botão Voltar pula esta tela.
- **`state`:** envia dados junto com a navegação, sem aparecer no endereço.
- **`reloadDocument`:** força a página a recarregar.

> [!nao] Botão que navega
>
> `<button onClick={() => navigate("/sobre")}>` impede abrir em nova aba e copiar o endereço, e o leitor de tela não anuncia um link. Se leva a outra tela, use `Link` e estilize como botão.

## Dois cuidados

- **Rolagem:** ao trocar de tela, a posição da página continua a mesma. Nos modos Data e Framework, o componente `<ScrollRestoration />` resolve.
- **Leitores de tela:** sem recarregar, a mudança não é anunciada. Atualize o `<title>` em cada tela.
