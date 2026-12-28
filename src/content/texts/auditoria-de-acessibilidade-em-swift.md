> [!definicao]
>
> Uma **auditoria de acessibilidade** percorre a tela procurando defeitos conhecidos: botão sem nome, letra apagada, texto cortado, alvo pequeno demais. O Xcode faz isso à mão, com o **Accessibility Inspector**, ou dentro dos testes, com **`performAccessibilityAudit`**. Ela acha os defeitos que têm regra. Os outros pedem uma pessoa.

> [!analogia] A vistoria do apartamento
>
> Antes de entregar as chaves, alguém passa com uma prancheta: torneira, tomada, janela, azulejo trincado. É rápido, e pega muita coisa. Mas a prancheta não tem a pergunta “dá para **morar** aqui?”. Isso se descobre dormindo uma noite: a luz do poste na cara, o interruptor atrás da porta. As duas vistorias são necessárias, e nessa ordem.

```animacao
vistoria-do-imovel-sw
```

## Uma linha no teste

```swift Auditoria.swift
import XCTest

final class AuditoriaTests: XCTestCase {
    @MainActor
    func testTelasPrincipais() throws {
        continueAfterFailure = true
        let app = XCUIApplication()
        app.launchArguments = ["-horta-de-ensaio"]
        app.launch()

        for aba in ["Horta", "Diário", "Ajustes"] {
            app.tabBars.buttons[aba].tap()
            try XCTContext.runActivity(named: aba) { _ in try app.performAccessibilityAudit() }
        }
    }
}
```

O **`performAccessibilityAudit()`** olha a tela **que está aberta** e faz o teste falhar em cada defeito. Ele existe desde o iOS 17. Não navega sozinho: quem abre as telas é o [teste de tela](/conceitos/testes-de-tela-com-xctest-em-swift). Com `continueAfterFailure`, um defeito na Horta não esconde os do Diário.

## O que ele procura

| Tipo | O defeito | O conserto |
| --- | --- | --- |
| `.sufficientElementDescription` | Elemento sem nome, ou com nome que não diz nada | [`accessibilityLabel`](/conceitos/acessibilidade-e-voiceover-em-swift) |
| `.contrast` | Letra e fundo parecidos | [Outra cor](/conceitos/dynamic-type-e-contraste-em-swift) |
| `.dynamicType` | Texto que não cresce | Estilos do sistema |
| `.textClipped` | Texto cortado ao crescer | Tirar a altura fixa, mudar o arranjo |
| `.hitRegion` | Alvo pequeno para o dedo | 44 por 44 pontos |
| `.elementDetection` | Algo que se vê e não está na árvore | Trocar o desenho por uma view, ou descrevê-lo |
| `.trait` | Diz ser um tipo de controle e não se comporta como ele | Usar o controle do sistema |

## A exceção combinada

Às vezes, o alarme é falso. A marca-d'água da foto tem pouco contraste **de propósito**. O bloco final recebe cada problema, e devolver `true` quer dizer “este eu conheço, siga”:

```swift Excecao.swift
import XCTest

final class DiarioTests: XCTestCase {
    @MainActor
    func testDiario() throws {
        let app = XCUIApplication()
        app.launch()
        try app.performAccessibilityAudit(for: [.contrast, .textClipped, .hitRegion]) { problema in
            problema.auditType == .contrast && problema.element?.identifier == "marca-dagua"
        }
    }
}
```

Exceções se acumulam. Daqui a um ano, ninguém lembra por que estão ali. Dê a cada uma um **motivo** e um **prazo**, e deixe o vencimento falhar sozinho:

