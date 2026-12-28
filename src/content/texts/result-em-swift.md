> [!definicao]
>
> **`Result`** é um [enum](/conceitos/enums-com-valores-associados-em-swift) da biblioteca do Swift com dois casos: **`.success`**, com o valor, e **`.failure`**, com o erro. A falha deixa de ser um **desvio** no caminho e vira um **valor**, que se guarda e se passa adiante.

> [!analogia] A bolinha do sorteio
>
> Na urna, cada bolinha já traz o resultado **dentro**: verde com o prêmio escrito, vermelha com “não foi desta vez”. Você pode pegar dez bolinhas, pôr no bolso e abrir em casa. O resultado **não muda** por esperar. Com `throws`, o sorteio seria ao vivo: ou você reage na hora, ou perde.

```animacao
bolinha-do-sorteio-sw
```

## Criar e abrir

```swift Envio.swift
enum ErroDeEnvio: Error {
    case semInternet
    case arquivoGrande(mb: Int)
}

func enviar(_ foto: String, mb: Int) throws(ErroDeEnvio) -> String {
    guard mb <= 10 else { throw .arquivoGrande(mb: mb) }
    return "https://exemplo.com/\(foto)"
}
```

```swift main.swift
let bom: Result<String, ErroDeEnvio> = .success("https://exemplo.com/a.jpg")
let ruim: Result<String, ErroDeEnvio> = .failure(.semInternet)

for resultado in [bom, ruim] {
    switch resultado {
    case .success(let endereco): print("ok:", endereco)
    case .failure(let erro): print("falhou:", erro)
    }
}
```

```text
ok: https://exemplo.com/a.jpg
falhou: semInternet
```

O tipo diz as duas pontas: `Result<String, ErroDeEnvio>` traz um texto **ou** um daqueles erros. O `switch` obriga a olhar os dois.

## Onde ele ganha do throws

Você enviou três fotos e quer o relatório de **todas**. Com `try`, a primeira falha interrompe o laço. Guardando cada resultado, nada se perde:

```swift main.swift
let fotos = [("a.jpg", 3), ("b.jpg", 48), ("c.jpg", 5)]

let resultados = fotos.map { nome, mb in
    Result { () throws(ErroDeEnvio) in try enviar(nome, mb: mb) }
}

for (foto, resultado) in zip(fotos, resultados) {
    switch resultado {
    case .success: print(foto.0, "enviada")
    case .failure(.arquivoGrande(let mb)): print(foto.0, "tem \(mb) MB, reduza")
    case .failure(.semInternet): print(foto.0, "fica para depois")
    }
}
```

```text
a.jpg enviada
b.jpg tem 48 MB, reduza
c.jpg enviada
```

`Result { … }` executa o bloco e **captura** o que sair: valor ou erro. O `throws(ErroDeEnvio)` escrito ali mantém o tipo exato do erro. Sem ele, o resultado seria `Result<String, any Error>`.

## Voltar para o try

`get()` faz o caminho contrário: entrega o valor ou lança o erro.

```swift main.swift
let resultado: Result<String, ErroDeEnvio> = .failure(.arquivoGrande(mb: 48))

do {
    print(try resultado.get())
} catch {
    print("tratado aqui:", error)
}
```

```text
tratado aqui: arquivoGrande(mb: 48)
```

## Transformar sem abrir

Como num [optional](/conceitos/map-e-flatmap-em-optionals-em-swift), `map` mexe no valor do sucesso e deixa a falha passar. O `mapError` faz o oposto, e serve para traduzir o erro:

```swift main.swift
struct Aviso: Error { let texto: String }

let resultado: Result<String, ErroDeEnvio> = .failure(.semInternet)
let paraTela = resultado
    .map { $0.count }
    .mapError { _ in Aviso(texto: "Tente quando houver sinal") }

print(paraTela)
```

```text
failure(main.Aviso(texto: "Tente quando houver sinal"))
```

## throws ou Result

| Situação | Use |
| --- | --- |
| Chamar uma função que pode falhar | `throws` |
| Esperar uma resposta, com `async` | `async throws` |
| Guardar o desfecho numa propriedade ou lista | `Result` |
| Avisar por closure, em API antiga | `Result` no parâmetro da closure |
| A tela também precisa de “carregando” | Um enum seu, com três casos |

Antes do `async`/`await`, `Result` estava em toda parte, dentro de *completion handlers*: `buscar { resultado in … }`. Você vai encontrá-lo em muito código. Para escrever novo, [async e await](/conceitos/funcoes-assincronas-em-swift) é mais direto.

> [!sim] Bom em testes
>
> Um dublê que recebe `let resposta: Result<[Planta], any Error>` finge sucesso ou falha com uma linha, e devolve com `try resposta.get()`.

> [!nao] Não devolva Result e lance erro ao mesmo tempo
>
> Uma função `throws -> Result<…>` obriga quem chama a tratar duas vezes. Escolha um caminho.

> [!atencao] Result de Void
>
> Quando o sucesso não traz valor, o tipo é `Result<Void, MeuErro>`, e o caso se escreve `.success(())`, com dois pares de parênteses. O de dentro é o valor `()`, o “nada” do Swift.
