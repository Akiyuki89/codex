> [!definicao]
>
> **Transpilar** é traduzir código novo para um jeito mais antigo de escrever a mesma coisa. **Alvo** (*target*) é até onde voltar. **Browserslist** é um arquivo em que você lista os navegadores atendidos, e as ferramentas calculam o alvo.

> [!analogia] O intérprete da vovó
>
> Você fala com gírias novas. A vovó não entende "deu ruim". O intérprete troca por "**não deu certo**": mesma ideia, palavras que ela conhece. Mas, se você falar de um **aparelho que ela não tem em casa**, não adianta trocar a palavra. Alguém precisa levar o aparelho. Isso é o polyfill.

```animacao
interprete-da-vovo-js
```

## Ver a tradução

```js app.js
const cliente = { nome: 'Léo', endereco: null }

cliente.apelido ??= cliente.nome
console.log(cliente.endereco?.rua ?? 'sem rua')
```

Para quem entende até 2019:

```bash
esbuild app.js --target=es2019
```

```text saída
var _a, _b, _c;
const cliente = { nome: "L\xE9o", endereco: null };
(_a = cliente.apelido) != null ? _a : cliente.apelido = cliente.nome;
console.log((_c = (_b = cliente.endereco) == null ? void 0 : _b.rua) != null ? _c : "sem rua");
```

Para quem entende até 2022, nada precisa mudar:

```bash
esbuild app.js --target=es2022
```

```text saída
const cliente = { nome: "L\xE9o", endereco: null };
cliente.apelido ??= cliente.nome;
console.log(cliente.endereco?.rua ?? "sem rua");
```

(O `\xE9` é a letra é, escrita em código: o esbuild faz isso para o arquivo não depender de acentos.)

Quanto **mais antigo** o alvo, mais código extra todo mundo baixa, inclusive quem não precisava.

## Sintaxe e função são coisas diferentes

```js funcao.js
const ultimo = [1, 2, 3].at(-1)
```

```bash
esbuild funcao.js --target=es2019
```

```text saída
const ultimo = [1, 2, 3].at(-1);
```

O `.at(-1)` passou **intacto**. Ele não é um jeito de escrever: é uma função que precisa existir no navegador. Em um navegador sem ela, o código quebra.

| Falta | Exemplo | Quem resolve |
| --- | --- | --- |
| Sintaxe | `?.`, `??=`, classes | Transpilador |
| Função | `.at()`, `Object.groupBy` | Polyfill |
| Recurso do navegador | Câmera, notificações | Ninguém: ofereça outro caminho |

## A lista de navegadores

No `package.json`:

```json
{
  "browserslist": ["baseline widely available"]
}
```

Ou com mais detalhe: `"> 0.5%, last 2 versions, not dead"`. O Babel, o Autoprefixer e outras ferramentas leem a mesma lista. O Vite e o esbuild usam o próprio campo `target`.

## Quem traduz hoje

| Ferramenta | Característica |
| --- | --- |
| **Babel** | O mais flexível, com plugins para tudo, e mais lento |
| **esbuild** e **SWC** | Muito rápidos, escritos em Go e Rust |
| **TypeScript** | Traduz e confere os tipos |

Em um projeto novo com Vite, a tradução já vem pronta. Você só encontra o Babel de frente em projetos antigos ou quando um plugin dele é necessário.

> [!nao] Ainda preciso de ES5?
>
> Quase nunca. Todos os navegadores atuais entendem bem mais do que isso. Só volte tanto se a sua medição mostrar visitantes reais com aparelhos muito velhos.

> [!atencao] Traduzir esconde a sintaxe, não o defeito
>
> Se algo funciona no seu navegador e falha no de um cliente, olhe o erro no aparelho dele. "Unexpected token" é sintaxe: ajuste o alvo. "x is not a function" é função que falta: ponha o polyfill.
