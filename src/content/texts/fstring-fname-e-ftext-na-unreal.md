> [!definicao]
>
> A Unreal tem **três tipos de texto** porque um jogo usa texto para três coisas. **FName** identifica, como o nome de um osso ou de uma linha de tabela. **FString** é texto para trabalhar: juntar, cortar, procurar. **FText** é o que a pessoa lê, e muda com o idioma.

> [!analogia] O crachá, o rascunho e o cartaz
>
> Na firma, o **crachá** tem um número: a catraca só compara. O **rascunho** é papel de trabalho, riscado e emendado. O **cartaz** da entrada vai para o público, passou por revisão e existe em português e inglês. Ninguém cola o rascunho na parede nem corrige um crachá a lápis.

```animacao
cracha-rascunho-cartaz-cpp
```

## Qual usar

```ramos
O que é este texto?
O jogador vai ler -> FText
Identifica algo por dentro do jogo -> FName
Vou juntar, cortar ou gravar -> FString
É uma marca com níveis, como Inimigo.Aspirador -> Gameplay Tag
```

| | `FName` | `FString` | `FText` |
| --- | --- | --- | --- |
| Pode mudar? | Não | Sim | Não, cria-se outro |
| Comparar | Muito rápido | Letra por letra | Evite |
| Maiúsculas | Não diferencia | `Equals` permite escolher | Depende do idioma |
| Traduz | Não | Não | Sim |

O último caso tem artigo próprio: [Gameplay Tags](/conceitos/gameplay-tags-na-unreal).

## Por que o FName é rápido

Ele não carrega as letras. Carrega um número, e as letras moram em uma tabela única. Este programa em C++ comum mostra a ideia:

```cpp nome.cpp
#include <cctype>
#include <print>
#include <string>
#include <unordered_map>
#include <vector>

class Nome {
  int numero;
  static inline std::unordered_map<std::string, int> tabela;
  static inline std::vector<std::string> textos;
public:
  Nome(const std::string& t) {
    std::string chave = t;
    for (char& c : chave) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    const auto [onde, entrou] = tabela.try_emplace(chave, static_cast<int>(textos.size()));
    if (entrou) textos.push_back(t);               // a primeira grafia fica
    numero = onde->second;
  }
  bool operator==(const Nome& o) const { return numero == o.numero; }
  int id() const { return numero; }
  const std::string& texto() const { return textos[numero]; }
};

int main() {
  const Nome a("BracoDireito"), b("Cabeca"), c("bracodireito");
  for (const Nome& n : {a, b, c}) std::println("numero {} -> {}", n.id(), n.texto());
  std::println("a == b? {}   a == c? {}", a == b, a == c);
  std::println("tamanho de um Nome: {} bytes", sizeof(Nome));
}
```

```bash
g++ -std=c++23 -Wall -Wextra nome.cpp -o nome && ./nome
```

```text saída
numero 0 -> BracoDireito
numero 1 -> Cabeca
numero 0 -> BracoDireito
a == b? false   a == c? true
tamanho de um Nome: 4 bytes
```

O terceiro nome foi escrito de outro jeito e ganhou **o mesmo número** do primeiro. Na Unreal acontece igual: `FName("Porta")` e `FName("porta")` são iguais, e ao virar texto de novo pode aparecer a outra grafia. Nunca guarde em `FName` algo que a pessoa digitou.

## No dia a dia

```cpp Textos.cpp trecho
FString Frase = TEXT("Baterias: ");
Frase += FString::FromInt(7);
Frase = FString::Printf(TEXT("%s de %d"), *Frase, 10);

const FName Soquete(TEXT("MaoDireita"));

const FText Aviso = NSLOCTEXT("Hud", "SemCarga", "Procure uma bateria!");
const FText Placar = FText::Format(
    NSLOCTEXT("Hud", "Placar", "Baterias: {0} de {1}"), 7, 10);

UE_LOG(LogTemp, Display, TEXT("%s"), *Frase);
```

Três detalhes:

- **`TEXT("...")`** guarda o texto no formato que a engine usa por dentro. Sem ele, ela precisa converter.
- **`*Frase`**, com o asterisco, entrega as letras para o `%s`. Esquecer o asterisco é o erro de compilação mais comum com textos.
- **`NSLOCTEXT`** recebe um grupo, uma chave e o texto no idioma original. A ferramenta de tradução da engine recolhe essas linhas.

Por que `FText::Format` e não juntar pedaços? Porque a ordem muda de um idioma para outro. Com `{0}` e `{1}`, quem traduz pode trocar os lugares. Há mais sobre isso em [Legendas e idiomas](/conceitos/legendas-e-idiomas-em-jogos).

## Converter

| De | Para | Como | Perde algo? |
| --- | --- | --- | --- |
| `FName` | `FString` | `Nome.ToString()` | Não |
| `FString` | `FName` | `FName(*Texto)` | Maiúsculas |
| `FString` | `FText` | `FText::FromString(Texto)` | Não será traduzido |
| `FText` | `FString` | `Texto.ToString()` | Deixa de acompanhar o idioma |
| `FString` | número | `FCString::Atoi(*Texto)` | Letras viram zero |

Os trechos com tipos da Unreal são para o seu projeto; só o programa da tabela de nomes foi executado aqui.

> [!atencao] Comparar pelo texto da tela
>
> Nunca decida uma regra pelo `FText`: `se o nome for "Chave"` para de funcionar no dia em que o jogo sai em inglês e o item passa a se chamar "Key". A regra usa um `FName` ou uma tag. O `FText` só enfeita.
