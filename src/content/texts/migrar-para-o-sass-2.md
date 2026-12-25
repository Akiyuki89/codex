> [!analogia] A reforma com aviso no elevador
>
> O condomínio avisa por meses: "a porta dos fundos vai fechar". Quem leu já usa a da frente. Os avisos do Sass (*deprecation warnings*) são esse papel no elevador.

## O que mudou

| Antes | No Sass 2 | Use |
| --- | --- | --- |
| `$a / 2` | Vira texto | `math.div($a, 2)` ou `calc($a / 2)` |
| `darken($c, 10%)` | Vira texto | `color.adjust(...)` |
| `@elseif` | Vai para o CSS como está | `@else if` |
| `$a -$b` | Erro | `$a - $b` |
| `.a + ~ .b` | Erro | Um combinador só |
| `@import` | Funciona, com aviso | `@use` |
| `map-get(...)` | Funciona, com aviso | `map.get(...)` |
| `if($c, a, b)` | Funciona, com aviso | `if(sass($c): a; else: b)` |

O `@import` e as funções globais só saem na **versão 3**.

> [!atencao] As três primeiras não dão erro
>
> O Sass 2 compila `width: $a / 2` e gera `width: 100px / 2`. O navegador ignora a linha, e o estilo some em silêncio. Por isso o passo 1 abaixo é tão importante.

## O caminho

### 1. Veja os avisos

Suba para a última versão 1 e compile, tratando os avisos como erro:

```bash
npm install --save-dev sass@^1
npx sass --fatal-deprecation=dart-sass-2 src/main.scss dist/main.css
```

### 2. Rode o migrador

Com tudo salvo no Git:

```bash
npm install --save-dev sass-migrator
npx sass-migrator division --migrate-deps src/main.scss
npx sass-migrator color --migrate-deps src/main.scss
npx sass-migrator module --migrate-deps src/main.scss
npx sass-migrator if-function --migrate-deps src/main.scss
```

### 3. Compare o CSS

O melhor teste: o CSS de antes e o de depois devem ser iguais.

```bash
diff antes.css depois.css
```

### 4. Atualize

```bash
npm install --save-dev sass@latest
```

> [!dominio] O aviso vem de uma biblioteca?
>
> `--quiet-deps` esconde o que vem de `node_modules`. Atualize a biblioteca quando ela lançar a versão nova.

> [!nao] Ainda no `node-sass`?
>
> Ele parou em uma versão antiga da linguagem e não conhece `@use`. Troque o pacote por `sass` antes de tudo.
