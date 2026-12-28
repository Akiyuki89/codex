> [!definicao]
>
> Um formulário **acessível** responde a três perguntas de qualquer pessoa: o que devo escrever aqui, o que deu errado e onde. Quem enxerga percebe pela cor. Quem escuta precisa que o HTML diga.

> [!analogia] O professor e o caderno
>
> Um professor devolve a prova com um X vermelho na capa. Outro escreve: **“questão 3: faltou a unidade”**, e o aluno abre direto na página certa, com a resposta dele ainda lá. O primeiro aponta um erro. O segundo ajuda a consertar.

```animacao
caderno-corrigido-html
```

## O molde

```html moldes/partes/comentar.html
<form class="comentar" method="post" action="/noticia/{{slug}}/comentarios" novalidate>
  <h3>Deixe seu comentário</h3>
  {{#temErros}}
  <div class="resumo-erros" role="alert" tabindex="-1" autofocus>
    <p><strong>O comentário não foi enviado.</strong></p>
    <ul>
      {{#erros}}<li><a href="#{{campo}}">{{texto}}</a></li>{{/erros}}
    </ul>
  </div>
  {{/temErros}}

  <p>
    <label for="nome">Seu nome</label>
    <input id="nome" name="nome" value="{{nome}}" autocomplete="name" required maxlength="60"
      {{#erroNome}}aria-invalid="true" aria-describedby="nome-erro"{{/erroNome}}>
    {{#erroNome}}<span class="erro" id="nome-erro">{{.}}</span>{{/erroNome}}
  </p>
  <p>
    <label for="mensagem">Comentário</label>
    <span class="dica" id="mensagem-dica">De 10 a 500 letras. Não publique telefone nem endereço.</span>
    <textarea id="mensagem" name="mensagem" rows="5" required minlength="10" maxlength="500"
      aria-describedby="mensagem-dica {{#erroMensagem}}mensagem-erro{{/erroMensagem}}"
      {{#erroMensagem}}aria-invalid="true"{{/erroMensagem}}>{{mensagem}}</textarea>
    {{#erroMensagem}}<span class="erro" id="mensagem-erro">{{.}}</span>{{/erroMensagem}}
  </p>
  <p hidden>
    <label for="site">Deixe este campo vazio</label>
    <input id="site" name="site" autocomplete="off" tabindex="-1">
  </p>
  <button type="submit">Publicar comentário</button>
</form>
```

Acompanhe o que acontece quando a mensagem é curta demais:

**Um envio com erro**

```fluxo
O servidor confere e responde 422, com a mesma página
O título da aba começa com "Erro:"
O foco cai no resumo, por causa do autofocus
Cada item do resumo é um link para o campo
O campo traz aria-invalid e aponta para a explicação
O nome e o texto digitados continuam lá
```

- **`<label for>`** dá nome ao campo. Tocar no rótulo também foca o campo, o que ajuda dedos grandes e telas pequenas.
- **`aria-describedby`** liga o campo à dica e ao erro. O leitor de tela diz: “Comentário, inválido, De 10 a 500 letras… Escreva um comentário com pelo menos 10 letras”.
- **Placeholder não é rótulo.** Ele some quando a pessoa começa a digitar, justo quando ela precisa lembrar.
- **`autocomplete="name"`** deixa o navegador preencher. Para quem tem dificuldade de digitar, são muitas teclas a menos.

`novalidate` desliga os balões do próprio navegador. Eles mostram um erro por vez, somem em segundos e têm um texto que não escolhemos. As regras continuam escritas no HTML, para o leitor de tela saber que o campo é obrigatório, e quem confere é o servidor.

## Quem manda é o servidor

```js src/regras/comentario.js
const semEspaco = (v) => String(v ?? '').trim()

/** Confere de novo o que o navegador deveria ter conferido. Quem manda é esta função. */
export function lerComentario(campos) {
  const nome = semEspaco(campos.nome)
  const mensagem = semEspaco(campos.mensagem)
  const erros = {}
  if (!nome) erros.nome = 'Escreva seu nome.'
  else if (nome.length > 60) erros.nome = 'O nome pode ter até 60 letras.'
  if (mensagem.length < 10) erros.mensagem = 'Escreva um comentário com pelo menos 10 letras.'
  else if (mensagem.length > 500) erros.mensagem = `Encurte para 500 letras. Agora são ${mensagem.length}.`
  const robo = semEspaco(campos.site) !== '' // o campo escondido só é preenchido por programa
  return { valor: { nome, mensagem }, erros, robo, ok: Object.keys(erros).length === 0 }
}
```

Qualquer pessoa pode enviar um pedido sem passar pela página. Conferir no navegador é **gentileza**. Conferir no servidor é **segurança**.

O campo `site` está escondido com `hidden`. Gente não o vê; muitos robôs preenchem tudo o que encontram. Se ele vier preenchido, fingimos que deu certo e não guardamos nada.

## Guardar

```js src/infra/comentarios-em-arquivo.js
import { appendFileSync, existsSync, readFileSync } from 'node:fs'

/** Uma linha por comentário. Só acrescenta, então uma queda não estraga o que já estava lá. */
export function comentariosEmArquivo(caminho) {
  const porNoticia = new Map()
  const lembrar = ({ slug, ...comentario }) => porNoticia.set(slug, [...(porNoticia.get(slug) ?? []), comentario])
  if (existsSync(caminho)) {
    for (const linha of readFileSync(caminho, 'utf8').split('\n')) if (linha) lembrar(JSON.parse(linha))
  }
  return {
    de: (slug) => porNoticia.get(slug) ?? [],
    guardar(slug, comentario) {
      appendFileSync(caminho, `${JSON.stringify({ slug, ...comentario })}\n`)
      lembrar({ slug, ...comentario })
    },
  }
}
```

É a porta `comentarios` do portal, com a ferramenta mais simples possível: um arquivo que só cresce.

## Depois de publicar

Quando dá certo, a resposta não é uma página. É um **303**: “seu comentário está lá, vá buscar”. O navegador faz um pedido novo, agora de leitura. Se a pessoa recarregar, repete a leitura, e não o envio. Esse vaivém se chama *Post/Redirect/Get*.

## O comentário malvado

Alguém publica isto:

```html
<img src=x onerror="document.title=1"> {{estilo}}
```

O molde escreve com duas chaves, então o sinal `<` vira `&lt;`. Os leitores veem o texto, letra por letra, e nada é executado. Há um teste que confere exatamente este comentário.

> [!nao] “Dados inválidos”
>
> A pessoa não sabe qual dado, nem por quê. Escreva o conserto: “Encurte para 500 letras. Agora são 612”. Se a mensagem não diz o que fazer, ela é só uma bronca.

> [!atencao] O que ainda falta para o mundo real
>
> O campo escondido barra robôs bobos. Os espertos pedem limite de envios por pessoa e uma fila de moderação. E, se houvesse login, o formulário precisaria de proteção contra envio forjado por outro site.
