> [!definicao]
>
> **ARC** (*Automatic Reference Counting*, contagem automática de referências) é como o Swift sabe a hora de apagar um **objeto de classe**. Cada objeto tem um **contador**. Quem passa a usá-lo soma um. Quem para de usar tira um. Em **zero**, ele é apagado.

> [!analogia] O balão e os barbantes
>
> Um balão está no alto, preso por **barbantes**. Cada pessoa que se interessa por ele segura um. Uma solta, o balão continua. Outra solta, ele continua. Quando a **última** solta, ele vai embora, no mesmo instante. Ninguém passa de tempos em tempos procurando balões sem dono. O barbante é a referência.

```animacao
balao-e-barbantes-sw
```

## Acompanhe a conta

```swift main.swift
final class Sensor {
    let nome: String
    init(_ nome: String) { self.nome = nome; print("nasceu", nome) }
    deinit { print("apagado", nome) }
}

var daTela: Sensor? = Sensor("umidade")
var daLista: [Sensor] = [daTela!]

print("solto a variável")
daTela = nil

print("esvazio a lista")
daLista.removeAll()

print("fim")
```

```text
nasceu umidade
solto a variável
esvazio a lista
apagado umidade
fim
```

Soltar a variável não apagou nada: a **lista** ainda segurava. Quando ela foi esvaziada, a conta zerou, e o `deinit` rodou **naquele ponto**, antes do “fim”.

Uma variável assim, que segura, é uma **referência forte**. É o padrão. Também seguram: propriedades, itens de lista, valores de dicionário e o que uma closure captura.

## Quem escreve a conta

Você, não. O compilador põe as somas e as subtrações no seu código, na compilação. É o “automática” do nome. Depois ele **corta** as que não mudam nada, e por isso o número exato em um dado momento não é algo em que se apoiar.

E quando, exatamente, uma variável de função solta o objeto? Veja:

```swift main.swift
final class Regador {
    let ml = 200
    deinit { print("regador apagado") }
}

func regar() {
    let regador = Regador()
    print("usando", regador.ml)
    print("última linha da função")
}

regar()
```

```text
usando 200
última linha da função
regador apagado
```

Aqui ele durou até a chave final, nos dois modos de compilação que testamos com o Swift 6.4.4. A regra da linguagem promete **menos**: o objeto existe até o **último uso**, e o compilador tem licença para soltá-lo logo depois. Não escreva código que dependa de ele estar vivo até a chave.

## Coletor de lixo é outra coisa

| | ARC (Swift) | Coletor de lixo (Kotlin no Android, Java, JavaScript) |
| --- | --- | --- |
| Quando limpa | No instante em que a conta zera | De tempos em tempos |
| Custo | Um pouco em cada cópia de referência | Concentrado nas passadas |
| Hora do fim | Previsível | Imprevisível |
| Grupo de objetos que se seguram entre si | **Nunca** é limpo sozinho | É achado e limpo |

A última linha é a fraqueza da contagem. Se dois objetos se seguram, nenhum chega a zero, e os dois ficam para sempre. O remédio está em [weak, unowned e ciclos](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift).

## Structs entram na conta?

A struct em si, não: ela é copiada e some com a variável. Mas o que ela **carrega** pode ser contado:

```swift main.swift
final class Imagem {
    deinit { print("imagem apagada") }
}

struct Foto {
    let legenda: String
    let imagem: Imagem
}

func montar() -> [Foto] {
    let foto = Foto(legenda: "brotou", imagem: Imagem())
    return [foto, foto, foto]
}

var album = montar()
album.removeLast(2)
print("sobrou", album.count)
album.removeAll()
```

```text
sobrou 1
imagem apagada
```

Três cópias da struct, **uma** imagem, três barbantes. Ela só saiu com a última cópia.

> [!sim] Use o deinit como detector
>
> Durante o desenvolvimento, um `print` no `deinit` das classes de tela responde a pergunta mais útil: ao **fechar** a tela, o objeto foi embora? Se não apareceu, alguém está segurando.

> [!nao] Não salve dados no deinit
>
> Se o sistema encerra o aplicativo, os objetos somem sem que o `deinit` rode. Salve quando o dado muda, ou quando a tela avisa que está saindo.

> [!atencao] Contar também custa
>
> Cada soma precisa funcionar com várias tarefas ao mesmo tempo, e isso é mais caro do que uma soma comum. Num laço de milhões de voltas que passa objetos de mão em mão, a contagem aparece no [Instruments](/conceitos/time-profiler-e-allocations-em-swift) com os nomes `swift_retain` e `swift_release`. Trocar por structs simples costuma sumir com ela.
