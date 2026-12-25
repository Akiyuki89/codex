> [!definicao]
>
> `<form>` reúne campos e **envia o que a pessoa preencheu** para um endereço. O navegador monta a requisição sozinho, sem JavaScript.

```html
<form action="/encomendas" method="post">
  <label for="nome">Seu nome</label>
  <input type="text" id="nome" name="nome">

  <label for="sabor">Sabor do bolo</label>
  <input type="text" id="sabor" name="sabor">

  <button>Encomendar</button>
</form>
```

- **`action`:** o endereço que recebe os dados. Sem ele, é a própria página.
- **`method`:** `get` ou `post`.
- **`name`:** o nome do dado. É a parte mais esquecida.

```animacao
campo-com-name
```

O servidor recebe pares de nome e valor:

```text
nome=Ana&sabor=Cenoura
```

## GET ou POST?

| | GET | POST |
| --- | --- | --- |
| Onde vão os dados | No endereço: `/busca?q=bolo` | No corpo da requisição |
| Use para | Buscar e filtrar | Criar, alterar, entrar na conta |
| Dá para salvar o link | Sim | Não |
| Ao recarregar | Repete a busca, sem risco | O navegador pergunta antes |

> [!nao] Senha por GET
>
> O endereço fica no histórico do navegador e nos registros do servidor. E o POST sozinho não esconde nada de quem intercepta a rede: isso é papel do **HTTPS**.

## Enviar arquivos

```html
<form action="/curriculos" method="post" enctype="multipart/form-data">
  <label for="arquivo">Currículo (PDF)</label>
  <input type="file" id="arquivo" name="arquivo" accept=".pdf">
  <button>Enviar</button>
</form>
```

Sem o `enctype`, só o **nome** do arquivo é enviado. O `accept` filtra a janela de escolha, mas não impede outro tipo: confira no servidor.

> [!sim] Prefira um formulário de verdade
>
> Mesmo que o JavaScript cuide do envio, mantenha o `<form>`. Ele traz de graça o envio com Enter, a validação e o preenchimento automático.
