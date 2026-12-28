> [!definicao]
>
> O **TestFlight** é o serviço da Apple para distribuir versões de teste. Você envia um **build**, escolhe quem recebe, e a pessoa instala pelo aplicativo TestFlight, sem cabo e sem registrar o aparelho. As opiniões, as capturas de tela e as falhas voltam para o App Store Connect.

> [!analogia] A pré-estreia
>
> Antes de o filme entrar em cartaz, há duas sessões. Na primeira, só a equipe: quem fez o filme assiste e anota o som ruim da cena doze. Na segunda, **convidados** de fora, que não sabem a história de cor, e é aí que se descobre que ninguém entendeu o final. O filme ainda pode mudar. Depois da estreia, não.

```animacao
pre-estreia-sw
```

## Interno e externo

| | Interno | Externo |
| --- | --- | --- |
| Quem | Pessoas com acesso à sua conta do App Store Connect | Qualquer pessoa |
| Quantas | Até **100** | Até **10.000** |
| Convite | Você escolhe na lista | E-mail ou link público |
| Revisão da Apple | Não | Sim, no primeiro build |
| Recebe quando | Assim que o build termina de ser processado | Depois da aprovação |

Os dois valem por **90 dias** a partir do envio. Depois disso o build não abre mais, e quem testa precisa de um novo.

## Do Xcode ao celular de quem testa

**Caminho de um build**

```fluxo
Product > Archive, com a configuração da loja
Distribute App > App Store Connect
A Apple processa o arquivo e responde por e-mail
O build aparece na aba TestFlight
Você o põe num grupo e escreve o que testar
A pessoa abre o TestFlight e instala
```

O [número de build](/conceitos/versoes-e-numeros-de-build-em-swift) precisa ser novo a cada envio. E o arquivo tem de vir com o identificador, o perfil e o [servidor](/conceitos/ambientes-e-arquivos-de-configuracao-em-swift) certos: é o mesmo que depois pode ir para a loja.

Se você quer um build que **nunca** possa sair por engano, escolha *TestFlight Internal Only* no envio. Ele fica marcado e não entra em grupo externo nem na loja.

## A pergunta da criptografia

No primeiro envio, o App Store Connect pergunta se o aplicativo usa criptografia. A maioria usa só a que já vem no sistema, como o `https`, e fica dispensada de documentos. Responda de uma vez, no `Info.plist`, e a pergunta não volta:

```text Info.plist
<key>ITSAppUsesNonExemptEncryption</key>
<false/>
```

Confira antes o seu caso: um algoritmo próprio, ou de uma biblioteca sua, muda a resposta.

## A revisão do teste

O primeiro build de cada versão, no grupo externo, passa pela *TestFlight App Review*. As [diretrizes](/conceitos/motivos-comuns-de-recusa-em-swift) são as mesmas da loja. Os seguintes, da mesma versão, podem não precisar de revisão completa. Os limites do sistema: um build de cada versão em análise por vez, e até seis envios em 24 horas.

Preencha, em *Test Information*, a descrição, o e-mail para respostas e, se houver login, uma **conta de demonstração**. Sem ela, a revisão para na primeira tela.

## Grupos que servem para algo

Um grupo não é uma lista de contatos. É uma **pergunta**:

| Grupo | Quem | O que se quer saber |
| --- | --- | --- |
| Equipe | Interno, com entrega automática | Compila, abre, não quebrou nada |
| Vizinhos | 15 pessoas com plantas em casa | Entendem a tela sem explicação? |
| iPad | Só quem tem iPad | A tela larga presta? |
| Link público | Quem quiser, com limite | Falhas em aparelhos que não temos |

O link público aceita **critérios**, como modelo do aparelho e versão do sistema, e um número máximo de pessoas. Quem entra por ele aparece como anônimo, e o link pode ser repassado: não ponha ali o que é segredo.

## Pedir direito

O campo *What to Test* aparece antes de instalar. Compare:

