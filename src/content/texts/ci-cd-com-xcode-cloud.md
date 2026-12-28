> [!definicao]
>
> **Integração contínua** (CI) é montar e testar o projeto **a cada mudança**, num computador que não é o seu. **Entrega contínua** (CD) é, dando certo, mandar o resultado sozinho para quem testa. O **Xcode Cloud** faz os dois nos computadores da Apple, configurado de dentro do Xcode. A ideia geral está em [CI/CD](/dominios/ci-cd).

> [!analogia] A esteira do lava-rápido
>
> Você põe o carro em ponto morto, e a **esteira** leva. Espuma, escova, água, secagem: sempre na mesma ordem, sem alguém esquecer o para-choque. Se um sensor acusa a antena levantada, a esteira **para**, e o carro não segue. No fim, ele sai pela outra ponta. Quem está ao volante só decidiu entrar.

```animacao
esteira-do-lava-rapido-sw
```

## Por que um computador limpo

“Na minha máquina funciona” costuma ter uma razão boba: um arquivo que não foi para o Git, uma versão mais nova do Xcode, um simulador com dados velhos. O computador do Xcode Cloud **nasce sem nada**, baixa o repositório e tenta. Se ali funciona, funciona para qualquer pessoa do time.

## Um fluxo

Um **fluxo** (*workflow*) responde a três perguntas:

| Parte | Pergunta | Exemplos |
| --- | --- | --- |
| *Start Conditions* | Quando começa? | Mudança num ramo, pedido de revisão, *tag*, horário |
| *Actions* | O que faz? | *Build*, *Test*, *Analyze*, *Archive* |
| *Post-Actions* | E depois? | TestFlight, aviso por e-mail ou Slack |

O primeiro se cria no Xcode: *Integrate > Create Workflow*. Ele olha o projeto, sugere uma configuração e pede acesso ao repositório, no GitHub, GitLab ou Bitbucket. Os seguintes podem ser feitos também no site do App Store Connect.

## Três fluxos para a Minha Horta

| Fluxo | Começa | Faz | Entrega |
| --- | --- | --- | --- |
| **Revisão** | A cada pedido de revisão | *Test*: plano Rapido, um iPhone | O resultado, no próprio pedido |
| **Noite** | Todo dia, de madrugada | *Test*: plano Completo, iPhone e iPad | Um aviso, só se falhar |
| **Loja** | Ao criar a *tag* `v2.6.0` | *Test* e *Archive* | O build no TestFlight |

O critério é o **tempo**. No pedido de revisão, a resposta precisa vir enquanto a pessoa ainda lembra o que fez. O que demora vai para a noite. Os [planos de teste](/conceitos/planos-de-teste-e-cobertura-em-swift) existem para essa separação.

Se chegam cinco mudanças em cinco minutos, o Xcode Cloud cancela as montagens antigas e faz só a última.

## O que o projeto precisa ter

- O **scheme** marcado como *Shared* e guardado no Git.
- O arquivo `Package.resolved` no Git. O Xcode Cloud não escolhe versões: usa **as que estão ali**.
- *Automatically manage signing* ligado. Com isso, ele [assina](/conceitos/certificados-e-perfis-em-swift) sem ninguém copiar chave.

## Os scripts

Para o que não cabe num botão, há três momentos. A pasta se chama `ci_scripts` e fica ao lado do projeto; os nomes são **exatamente** estes:

| Arquivo | Quando roda | Bom para |
| --- | --- | --- |
| `ci_post_clone.sh` | Depois de baixar o código | Instalar uma ferramenta com o Homebrew |
| `ci_pre_xcodebuild.sh` | Antes de cada `xcodebuild` | Conferir, gerar arquivo |
| `ci_post_xcodebuild.sh` | Depois, **mesmo se falhou** | Guardar relatório, escrever notas |

Este é o fiscal da Minha Horta, antes de arquivar para a loja:

```bash ci_scripts/ci_pre_xcodebuild.sh
#!/bin/sh
set -eu

# 1. Só a montagem da loja precisa passar por aqui.
if [ "${CI_XCODEBUILD_ACTION:-}" != "archive" ]; then
    echo "ação ${CI_XCODEBUILD_ACTION:-nenhuma}: nada a conferir"
    exit 0
fi

raiz="${CI_PRIMARY_REPOSITORY_PATH:?rode dentro do Xcode Cloud}"

# 2. O endereço de teste não pode ir para a loja.
if grep -q "homologacao" "$raiz/Config/Producao.xcconfig"; then
    echo "error: Producao.xcconfig aponta para a homologação" >&2
    exit 1
fi

# 3. Sem notas, quem testa não sabe o que olhar.
notas="$raiz/TestFlight/WhatToTest.pt-BR.txt"
if [ ! -s "$notas" ]; then
    echo "error: escreva $(basename "$notas")" >&2
    exit 1
fi
echo "build ${CI_BUILD_NUMBER}: tudo certo para arquivar"
```

Rodamos o script no terminal, fazendo o papel do Xcode Cloud: demos a ele as mesmas variáveis e quatro situações.