```swift Excecoes.swift
struct Problema { let tipo: String; let elemento: String }
struct Excecao { let tipo: String; let elemento: String; let motivo: String; let ate: String }   // "2027-03"

func triagem(_ problemas: [Problema], _ excecoes: [Excecao], hoje: String) -> [String] {
    let achados = problemas.map { p in
        guard let e = excecoes.first(where: { $0.tipo == p.tipo && $0.elemento == p.elemento }) else {
            return "FALHA    \(p.tipo) em \(p.elemento)"
        }
        return hoje <= e.ate ? "aceito   \(p.elemento): \(e.motivo)" : "VENCEU   \(p.elemento): \(e.motivo)"
    }
    let sobrando = excecoes.filter { e in !problemas.contains { $0.tipo == e.tipo && $0.elemento == e.elemento } }
    return achados + sobrando.map { "sobrando \($0.elemento): já foi consertado, apague a exceção" }
}
```

```swift main.swift
let excecoes = [
    Excecao(tipo: "contraste", elemento: "marca-dagua", motivo: "enfeite, repetido no texto", ate: "2027-12"),
    Excecao(tipo: "alvo", elemento: "botao-regar", motivo: "novo desenho na versão 2.1", ate: "2026-10"),
    Excecao(tipo: "texto cortado", elemento: "titulo", motivo: "esperando a fonte nova", ate: "2027-02"),
]
let achados = [
    Problema(tipo: "contraste", elemento: "marca-dagua"),
    Problema(tipo: "alvo", elemento: "botao-regar"),
    Problema(tipo: "sem nome", elemento: "botao-foto"),
]
for linha in triagem(achados, excecoes, hoje: "2026-12") { print(linha) }
```

```text
aceito   marca-dagua: enfeite, repetido no texto
VENCEU   botao-regar: novo desenho na versão 2.1
FALHA    sem nome em botao-foto
sobrando titulo: já foi consertado, apague a exceção
```

A última linha é a que mais agrada. Consertou, e o teste avisa que a exceção pode ir embora.

## À mão, com o Inspector

**Xcode > Open Developer Tool > Accessibility Inspector**. Escolha o simulador ou o iPhone, abra a aba **Audits** e clique em **Run Audit**. É a mesma vistoria, com duas vantagens: ele **desenha um contorno** no elemento com problema e sugere o conserto. A aba de ajustes liga letra grande, contraste e movimento reduzido sem sair da mesa.

## O que nenhuma máquina vê

A auditoria aprova um botão chamado “botão 3”: ele tem nome. Também aprova uma ordem de leitura que começa pelo rodapé. Para isso, faça a segunda vistoria, com as **tarefas principais**:

| Tarefa na Minha Horta | Só com o VoiceOver | Letra no maior tamanho | Só com a voz | Sem cor |
| --- | --- | --- | --- | --- |
| Abrir pela primeira vez | | | | |
| Cadastrar uma planta | | | | |
| Registrar uma rega | | | | |
| Achar uma rega antiga | | | | |
| Mudar o horário do lembrete | | | | |

Vinte quadrados, e uma tarde para preencher. A pergunta de cada um não é “está bonito?”. É “**consegui terminar**?”.

E, se puder, chame quem usa essas ferramentas todo dia. Em dez minutos, a pessoa mostra o que você não acharia em um mês.

## A etiqueta na loja

A página do aplicativo na App Store mostra o que ele atende, nas **Accessibility Nutrition Labels**: VoiceOver, Controle por Voz, texto maior, modo escuro, contraste, movimento reduzido, legendas e outros. Quem procura pode escrever o recurso na **busca**, junto com o assunto.

O critério é por tarefa: você só marca um recurso se a pessoa consegue fazer com ele **todas as tarefas comuns** do aplicativo. Preencher ainda é voluntário, e a Apple avisa que **passará a ser exigido**. A tabela acima é o rascunho da resposta.

> [!sim] Audite o estado difícil
>
> Lista vazia, mensagem de erro, sem internet, letra enorme. A tela bonita, com três plantas, já passa.

> [!nao] Não use a auditoria como carimbo
>
> Zero problemas quer dizer “nenhum defeito conhecido”. Não quer dizer acessível.

> [!atencao] Conserte na raiz
>
> Trinta avisos de contraste costumam ser **uma** cor. Comece pelos defeitos que se repetem: um conserto no componente apaga muitos de uma vez.
