> [!definicao]
>
> **`Date`** é um **instante**: um ponto na linha do tempo, igual em São Paulo e em Tóquio. **Fuso horário** (`TimeZone`) diz como um lugar lê esse instante. **`Calendar`** é quem sabe de dias, meses e anos.

> [!analogia] Os relógios do hotel
>
> Atrás do balcão do hotel há quatro relógios: São Paulo, Lisboa, Nova York, Tóquio. Marcam horas diferentes, e o recepcionista atende o telefone **num momento só**. O momento é o `Date`. Cada relógio é um fuso. Ninguém diria que o telefone tocou quatro vezes.

```animacao
relogios-do-hotel-sw
```

## Um instante, várias leituras

```swift main.swift
import Foundation

let instante = Date(timeIntervalSince1970: 1_800_000_000)
print(instante)

for lugar in ["America/Sao_Paulo", "Europe/Lisbon", "Asia/Tokyo"] {
    var estilo = Date.FormatStyle(date: .numeric, time: .shortened)
    estilo.timeZone = TimeZone(identifier: lugar)!
    estilo.locale = Locale(identifier: "pt_BR")
    print(lugar, instante.formatted(estilo))
}
```

```text
2027-01-15 08:00:00 +0000
America/Sao_Paulo 15/01/2027, 5:00
Europe/Lisbon 15/01/2027, 8:00
Asia/Tokyo 15/01/2027, 17:00
```

Por dentro, um `Date` é só um número: os segundos desde 1º de janeiro de 2001, em Londres. (O `1970` do exemplo é a contagem usada por quase todos os outros sistemas.) O `print` direto mostra em **UTC**, a hora de referência mundial, com `+0000`. É daí que vem o susto de “a data está três horas errada”. Ela não está. Você só olhou o relógio de outra cidade.

## Somar dias

Quem soma é o `Calendar`:

```swift main.swift
import Foundation

var calendario = Calendar(identifier: .gregorian)
calendario.timeZone = TimeZone(identifier: "America/Sao_Paulo")!

let rega = calendario.date(from: DateComponents(year: 2026, month: 1, day: 31, hour: 8))!

let estilo = Date.FormatStyle(date: .abbreviated, time: .shortened, locale: Locale(identifier: "pt_BR"), timeZone: calendario.timeZone)

print(calendario.date(byAdding: .day, value: 1, to: rega)!.formatted(estilo))
print(calendario.date(byAdding: .month, value: 1, to: rega)!.formatted(estilo))
```

```text
1 de fev. de 2026, 8:00
28 de fev. de 2026, 8:00
```

Um mês depois de 31 de janeiro é 28 de fevereiro. O calendário conhece esses casos. Uma conta feita à mão, não.

## Um dia não tem 24 horas

Onde existe horário de verão, há um dia de 23 horas e um de 25. Em Lisboa, o relógio adianta na madrugada de 29 de março de 2026:

```swift main.swift
import Foundation

var lisboa = Calendar(identifier: .gregorian)
lisboa.timeZone = TimeZone(identifier: "Europe/Lisbon")!
let estilo = Date.FormatStyle(date: .omitted, time: .shortened, locale: Locale(identifier: "pt_PT"), timeZone: lisboa.timeZone)

let sabado = lisboa.date(from: DateComponents(year: 2026, month: 3, day: 28, hour: 8))!

print("+ 24 horas:", (sabado + 24 * 60 * 60).formatted(estilo))
print("+ 1 dia:   ", lisboa.date(byAdding: .day, value: 1, to: sabado)!.formatted(estilo))
```

```text
+ 24 horas: 9:00
+ 1 dia:    8:00
```

Quem marcou a rega para as 8 da manhã recebeu o lembrete às 9. O Brasil não tem horário de verão desde 2019, mas o seu usuário pode viajar, e a regra pode voltar.

## Quantos dias faltam

```swift main.swift
import Foundation

var calendario = Calendar(identifier: .gregorian)
calendario.timeZone = TimeZone(identifier: "America/Sao_Paulo")!

let ontemANoite = calendario.date(from: DateComponents(year: 2026, month: 5, day: 10, hour: 22))!
let hojeCedo = calendario.date(from: DateComponents(year: 2026, month: 5, day: 11, hour: 7))!

let direto = calendario.dateComponents([.day], from: ontemANoite, to: hojeCedo).day!
let porDia = calendario.dateComponents([.day], from: calendario.startOfDay(for: ontemANoite), to: calendario.startOfDay(for: hojeCedo)).day!

print(direto, porDia)
```

```text
0 1
```

Passaram-se nove horas, e isso dá **zero** dias completos. Só que, para uma pessoa, “ontem” foi ontem. Use `startOfDay` nos dois lados quando a pergunta for “quantos dias no calendário”.

## Guardar e enviar

```swift main.swift
import Foundation

let instante = Date(timeIntervalSince1970: 1_800_000_000)
let texto = instante.formatted(.iso8601)
print(texto)

let deVolta = try Date(texto, strategy: .iso8601)
print(deVolta == instante)
```

```text
2027-01-15T08:00:00Z
true
```

**ISO 8601** é o formato combinado entre sistemas: ano, mês, dia, hora e o `Z` de UTC. Guarde e envie assim. O formato bonito é só para a tela, e quem escolhe a ordem dos campos é o idioma da pessoa.

> [!sim] Pergunte se é instante ou dia
>
> “A mensagem chegou às 14h03” é instante: guarde `Date`. “Dia de adubar: 5 de maio” é um **dia**: guarde ano, mês e dia em um `DateComponents`. Um aniversário guardado como `Date` muda de dia quando a pessoa troca de fuso.

> [!nao] Não compare com o relógio dentro da regra
>
> Uma função que chama `Date.now` por dentro só pode ser testada hoje. Receba a data de fora, como [parâmetro](/conceitos/funcoes-e-rotulos-de-argumento-em-swift).

> [!atencao] Formato fixo pede local fixo
>
> Para ler uma data em um formato só seu, como `31/12/2026`, use `DateFormatter` com `locale` igual a `en_US_POSIX`. Sem isso, um iPhone configurado para 12 horas ou para outro calendário lê a mesma linha de um jeito diferente. É um erro que só aparece no celular de outra pessoa.
