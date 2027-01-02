> [!definicao]
>
> **Build** é transformar o código em algo que roda: instalar dependências, testar, empacotar. O **CodeBuild** faz isso em uma máquina temporária da AWS. Ela nasce, segue o roteiro do arquivo `buildspec.yml`, entrega o resultado e desaparece.

> [!analogia] A cozinha de aluguel
>
> Você aluga uma cozinha por hora. Ela chega **limpa**, com os equipamentos que você pediu. Segue-se a receita, tira-se o bolo, e a cozinha é lavada. Ninguém encontra a farinha de ontem. E quem esquece algo na receita descobre na hora, porque nada ficou "já pronto" de antes.

```animacao
cozinha-de-aluguel-aws
```

## O arquivo

```yaml buildspec.yml
version: 0.2
env:
  shell: bash
  variables:
    NODE_ENV: test
  secrets-manager:
    TOKEN_PACOTES: quitanda/pacotes:token
phases:
  install:
    runtime-versions: { nodejs: 22 }
    commands:
      - npm ci
  build:
    commands:
      - npm test
      - npm run build
  post_build:
    commands:
      - echo "versão ${CODEBUILD_RESOLVED_SOURCE_VERSION:0:7}"
artifacts:
  base-directory: saida
  files: ["**/*"]
reports:
  testes: { files: ["resultado.xml"], file-format: JUNITXML }
cache:
  paths: ["/root/.npm/**/*"]
```

| Fase | Se falhar |
|---|---|
| `install`, `pre_build` | o build termina ali |
| `build` | **ainda roda** o `post_build`, e depois falha |
| `post_build` | o build falha |

A segunda linha pega muita gente. Se o `post_build` envia a imagem para produção, ele roda **mesmo com teste quebrado**. A variável `CODEBUILD_BUILD_SUCCEEDING` diz se a fase anterior deu certo.

## Vendo a armadilha

Um executor pequeno, que segue a mesma ordem de fases no computador:

```bash
echo "sem conferir:"
python3 executor.py 'echo PUBLICANDO EM PRODUÇÃO'
echo "conferindo:"
python3 executor.py 'if [ "$CODEBUILD_BUILD_SUCCEEDING" = 1 ]; then echo PUBLICANDO; else echo "nada a publicar"; fi'
```

```text imitação local da ordem das fases
sem conferir:
  [install] instalando
  [build] testando
  [build] 1 teste falhou
  [post_build] PUBLICANDO EM PRODUÇÃO
  resultado: FAILED
conferindo:
  [install] instalando
  [build] testando
  [build] 1 teste falhou
  [post_build] nada a publicar
  resultado: FAILED
```

Nos dois casos o resultado final é "falhou". No primeiro, o estrago já estava feito. O melhor desenho é não publicar no build: ele só **entrega o pacote**, e outra etapa publica.

## Quanto custa

```text 600 builds por mês, de 4 minutos, na menor máquina ARM
CodeBuild, ARM pequeno  2.400 minutos  US$     12,60
----------------------------------------------------
Total do mês                           US$     12,60
```

Preço de São Paulo, em janeiro de 2027. Há cem minutos grátis por mês. Se o seu build é curto e não usa Docker, existe também a versão que roda sobre Lambda, cobrada por segundo, que liga bem mais rápido.

## Ficar mais rápido

- **Cache das dependências**, no S3 ou local.
- **Cache das camadas da imagem**, guardado no ECR.
- **Máquina maior**: um build de 10 minutos que cai para 4 no dobro do preço por minuto sai mais barato, e as pessoas esperam menos.
- **Capacidade reservada**, se há fila o dia inteiro.

## Quando faz sentido

```ramos
Onde está o seu código?
GitHub, com builds comuns -> GitHub Actions resolve, com menos peças
GitHub, mas o build precisa alcançar um banco privado -> CodeBuild como executor do GitHub Actions
Tudo na AWS, com CodePipeline -> CodeBuild
Build de ARM, grande ou muito pesado -> compare os preços por minuto
```

A segunda linha junta os dois: o fluxo continua no GitHub, com `runs-on: codebuild-<projeto>-…`, e a máquina é sua, dentro da VPC.

> [!atencao] O papel do build é um alvo
>
> O build executa código de dezenas de bibliotecas de terceiros. Se o papel dele pode publicar em produção e ler todos os segredos, uma biblioteca comprometida também pode. Dê a ele só o necessário para construir, e deixe a publicação para outro papel.
