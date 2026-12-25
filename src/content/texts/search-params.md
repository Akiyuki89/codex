## O que são?

> [!definicao]
>
> **Search params** são os pares que vêm depois do `?` no endereço. Servem para o que é **opcional**: filtro, busca, ordenação e página.

```text
/produtos?busca=caneta&pagina=2
```

| | Parâmetro de rota | Search param |
| --- | --- | --- |
| Exemplo | `/produtos/42` | `/produtos?pagina=2` |
| Responde | **Qual** recurso | **Como** mostrar |
| Obrigatório | Sim | Não |

## Ler e alterar

O `useSearchParams` funciona como um `useState` guardado no endereço.

```tsx
import { useSearchParams } from "react-router";

export function Produtos() {
  const [params, setParams] = useSearchParams();

  const busca = params.get("busca") ?? "";
  const pagina = Math.max(1, Number(params.get("pagina")) || 1);

  function aoBuscar(texto: string) {
    setParams(
      (atuais) => {
        if (texto) atuais.set("busca", texto);
        else atuais.delete("busca");
        atuais.delete("pagina"); // busca nova começa na página 1
        return atuais;
      },
      { replace: true },
    );
  }

  return (
    <>
      <input
        aria-label="Buscar produto"
        value={busca}
        onChange={(evento) => aoBuscar(evento.target.value)}
      />
      <p>Página {pagina}</p>
    </>
  );
}
```

O `replace: true` evita que cada letra digitada vire uma entrada no histórico. Sem ele, seria preciso apertar Voltar cinco vezes para desfazer “caneta”.

> [!nao] Copiar para um useState
>
> Ler o parâmetro e guardá-lo em um estado, com um efeito para manter os dois iguais, cria **duas fontes da verdade**. O endereço já é o estado: leia direto dele.

## Tudo é texto e pode não existir

`params.get("pagina")` devolve um texto ou `null`. Alguém pode digitar `?pagina=abc`. Por isso, o exemplo converte e usa 1 quando o valor não serve.

- **Vários valores:** em `?cor=azul&cor=verde`, use `params.getAll("cor")`.
- **Acentos e espaços:** o `set` já codifica. Não monte o texto na mão.

> [!sim] Quando usar
>
> Pergunte: “se eu mandar este link para alguém, a pessoa deveria ver a mesma coisa?” Se sim, o lugar é o endereço.

> [!atencao] Nunca coloque segredos aqui
>
> Endereços ficam no histórico, nos logs do servidor e nas ferramentas de métricas. Nada de tokens, senhas ou dados pessoais.
