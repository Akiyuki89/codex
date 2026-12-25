> [!definicao]
>
> `<details>` mostra e esconde um conteúdo, **sem JavaScript**. O `<summary>` é o título clicável. Com o mesmo `name` em vários, só **um fica aberto por vez**.

```html-vivo
<details name="duvidas" open>
  <summary>Vocês entregam aos domingos?</summary>
  <p>Sim, das 8h às 12h.</p>
</details>

<details name="duvidas">
  <summary>Posso encomendar pelo telefone?</summary>
  <p>Pode. Ligue até um dia antes.</p>
</details>

<details name="duvidas">
  <summary>Têm opção sem glúten?</summary>
  <p>Às quintas e sextas.</p>
</details>
```

```css-vivo
details {
  margin-bottom: 8px;
  padding: 10px 14px;
  border: 1px solid #b9c3cf;
  border-radius: 8px;
}
summary { font-weight: 600; cursor: pointer; }
```

Clique em uma pergunta: a que estava aberta se fecha.

- **`open`:** começa aberto. O navegador põe e tira esse atributo conforme a pessoa clica.
- **`name`:** cria o grupo. Sem ele, cada item abre e fecha de forma independente.

## Quando usar cada um

> [!sim] Um por vez, com name
>
> Quando os itens são alternativas, e ver um dispensa os outros.

> [!nao] Um por vez em perguntas frequentes longas
>
> Quem quer comparar duas respostas fica irritado: abrir uma fecha a outra. Nesse caso, tire o `name`.

## Estilizar

```css
summary { list-style: none; }          /* tira a setinha */
details[open] summary { color: teal; }  /* só quando está aberto */
```

> [!atencao] Não esconda o essencial
>
> Muita gente não abre. Preço, prazo e avisos importantes ficam visíveis.

A busca da página, com Ctrl + F, encontra o texto escondido e abre o item em alguns navegadores, mas não em todos.

## Suporte

O `<details>` funciona em todos os navegadores desde 2020. O grupo com `name`, desde setembro de 2024. Nos mais antigos, os itens apenas deixam de fechar uns aos outros.