```text
ação build-for-testing: nada a conferir
código de saída: 0

error: Producao.xcconfig aponta para a homologação
código de saída: 1

error: escreva WhatToTest.pt-BR.txt
código de saída: 1

build 58: tudo certo para arquivar
código de saída: 0
```

O que faz o Xcode Cloud parar é o **código de saída** diferente de zero. O `set -eu` ajuda: qualquer comando que falhe, ou variável que não exista, encerra o script. Um script que engole o erro deixa a esteira passar com a antena levantada.

Não esqueça de torná-lo executável: `chmod +x ci_scripts/ci_pre_xcodebuild.sh`. E ele não tem `sudo`.

Um cuidado que a documentação repete: em alguns passos, o computador do Xcode Cloud **não tem o código-fonte**, só a pasta `ci_scripts`. Por isso o nosso script sai cedo quando a ação não é `archive`. E o que ele lê fora da pasta deve ganhar um atalho (*link simbólico*) dentro dela.

As variáveis mais usadas:

| Variável | Traz |
| --- | --- |
| `CI_BUILD_NUMBER` | O número da montagem, que vira o [número de build](/conceitos/versoes-e-numeros-de-build-em-swift) |
| `CI_XCODEBUILD_ACTION` | O que vai rodar: `build-for-testing`, `archive`… |
| `CI_BRANCH`, `CI_TAG` | De onde veio |
| `CI_PULL_REQUEST_NUMBER` | O pedido de revisão, se houver |
| `CI_WORKFLOW` | O nome do fluxo |

## Notas para quem testa

Uma pasta `TestFlight` ao lado do projeto, com o arquivo `WhatToTest.pt-BR.txt`, preenche sozinha o campo “o que testar” do [TestFlight](/conceitos/testflight-em-swift). O texto muda junto com o código, no mesmo pedido de revisão.

## Segredos

Um token que o script precisa vai nas variáveis do fluxo, marcado como **Secret**. Ele fica fora do Git, e os registros mostram asteriscos no lugar. Isso protege o caminho, e só ele: se o script puser o valor **dentro do aplicativo**, ele deixa de ser [segredo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-swift).

## Quanto custa

A assinatura do programa inclui **25 horas de computação por mês**. Há planos pagos de 100 horas em diante. Conta-se o tempo de **cada** computador, e um teste em quatro simuladores ao mesmo tempo gasta por quatro:

```swift main.swift
struct Fluxo { var nome: String; var vezesNoMes: Int; var minutos: Int; var aparelhos: Int
    var horas: Double { Double(vezesNoMes * minutos * aparelhos) / 60 } }

let antes = [Fluxo(nome: "revisão", vezesNoMes: 120, minutos: 9, aparelhos: 4), Fluxo(nome: "loja", vezesNoMes: 4, minutos: 25, aparelhos: 1)]
let depois = [Fluxo(nome: "revisão", vezesNoMes: 120, minutos: 6, aparelhos: 1), Fluxo(nome: "noite", vezesNoMes: 22, minutos: 14, aparelhos: 2),
              Fluxo(nome: "loja", vezesNoMes: 4, minutos: 25, aparelhos: 1)]
for (nome, fluxos) in [("quatro aparelhos em toda revisão", antes), ("um na revisão, dois à noite", depois)] {
    print("\(nome): \(Int(fluxos.reduce(0) { $0 + $1.horas }.rounded())) horas")
}
```

```text
quatro aparelhos em toda revisão: 74 horas
um na revisão, dois à noite: 24 horas
```

Os minutos são de exemplo; os seus aparecem no painel de uso do App Store Connect. A lição é a mesma: o que roda **a cada mudança** é o que decide a conta.

## Xcode Cloud ou outro?

| | Xcode Cloud | GitHub Actions e semelhantes |
| --- | --- | --- |
| Configuração | No Xcode, em janelas | Arquivo YAML no repositório |
| Assinatura | Automática | [Você cuida](/conceitos/fastlane-em-swift) |
| TestFlight | Uma opção | Um passo a escrever |
| Android ou servidor no mesmo lugar | Não | Sim |
| Rodar no seu computador | Só os scripts | Só os passos |

Um aplicativo só de Apple ganha com o primeiro. Um repositório que também tem servidor e Android costuma ficar com [GitHub Actions](/conceitos/o-que-e-github-actions).

> [!sim] Conserte o vermelho primeiro
>
> Um fluxo quebrado há três dias ninguém mais lê. Se a falha é de um teste instável, tire-o do plano com um registro, e não com um “roda de novo”.

> [!sim] Guarde o arquivo da loja
>
> Os resultados ficam disponíveis por 30 dias. Baixe o arquivo de cada versão publicada: ele tem os [símbolos](/conceitos/relatorio-de-falhas-em-producao-em-swift) para ler as falhas.

> [!nao] Não instale o mundo a cada montagem
>
> Cada `brew install` custa minutos, em todas as montagens. Prefira ferramentas que vêm como pacote do Swift, com a versão travada.

> [!atencao] O script roda a cada ação
>
> Com *Test* e *Archive* no mesmo fluxo, o script de antes do `xcodebuild` roda mais de uma vez. Olhe a `CI_XCODEBUILD_ACTION`, como no exemplo.
