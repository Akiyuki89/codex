> [!definicao]
>
> A **liberação em fases** (*phased release*) entrega uma atualização **aos poucos**: no primeiro dia, a 1% dos aparelhos com atualização automática; no sétimo, a todos. Se um defeito aparecer, você **pausa**, e quem ainda não recebeu continua com a versão antiga.

> [!analogia] A porteira
>
> O capataz não escancara a porteira para o rebanho inteiro. Abre uma fresta, passam **três bois**, e ele olha o pasto: tem cerca caída? Bicho mancando? Se está tudo bem, abre mais um pouco. Se não está, fecha, e o problema é de três bois, e não de trezentos. Só não dá para uma coisa: chamar de volta quem já passou.

```animacao
porteira-aos-poucos-sw
```

## Os sete dias

| Dia | Parte dos aparelhos |
| --- | --- |
| 1 | 1% |
| 2 | 2% |
| 3 | 5% |
| 4 | 10% |
| 5 | 20% |
| 6 | 50% |
| 7 | 100% |

A escolha dos aparelhos é ao acaso, e a pessoa não é avisada. As porcentagens são da Apple: não dá para mudá-las.

Repare no que a tabela **não** diz. Ela fala de quem tem a **atualização automática** ligada. Quem abre a página do aplicativo na loja vê a versão nova no primeiro dia e pode baixar. E a opção só existe em **atualização**: a primeira versão do aplicativo sai para todos.

## Quanto isso salva

Vamos a um defeito de verdade: a versão 2.6 fecha ao abrir o álbum em 4 de cada 100 aparelhos. Cem mil pessoas têm atualização automática. Quantas tropeçam, conforme o dia em que alguém percebe?

```swift Fases.swift
struct Liberacao {
    static let porDia = [1, 2, 5, 10, 20, 50, 100]      // % acumulada, dia a dia
    let aparelhos: Int
    let defeitoEmCem: Int

    func alcancados(ateODia dia: Int) -> Int {
        aparelhos * Self.porDia[min(dia, 7) - 1] / 100
    }
    func atingidos(pausandoNoDia dia: Int) -> Int {
        alcancados(ateODia: dia) * defeitoEmCem / 100
    }
}
```

```swift main.swift
let v26 = Liberacao(aparelhos: 100_000, defeitoEmCem: 4)
for dia in [1, 2, 3, 4, 5, 7] {
    print("pausou no dia \(dia): \(v26.alcancados(ateODia: dia)) receberam, \(v26.atingidos(pausandoNoDia: dia)) com defeito")
}
```

```text
pausou no dia 1: 1000 receberam, 40 com defeito
pausou no dia 2: 2000 receberam, 80 com defeito
pausou no dia 3: 5000 receberam, 200 com defeito
pausou no dia 4: 10000 receberam, 400 com defeito
pausou no dia 5: 20000 receberam, 800 com defeito
pausou no dia 7: 100000 receberam, 4000 com defeito
```

Entre perceber no segundo dia e não perceber, a diferença é de **50 vezes**. A liberação em fases não conserta nada. Ela compra **tempo para olhar**, e só vale se alguém olhar.

## Olhar o quê

No dia 1, com mil pessoas, o número é pequeno, e o acaso engana. Decida com uma regra escrita antes, comparando com a versão **anterior**, e não com zero:

```swift main.swift
struct Medida { var sessoes: Int; var falhas: Int }

enum Decisao: String { case seguir = "seguir", esperar = "esperar mais dados", pausar = "PAUSAR" }

func decidir(nova: Medida, antiga: Medida) -> Decisao {
    guard nova.sessoes >= 500 else { return nova.falhas >= 10 ? .pausar : .esperar }
    let taxaNova = Double(nova.falhas) / Double(nova.sessoes)
    let taxaAntiga = Double(antiga.falhas) / Double(antiga.sessoes)
    return taxaNova > max(taxaAntiga * 2, 0.005) ? .pausar : .seguir
}

let antiga = Medida(sessoes: 180_000, falhas: 540)       // 0,3% das sessões
let dias = [(1, Medida(sessoes: 310, falhas: 2)), (2, Medida(sessoes: 1_900, falhas: 7)), (3, Medida(sessoes: 5_200, falhas: 61))]
for (dia, medida) in dias {
    print("dia \(dia): \(medida.falhas) falhas em \(medida.sessoes) sessões →", decidir(nova: medida, antiga: antiga).rawValue)
}
```

