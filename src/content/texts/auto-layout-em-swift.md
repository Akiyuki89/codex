> [!definicao]
>
> **Auto Layout** é o sistema do UIKit que calcula tamanho e posição a partir de **regras**, chamadas ***constraints***: “a borda de cima do botão fica 16 pontos abaixo do título”. O sistema resolve todas juntas, para qualquer tamanho de tela.

> [!analogia] Os móveis e a parede
>
> Você diz ao montador: “o sofá fica a **um palmo da parede da esquerda**, e a mesinha, colada nele”. Não diz “no metro 1,32 da sala”. Na casa nova, com a sala maior, a mesma frase **ainda serve**. E, se faltar uma informação, ele pergunta: “um palmo da esquerda, certo, mas a que distância da janela?”.

```animacao
moveis-e-paredes-sw
```

## As primeiras regras

```swift Detalhe.swift
import UIKit

func posicionar(foto: UIImageView, nome: UILabel, em view: UIView) {
    for peca in [foto, nome] {
        peca.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(peca)
    }

    let area = view.safeAreaLayoutGuide
    NSLayoutConstraint.activate([
        foto.topAnchor.constraint(equalTo: area.topAnchor, constant: 16),
        foto.centerXAnchor.constraint(equalTo: area.centerXAnchor),
        foto.widthAnchor.constraint(equalTo: area.widthAnchor, multiplier: 0.5),
        foto.heightAnchor.constraint(equalTo: foto.widthAnchor),

        nome.topAnchor.constraint(equalTo: foto.bottomAnchor, constant: 12),
        nome.leadingAnchor.constraint(equalTo: area.leadingAnchor, constant: 20),
        nome.trailingAnchor.constraint(equalTo: area.trailingAnchor, constant: -20)
    ])
}
```

Leia cada linha como uma frase: *o topo da foto é igual ao topo da área, mais 16*.

- **`translatesAutoresizingMaskIntoConstraints = false`** desliga as regras que o sistema criaria sozinho. Em views criadas por código, ele vem ligado, e as duas famílias brigam.
- **`safeAreaLayoutGuide`** é a área livre de barras e do recorte da câmera.
- **`leading`** e **`trailing`** são começo e fim da leitura. Em árabe, trocam de lado sozinhos. `left` e `right` não.
- **O negativo no fim**: `trailing` com -20 fica 20 pontos **para dentro**.

São contas. As da foto, em três larguras:

```swift main.swift
for largura in [375.0, 440, 1024] {
    let foto = largura * 0.5
    let esquerda = (largura - foto) / 2
    print("tela \(Int(largura)): foto de \(foto), começa em \(esquerda), nome com \(largura - 40)")
}
```

```text
tela 375: foto de 187.5, começa em 93.75, nome com 335.0
tela 440: foto de 220.0, começa em 110.0, nome com 400.0
tela 1024: foto de 512.0, começa em 256.0, nome com 984.0
```

## Informação que falta, informação que sobra

Cada view precisa de quatro respostas: onde na horizontal, onde na vertical, que largura, que altura.

| Situação | Sintoma |
| --- | --- |
| Falta uma | A view some, ou aparece em um lugar estranho |
| Sobram duas que se contradizem | O console avisa que não pôde atender a tudo, e o sistema descarta uma regra |
| Certo | Uma só solução |

O rótulo do exemplo não tem altura escrita, e está certo. Textos, botões e imagens têm **tamanho natural** (`intrinsicContentSize`), que responde por eles.

## Quem cede

Dois rótulos na mesma linha, e não cabem os dois. Quem perde texto? A resposta vem da **prioridade**:

```swift main.swift
struct Rotulo { var texto: String; var natural: Double; var resistencia: Int }

func dividir(_ a: Rotulo, _ b: Rotulo, em espaco: Double) -> (Double, Double) {
    let falta = a.natural + b.natural - espaco
    guard falta > 0 else { return (a.natural, b.natural) }
    return a.resistencia < b.resistencia
        ? (a.natural - falta, b.natural)
        : (a.natural, b.natural - falta)
}

let nome = Rotulo(texto: "Manjericão-roxo", natural: 180, resistencia: 1)
let quando = Rotulo(texto: "há 3 dias", natural: 90, resistencia: 2)
print("cabe:", dividir(nome, quando, em: 300))
print("não cabe:", dividir(nome, quando, em: 220))
```

```text
cabe: (180.0, 90.0)
não cabe: (130.0, 90.0)
```

No UIKit, são duas forças, e o nome delas assusta mais que a ideia:

| Força | Pergunta |
| --- | --- |
| *Compression resistance* | Quem resiste mais a **encolher**? |
| *Content hugging* | Quem resiste mais a **esticar**? |

```swift Prioridade.swift
quando.setContentCompressionResistancePriority(.required, for: .horizontal)
nome.setContentHuggingPriority(.defaultLow, for: .horizontal)
```

A data nunca corta. O nome encolhe se faltar espaço, e estica se sobrar.

## Pilhas prontas

Para filas e colunas, **`UIStackView`** cria as regras de dentro por você:

```swift Pilha.swift
let linha = UIStackView(arrangedSubviews: [icone, nome, quando])
linha.axis = .horizontal
linha.alignment = .center
linha.spacing = 8
```

Só a pilha precisa de regras com o lado de fora. Esconder uma peça (`isHidden = true`) fecha o espaço dela. É a parente mais velha do [`HStack`](/conceitos/vstack-hstack-e-zstack-em-swift).

## Mudar com animação

```swift Animar.swift
alturaDaFoto.constant = 80
UIView.animate(withDuration: 0.3) {
    self.view.layoutIfNeeded()
}
```

Guarde a regra em uma propriedade e mude só o **`constant`**. O `layoutIfNeeded` faz a conta nova dentro da animação, e por isso o movimento aparece.

> [!sim] Use o keyboardLayoutGuide
>
> Desde o iOS 15, `view.keyboardLayoutGuide.topAnchor` segue o topo do teclado. Prenda nele o campo de mensagem, e ele sobe junto. Antes disso, era preciso escutar avisos do sistema e fazer a conta.

> [!nao] Não crie regras a cada atualização
>
> Um método que roda várias vezes e chama `activate` acumula regras repetidas. Crie uma vez, no `viewDidLoad`, e depois ligue, desligue ou mude o `constant`.

> [!atencao] Se a view não aparece
>
> Confira nesta ordem: foi feito o `addSubview`? O `translates…` está em `false`? Há resposta para largura e altura? O botão *Debug View Hierarchy*, no Xcode, mostra a tela em camadas e aponta o que falta.
