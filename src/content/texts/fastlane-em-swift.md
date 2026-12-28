> [!definicao]
>
> O **fastlane** é uma ferramenta de código aberto, escrita em Ruby, que automatiza a publicação de aplicativos. Cada tarefa (testar, montar, assinar, enviar) é uma **ação** pronta. Você as põe em ordem numa receita, a ***lane*** (“faixa”), e roda tudo com um comando.

> [!analogia] A caixinha de música
>
> Quem gira a manivela não sabe tocar. Dentro há um **cilindro com pinos**, cada pino no seu lugar, e a música sai igual sempre: mesmas notas, mesma ordem. Difícil foi colocar os pinos, **uma vez**. Quer outra música? Troca-se o cilindro. O Fastfile é o cilindro. O comando no terminal é a manivela.

```animacao
caixinha-de-musica-sw
```

## O que ele tira das suas mãos

Publicar à mão tem uns vinte cliques: trocar o scheme, aumentar o build, *Archive*, esperar, *Distribute*, esperar, escolher o grupo, colar as notas. Num dia comum, dá certo. Na sexta, com um defeito no ar, alguém esquece o terceiro.

## Instalar com a versão travada

Hoje ele pede o Xcode 16 ou mais novo e o Ruby 3.3 ou mais novo, com preferência pelo 3.4. O jeito recomendado é pelo **Bundler**, com um `Gemfile` na raiz do projeto:

```text Gemfile
source "https://rubygems.org"
gem "fastlane"
```

```bash
bundle install
bundle exec fastlane init
```

O `Gemfile.lock` vai para o Git: ele faz o time e o servidor usarem **a mesma versão**. E o `bundle exec` na frente garante que é ela que roda.

## O Fastfile

```arvore
MinhaHorta/
├── Gemfile
├── Gemfile.lock
├── fastlane/
│   ├── Appfile  # identificador e time
│   ├── Fastfile  # as receitas
│   ├── Matchfile  # onde fica o cofre
│   └── metadata/  # a ficha da loja, em texto
│       └── pt-BR/
│           ├── description.txt
│           └── release_notes.txt
└── MinhaHorta.xcodeproj
```

```text fastlane/Fastfile
default_platform(:ios)

platform :ios do
  before_all do
    setup_ci if ENV["CI"]
  end

  desc "Roda o plano rápido"
  lane :testes do
    run_tests(scheme: "MinhaHorta", testplan: "Rapido")
  end

  desc "Manda um build para o TestFlight"
  lane :beta do
    chave = app_store_connect_api_key(
      key_id: ENV.fetch("ASC_KEY_ID"),
      issuer_id: ENV.fetch("ASC_ISSUER_ID"),
      key_filepath: ENV.fetch("ASC_KEY_PATH")
    )
    testes
    match(type: "appstore", readonly: true, api_key: chave)
    numero = latest_testflight_build_number(api_key: chave) + 1
    build_app(
      scheme: "MinhaHorta",
      xcargs: "CURRENT_PROJECT_VERSION=#{numero}"
    )
    upload_to_testflight(
      api_key: chave,
      changelog: File.read("metadata/pt-BR/release_notes.txt")
    )
  end

  error do |lane, erro|
    puts "A receita #{lane} parou: #{erro.message}"
  end
end
```

O Fastfile é escrito em Ruby, mas quase tudo é “nome da ação e opções”. A partir daí, a manivela é uma linha:

```bash
bundle exec fastlane beta
```

Leia a receita `beta` como uma lista: pega a chave, testa, busca a assinatura, descobre o próximo número, monta, envia. **Se um passo falha, os seguintes não rodam.**

## As ações mais usadas

| Ação | Nome antigo | Faz |
| --- | --- | --- |
| `run_tests` | `scan` | Roda os testes de um plano |
| `build_app` | `gym` | Monta e exporta o arquivo |
| `sync_code_signing` | `match` | Certificados e perfis do cofre |
| `upload_to_testflight` | `pilot` | Envia e distribui o build |
| `upload_to_app_store` | `deliver` | Ficha, imagens e envio para a revisão |
| `capture_screenshots` | `snapshot` | Fotografa as telas em vários idiomas |

Os dois nomes valem. Os antigos ainda são os mais comuns em artigos e projetos.

## A chave, e não a senha

O fastlane pode entrar com o seu usuário e senha. No servidor, isso trava no código de verificação em dois passos. Use uma **chave da API do App Store Connect**: em *Users and Access > Integrations*, crie uma *Team Key* com o menor papel que resolva. O arquivo `.p8` só pode ser baixado **uma vez**.

Três valores acompanham a chave: o arquivo, o `key_id` e o `issuer_id`. No servidor, os três são segredos. O `ENV.fetch`, no lugar de `ENV[...]`, faz a receita parar na hora se um deles faltar, e não dez minutos depois.