- “Nova versão com melhorias.” Ninguém responde.
- “1. Cadastre uma planta com foto. 2. Marque a rega de amanhã. 3. Feche e abra. **A foto continua lá?**” Aí vem resposta.

Quem testa tira uma captura de tela, e o sistema oferece enviá-la **com comentário** para você. Se o aplicativo falhar, a pessoa pode contar o que fazia, e o texto chega junto com o [relatório da falha](/conceitos/relatorio-de-falhas-em-producao-em-swift).

## Está pronto?

Uma nota média não decide. Combine **antes** o que libera a versão, e deixe a conta para o código:

```swift main.swift
struct Rodada {
    var testadores: Int
    var sessoes: Int
    var falhas: Int
    var completaram: Int       // fizeram o roteiro até o fim
    var diasNoAr: Int
}

func falta(_ r: Rodada) -> [String] {
    var falta: [String] = []
    if r.testadores < 20 { falta.append("gente: \(r.testadores) de 20") }
    if r.sessoes < 200 { falta.append("uso: \(r.sessoes) de 200 sessões") }
    if r.falhas * 1_000 > r.sessoes * 5 { falta.append("falhas demais: \(r.falhas) em \(r.sessoes) sessões") }
    if r.completaram * 100 < r.testadores * 80 { falta.append("só \(r.completaram) de \(r.testadores) terminaram o roteiro") }
    if r.diasNoAr < 7 { falta.append("tempo: \(r.diasNoAr) de 7 dias") }
    return falta
}

let build57 = Rodada(testadores: 24, sessoes: 310, falhas: 4, completaram: 15, diasNoAr: 8)
let build61 = Rodada(testadores: 26, sessoes: 420, falhas: 1, completaram: 22, diasNoAr: 9)
for (nome, rodada) in [("build 57", build57), ("build 61", build61)] {
    let itens = falta(rodada)
    print(nome, itens.isEmpty ? "pronto para a loja" : "ainda não")
    for item in itens { print("  -", item) }
}
```

```text
build 57 ainda não
  - falhas demais: 4 em 310 sessões
  - só 15 de 24 terminaram o roteiro
build 61 pronto para a loja
```

Os limites são nossos, de exemplo. O valor está em tê-los escrito **antes** de ver os números, para ninguém ajustar a régua ao resultado. Repare no build 57: além das falhas, 9 das 24 pessoas não chegaram ao fim do roteiro. Isso nenhum relatório de falhas mostra.

## Mostrar algo só no teste

Um botão “contar um problema” só faz sentido para quem testa. O StoreKit diz de onde o aplicativo foi instalado:

```swift SeloDeTeste.swift
import StoreKit
import SwiftUI

struct SeloDeTeste: View {
    @State private var emTeste = false

    var body: some View {
        Group {
            if emTeste { Label("Versão de teste", systemImage: "ladybug") }
        }
        .task {
            guard case .verified(let app) = try? await AppTransaction.shared else { return }
            emTeste = app.environment == .sandbox
        }
    }
}
```

As compras no TestFlight também usam esse ambiente de testes: ninguém é cobrado, e as assinaturas renovam mais depressa do que na vida real.

> [!sim] Comece pelo grupo interno
>
> Todo build, todo dia, automático. O externo recebe só o que o interno já usou.

> [!sim] Responda a quem escreveu
>
> Um “consertamos no build 61, pode olhar?” transforma uma pessoa curiosa em testadora fiel.

> [!nao] Não cobre nem pague pelo teste
>
> As diretrizes proíbem dar recompensa em troca de teste. E o TestFlight não é loja: ele serve para um aplicativo a caminho do público.

> [!atencao] Quem testa carrega dados de verdade
>
> A versão de teste usa o mesmo banco da loja, no mesmo aparelho. Uma migração com defeito apaga plantas reais. Teste a [migração](/conceitos/migracoes-do-swiftdata) antes de convidar.
