> [!definicao]
>
> **Codificar** é reescrever um dado com outros símbolos, para que ele caiba em um lugar sem causar confusão. Não há segredo nem senha: quem conhece a tabela desfaz. **Cifrar** é outra coisa, e exige uma chave.

> [!analogia] O bilhete em código Morse
>
> “SOS” em Morse vira `... --- ...`. Quem não conhece acha que é segredo, mas a tabela está em qualquer livro. O Morse existe porque o **fio** só levava pulsos curtos e longos. Cada caminho aceita os seus sinais. E, se na sua mensagem houver algo que o operador entende como **comando**, por exemplo “fim da transmissão”, é preciso avisar: “isto é **texto**, não é ordem”.

```animacao
bilhete-em-morse-cy
```

## Três tabelas que você vai ver todo dia

| Codificação | Para quê | “pão & queijo” vira |
| --- | --- | --- |
| URL | Caber em um endereço | `p%C3%A3o%20%26%20queijo` |
| Base64 | Levar qualquer byte como texto | `cMOjbyAmIHF1ZWlqbw==` |
| HTML | Mostrar sinais sem virar marcação | `pão &amp; queijo` |

Na URL, `%` e dois dígitos são um **byte**. O `ã` ocupa dois, por isso `%C3%A3`. Em formulários, o espaço costuma virar `+`.

## Base64 não guarda segredo

```bash
printf 'ana:segredo' | base64
printf 'YW5hOnNlZ3JlZG8=' | base64 -d
```

```text
YW5hOnNlZ3JlZG8=
ana:segredo
```

Esse é o formato do cabeçalho `Authorization: Basic`. Quem lê o pedido lê a senha. Só o [TLS](/conceitos/https-e-tls) protege. O mesmo vale para o conteúdo de um [JWT](/conceitos/jwt-usos-e-cuidados) e para um Secret do Kubernetes.

## A falha: o texto que virou página

**Modelo mental.** O HTML mistura **texto** e **ordens** no mesmo papel. O sinal `<` começa uma ordem. Se o programa cola na página o que uma pessoa escreveu, o navegador não sabe quem escreveu o quê. O nome é **XSS**, *Cross-Site Scripting*.

Publicamos no mural um recado inofensivo, com uma marca de negrito: `Prova <b>amanhã</b>`. O Chromium 161 mostrou:

```text
/mural-errado    Prova amanhã            com “amanhã” em negrito
/mural           Prova <b>amanhã</b>     exatamente como foi escrito
```

Na primeira página, o recado **mandou** no navegador. Era só um negrito. Se um recado consegue mudar a página, também poderia trazer um script, que rodaria com a conta de **quem lê**.

**Impacto.** Agir em nome de quem está logado, ler o que ele vê, trocar o formulário de login.

**Como aparece.** Sinais como `%3C` em campos de nome ou busca, nos logs. Regras de XSS no [WAF](/conceitos/proxy-proxy-reverso-e-waf). Relatórios de [CSP](/conceitos/cabecalhos-de-seguranca) sobre scripts que você não escreveu.

**Como corrigir.** Codifique **na hora de mostrar**:

```js
const escapa = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
```

```text
Prova &lt;b&gt;amanhã&lt;/b&gt;
```

## Cada lugar pede a sua

| Onde o texto entra | O que usar |
| --- | --- |
| Entre tags | Escape de HTML, ou `textContent` no JavaScript |
| Em um atributo | Escape de HTML, sempre **entre aspas** |
| Em um pedaço de URL | `encodeURIComponent` |
| Em um link inteiro (`href`) | Aceitar só `https:` e `mailto:` |
| Dentro de um `<script>` | Não coloque: passe por um atributo `data-` |

React, Vue e Angular escapam sozinhos o texto comum. O perigo mora nas saídas de emergência, como `dangerouslySetInnerHTML`, `v-html` e `innerHTML`. Procure por elas no código. Quando a pessoa **precisa** formatar o texto, passe o HTML por uma biblioteca de limpeza, como o DOMPurify.

- [ ] O texto é guardado como veio e codificado na saída
- [ ] Toda saída de emergência tem um motivo escrito
- [ ] A sessão usa `HttpOnly`, e o site tem CSP

> [!nao] Tirar a palavra “script” e achar que resolveu
>
> Há muitas formas de escrever a mesma ordem, e uma lista de proibidos sempre esquece alguma. Além disso, ela estraga texto honesto, como o de uma aula de HTML.

> [!atencao] Decodifique uma vez só
>
> `100%25` vira `100%`. Se outra parte do sistema decodifica de novo, um valor que passou na conferência pode virar outra coisa depois dela. Decodifique no começo, confira o resultado e não mexa mais. No log, um `%25` seguido de dois dígitos sugere codificação dupla e merece atenção.
