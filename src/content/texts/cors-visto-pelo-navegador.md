> [!definicao]
>
> **CORS** é o conjunto de cabeçalhos com que um servidor diz **quais sites** podem ler as suas respostas. Sem eles, o navegador entrega o pedido, recebe a resposta e **não a mostra** ao seu código.

> [!analogia] O carteiro desconfiado
>
> Você escreve para um banco, e o banco responde. O carteiro olha o envelope: está escrito "**pode entregar a este endereço**"? Se não está, ele **não lhe entrega**, embora a carta exista. Brigar com o carteiro não adianta. Quem precisa escrever a autorização é o **banco**.

```animacao
carteiro-desconfiado-js
```

## O que é outra origem

| De `http://localhost:3000` para | Mesma origem? |
| --- | --- |
| `http://localhost:3000/api` | Sim |
| `http://localhost:4000/api` | Não: a porta mudou |
| `https://localhost:3000` | Não: o esquema mudou |
| `http://api.localhost:3000` | Não: o domínio mudou |

## Ver acontecer

A página está em `localhost:3000`, e a API, em `localhost:4876`. Uma rota tem a autorização; a outra, não.

```html pagina.html
<script type="module">
  for (const rota of ['liberada', 'sem-autorizacao']) {
    try {
      const r = await fetch(`http://localhost:4876/${rota}`)
      console.log(rota, '→', await r.text())
    } catch (erro) {
      console.log(rota, '→', erro.name, erro.message)
    }
  }
</script>
```

```text saída
liberada → uva, coco
o servidor recebeu: GET /liberada, GET /sem-autorizacao, OPTIONS /pedidos/1, DELETE /pedidos/1
sem-autorizacao → TypeError Failed to fetch
```

O servidor **recebeu** o pedido sem autorização. Quem barrou a leitura foi o navegador.

## O pedido que vai na frente

Antes de um `DELETE`, de um `PUT` ou de um POST com JSON, o navegador pergunta se pode: é o **preflight**, um pedido `OPTIONS`. Ele aparece na lista acima, antes do `DELETE`. Só se a resposta autorizar, o pedido de verdade sai.

```http resposta do servidor
Access-Control-Allow-Origin: https://loja.exemplo
Access-Control-Allow-Methods: GET, POST, DELETE
Access-Control-Allow-Headers: content-type
Access-Control-Max-Age: 600
```

## Como resolver

| Situação | Caminho |
| --- | --- |
| A API é sua | Libere a origem do seu site, **no servidor** |
| Em desenvolvimento | O proxy do Vite ou do framework: a página pede a si mesma |
| A API é de outra empresa e não libera | Peça pelo **seu** servidor: entre servidores não há CORS |
| Precisa mandar cookies | `credentials: 'include'`, e a origem **exata**, sem `*` |

> [!nao] Por que no Postman funciona?
>
> Porque ele não é um navegador. O CORS protege a **pessoa**: impede que um site qualquer use o navegador dela, já logado, para ler os dados de outro.

> [!atencao] mode no-cors não resolve
>
> Com `{ mode: 'no-cors' }` o erro some, e a resposta vem **vazia e ilegível**. E CORS não é segurança do servidor: um programa fora do navegador ignora tudo isso. Quem protege a API é a autenticação.