## O match

Cada pessoa do time com o seu certificado de distribuição dá confusão. O **match** propõe um só, num cofre:

```bash
bundle exec fastlane match init
bundle exec fastlane match appstore
```

O primeiro comando pergunta onde guardar: um repositório Git **privado e separado**, o Google Cloud ou o Amazon S3. O segundo cria o certificado e o perfil, cifra e guarda. Num computador novo, o mesmo comando baixa e instala.

- A senha do cofre vai na variável `MATCH_PASSWORD`.
- No servidor, sempre `readonly: true`. Sem isso, uma montagem qualquer pode criar um certificado novo.
- O `setup_ci` prepara um chaveiro temporário no Mac do servidor. Sem ele, a assinatura costuma travar esperando uma janela de senha.

:::nota Precisa mesmo dele?
Se a [assinatura automática](/conceitos/certificados-e-perfis-em-swift) do Xcode resolve, fique com ela. O match compensa quando há várias pessoas publicando, vários aplicativos ou um servidor próprio.
:::

## A ficha da loja no Git

O `deliver` traz os textos da loja para arquivos: `fastlane deliver init` baixa o que está no App Store Connect. Daí em diante, a descrição e as novidades passam pela revisão do time, como código, e sobem numa receita:

```text fastlane/Fastfile
lane :loja do |opcoes|
  upload_to_app_store(
    api_key: app_store_connect_api_key(
      key_id: ENV.fetch("ASC_KEY_ID"),
      issuer_id: ENV.fetch("ASC_ISSUER_ID"),
      key_filepath: ENV.fetch("ASC_KEY_PATH")
    ),
    build_number: opcoes.fetch(:build).to_s,
    skip_binary_upload: true,
    submit_for_review: true,
    automatic_release: false,
    phased_release: true,
    precheck_include_in_app_purchases: false
  )
end
```

```bash
bundle exec fastlane loja build:61
```

Ela escolhe o build **que já foi testado**, em vez de montar outro. Pede a [liberação em fases](/conceitos/liberacao-em-fases-em-swift) e deixa a publicação para um clique seu. Antes de enviar, ele mostra um resumo e pede confirmação; no servidor, a opção `force: true` pula essa pergunta.

## No GitHub Actions

```yaml .github/workflows/beta.yml
name: beta
on:
  push:
    tags: ["v*"]
jobs:
  testflight:
    runs-on: macos-latest
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@v7
      - uses: ruby/setup-ruby@v1
        with:
          ruby-version: "3.4"
          bundler-cache: true
      - name: Guardar a chave num arquivo
        run: |
          printf '%s' "$ASC_KEY_P8" > "$RUNNER_TEMP/chave.p8"
          echo "ASC_KEY_PATH=$RUNNER_TEMP/chave.p8" >> "$GITHUB_ENV"
        env:
          ASC_KEY_P8: ${{ secrets.ASC_KEY_P8 }}
      - run: bundle exec fastlane beta
        env:
          ASC_KEY_ID: ${{ secrets.ASC_KEY_ID }}
          ASC_ISSUER_ID: ${{ secrets.ASC_ISSUER_ID }}
          MATCH_PASSWORD: ${{ secrets.MATCH_PASSWORD }}
          MATCH_GIT_BASIC_AUTHORIZATION: ${{ secrets.MATCH_GIT_BASIC_AUTHORIZATION }}
```

Repare que o arquivo não decide nada: ele prepara a máquina e gira a manivela. A receita é **a mesma** que roda no seu computador. Se o servidor cair, você publica do seu Mac.

## fastlane ou Xcode Cloud?

O [Xcode Cloud](/conceitos/ci-cd-com-xcode-cloud) já assina e entrega sem receita nenhuma. O fastlane vale quando o projeto também tem Android, quando o servidor já é outro ou quando a ficha da loja mora no Git. Os dois também se somam: uma *lane* pode ser chamada de um script do Xcode Cloud.

> [!sim] Comece por uma receita
>
> A que você faz toda semana, em geral a `beta`. Quando ela rodar dez vezes sem susto, escreva a seguinte.

> [!sim] Escreva a `desc`
>
> `bundle exec fastlane lanes` lista as receitas com a descrição. É a documentação que não envelhece.

> [!nao] Não ponha segredo no Fastfile
>
> Ele vai para o Git. Chave, senha e token entram por variável de ambiente, e o `.p8` entra no `.gitignore`.

> [!atencao] Uma ação velha quebra sem aviso
>
> A Apple muda as regras do lado dela, e o fastlane corre atrás com versões novas quase todo mês. Se o envio parou “do nada”, atualize com `bundle update fastlane` e leia o que mudou.