```text
dia 1: 2 falhas em 310 sessões → esperar mais dados
dia 2: 7 falhas em 1900 sessões → seguir
dia 3: 61 falhas em 5200 sessões → PAUSAR
```

No dia 1, 2 falhas em 310 parecem o dobro da taxa antiga, e não querem dizer nada: podiam ser zero ou quatro por sorte. A regra manda **esperar**. No dia 3 já há gente bastante, e a decisão é clara.

Os números vêm do [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-em-swift). Olhe também o que não é falha: avaliações do dia, mensagens ao suporte, compras concluídas.

## Pausar, seguir, acelerar

- **Pausar**: quantas vezes quiser, somando no máximo **30 dias**. Ao retomar, ela continua do dia em que parou.
- **Soltar para todos** (*Release to All Users*): quando a versão conserta algo urgente e já se provou boa.
- **Retirar da venda** encerra as fases. Quando o aplicativo volta, volta para **todos** de uma vez.

Onde fica: na página da versão, em *Phased Release for Automatic Updates*. Escolha antes de enviar para a revisão, ou enquanto ela ainda não foi publicada.

## Não existe voltar

A App Store não tem “desfazer”. Quem recebeu a 2.6 fica com ela até a 2.6.1. E a 2.6.1 passa pela [revisão](/conceitos/app-store-connect-e-a-revisao-em-swift), que leva um dia ou dois. O plano para esse intervalo se faz **antes**:

**Quando o número passa do combinado**

```fluxo
Pausar a liberação: ninguém novo recebe
Desligar a função pela feature flag: quem já recebeu para de tropeçar
Achar a causa no relatório, com o build exato
Corrigir a partir do código que está na loja
Enviar a 2.6.1, também em fases
```

O segundo passo é o que mais ajuda, e só existe se a função nova nasceu atrás de uma [feature flag](/conceitos/feature-flags-em-swift). As duas ferramentas se completam: a fase controla **o arquivo**, que não se apaga dos aparelhos; a *flag* controla **a função**, que se desliga em minutos.

O quarto passo tem uma armadilha: a linha principal do código já andou, com trabalho pela metade. Parta da **marca** (*tag*) da versão publicada, corrija só aquilo e leve a correção para a principal depois.

## Dados que só andam para a frente

Um cuidado especial com banco de dados. Se a 2.6 mudou o formato das plantas, a 2.6.1 precisa **ler o formato novo**: quem já migrou não desmigra. Nunca conserte uma [migração](/conceitos/migracoes-do-swiftdata) voltando ao código anterior.

E o servidor conversa com as duas versões ao mesmo tempo, por uma semana ou mais. O que a 2.6 passou a mandar não pode quebrar a 2.5, e o contrário também.

> [!sim] Solte numa terça
>
> De manhã, com o time acordado. O dia de 50% cai num domingo, e aí você já decidiu se confia.

> [!sim] Deixe uma pessoa de plantão
>
> Nome e telefone. “Alguém olha” quer dizer que ninguém olha.

> [!nao] Não use em correção urgente
>
> Se a versão da loja está perdendo fotos, sete dias é tempo demais. Solte para todos assim que ela provar que conserta.

> [!atencao] Os primeiros são diferentes
>
> Quem baixa à mão no dia 1 é fã ou é jornalista, e usa o aplicativo mais do que os outros. A taxa desse grupo não representa a de todos.
