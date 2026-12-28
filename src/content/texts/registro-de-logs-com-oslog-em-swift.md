> [!definicao]
>
> **Log** é o diário do programa: linhas curtas que contam o que aconteceu, com hora e assunto. Nos aparelhos da Apple, quem guarda é o **sistema unificado de registros**, e você escreve nele com o tipo **`Logger`**.

> [!analogia] A caixa-preta do avião
>
> O avião grava, o tempo todo, altitude, velocidade e ordens dadas. Ninguém lê durante o voo. Quando algo dá errado, é **a única testemunha**. Para servir, ela precisa ter sido ligada antes. E ela não grava a conversa particular dos passageiros. O `Logger` é a caixa-preta do aplicativo.

```animacao
caixa-preta-sw
```

## Por que não o print

| | `print` | `Logger` |
| --- | --- | --- |
| Aparece com o Xcode ligado | Sim | Sim |
| Fica guardado no aparelho | Não | Sim, conforme o nível |
| Tem hora, assunto e gravidade | Não | Sim |
| Dá para filtrar | Não | Sim |
| Esconde dado pessoal | Não | Sim, por padrão |

Para uma dúvida de dois minutos, `print` serve. Para o que você quer saber **amanhã**, com o aparelho longe do Mac, não.

## Escrever

```swift Registros.swift
import OSLog

extension Logger {
    private static let sistema = "br.com.exemplo.minhahorta"

    static let regas = Logger(subsystem: sistema, category: "regas")
    static let rede = Logger(subsystem: sistema, category: "rede")
}
```

```swift Horta.swift
import OSLog

func regar(_ planta: Planta, ml: Int) {
    Logger.regas.info("Rega de \(ml) ml")

    do {
        try banco.salvar(planta)
    } catch {
        Logger.regas.error("Não salvou a rega: \(error)")
    }
}
```

- **`subsystem`** é o aplicativo ou uma grande parte dele. O costume é o endereço ao contrário, igual ao bundle identifier.
- **`category`** é o assunto. Escolha poucos: `regas`, `rede`, `banco`.

Com os dois, você filtra “só a rede do Minha Horta” no meio de milhares de linhas do sistema.

## Os níveis

| Método | Para | Fica no disco? |
| --- | --- | --- |
| `debug` | Detalhe de quem está programando | Não |
| `info` | Útil, e não essencial | Só se for coletado com o comando `log` |
| `notice` (ou `log`) | O que ajuda a entender um problema | Sim, até encher a cota |
| `error` | Algo falhou | Sim, até encher a cota |
| `fault` | Um defeito do programa | Sim, até encher a cota |

`debug` é barato, porque fica na memória. Os mais graves custam mais, porque o sistema junta informações e grava. Quando a cota enche, as mensagens antigas saem.

## O que fica escondido

Lendo depois, você pode encontrar isto no lugar de um nome:

```text Como aparece no registro
Rega de 200 ml em <private>
```

É proteção. **Números e textos fixos** aparecem. **Textos variáveis e objetos** são trocados por `<private>`, porque podem ser dados de alguém. Quando você tem certeza de que não são, libere um por um:

```swift Privacidade.swift
Logger.regas.notice("Adubo usado: \(adubo.nome, privacy: .public)")
Logger.regas.notice("Conta: \(email, privacy: .private(mask: .hash))")
```

A segunda forma mostra um **código** no lugar do e-mail. Enquanto o aplicativo não for fechado, o mesmo e-mail gera o mesmo código. Dá para ver que duas linhas falam da mesma conta, sem saber de quem é.

## Ler

- **No Xcode**, com o aplicativo rodando: área de depuração, com filtro por tipo e assunto.
- **No Mac**, com o iPhone conectado: programa **Console**. Escolha o aparelho e filtre pelo subsistema.
- **No terminal do Mac**: o comando `log`.
- **Dentro do aplicativo**: `OSLogStore` lê as próprias mensagens. Serve para um botão “enviar diagnóstico”.

## Testar quem registra

Fora dos aparelhos da Apple, o `Logger` não existe. Para que as suas regras rodem em teste e em Linux, deixe-as falar com um papel seu:

```swift main.swift
protocol Registro {
    func erro(_ texto: String)
}

struct RegistroNaTela: Registro {
    func erro(_ texto: String) { print("[erro]", texto) }
}

struct Regras {
    let registro: any Registro

    func conferir(umidade: Int) -> Bool {
        guard (0...100).contains(umidade) else {
            registro.erro("umidade fora da faixa: \(umidade)")
            return false
        }
        return true
    }
}

print(Regras(registro: RegistroNaTela()).conferir(umidade: 140))
```

```text
[erro] umidade fora da faixa: 140
false
```

No aplicativo, uma struct de cinco linhas liga esse papel ao `Logger`.

> [!sim] Registre decisões e bordas
>
> “Começou a sincronizar 12 regas”, “servidor respondeu 503”, “usei a cópia local”. Três linhas assim contam a história. Uma linha a cada toque na tela só faz barulho.

> [!nao] Não marque tudo como público
>
> Um registro com nome, endereço ou posição da pessoa pode sair do aparelho num diagnóstico enviado por ela. Na dúvida, deixe `<private>`.

> [!atencao] O private some na sua mesa
>
> Com o aplicativo rodando pelo Xcode, os valores costumam aparecer **abertos**. Você olha, acha que está tudo certo, e só descobre os `<private>` ao ler o registro de um aparelho longe do Mac. Teste a leitura também pelo Console, antes de precisar dela.
