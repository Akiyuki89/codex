> [!definicao]
>
> O arquivo está no repositório, e o painel age como se não existisse. O scanner aplica uma **série de peneiras** antes de ler, e cada uma pode tê-lo segurado. Ele conta no log **quantos** ficaram em cada peneira.

> [!analogia] A lista de convidados
>
> O primo não entrou na festa. Ou o nome **não estava na lista**, ou estava na lista dos **barrados**, ou ele foi para a **festa das crianças**, no salão ao lado. O porteiro sabe qual. É só perguntar a ele, e não ao primo.

```animacao
lista-de-convidados-sonar
```

## As cinco peneiras

**Nesta ordem**

```fluxo
sonar.sources: está na pasta certa?
.gitignore: o Git ignora este arquivo?
sonar.exclusions e inclusions: alguma regra barrou?
sonar.tests: foi contado como teste?
Linguagem: existe analisador para ela nesta edição?
```

## Pergunte ao porteiro

Um projeto com quatro arquivos, e só um no painel:

```arvore
projeto
  src
    um.js
    gerado
      dois.js
    rascunho (está no .gitignore)
      tres.js
  lib
    quatro.js
```

```bash
npx @sonar/scan -Dsonar.sources=src -Dsonar.exclusions='src/gerado/*.js'
```

```text as linhas que interessam
INFO  1 file ignored because of inclusion/exclusion patterns
INFO  1 file ignored because of scm ignore settings
INFO  1 file indexed (done) | time=9ms

no painel:
src/um.js
```

`dois.js` foi barrado pela exclusão. `tres.js`, pelo Git. E `quatro.js` nem aparece na conta: está fora de `src`, e o scanner nunca passou por lá.

## Descubra qual

```ramos
O arquivo sumiu
O log diz "0 files indexed" -> sonar.sources aponta para o lugar errado
Está no .gitignore, e deveria ser lido -> sonar.scm.exclusions.disabled=true
É .vue, .rb, .rs ou .scala -> Veja se a linguagem existe na sua versão
Está na aba de testes -> Casou com sonar.tests ou test.inclusions
Aparece, com zero linhas -> Está vazio, ou só tem comentários
Passa de 20 MB -> Há um limite de tamanho: provavelmente é gerado
```

Na edição gratuita, **Ruby, Rust e Scala** saíram na versão 26.11. Quem atualizou viu os arquivos sumirem sem ter mudado nada.

## Veja um por um

```bash
npx @sonar/scan -X | grep -E "indexed|excluded"
```

Com o [modo debug](/conceitos/modo-debug-do-scanner), cada arquivo ganha a sua linha.

> [!nao] Pasta errada no monorepo
>
> O scanner parte da pasta onde você o chamou. Chamado de dentro de `apps/site`, ele não enxerga `packages`. Use `sonar.projectBaseDir` quando precisar.

> [!atencao] Pergunte ao porteiro
>
> Lista, barrados ou salão ao lado. O log conta, e os números têm que somar.
