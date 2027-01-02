> [!definicao]
>
> Toda dúvida de ponteiro é uma de duas: **quem é o dono** e **pode não haver nada?** Esta página responde com uma linha de código para cada caso.

> [!analogia] A etiqueta na ferramenta
>
> Azul: é da oficina. Amarela: é **emprestada**, não jogue fora. Sem etiqueta, ninguém sabe se pode levar, e um dia alguém joga no lixo o serrote do vizinho.

## Escolher

```ramos
O que você precisa?
Um objeto, aqui, até o fim do bloco -> Peca p;
Vários -> vector<Peca>
Uma função que só lê -> const Peca&
Uma função que muda -> Peca&
Pode não haver nada, e não sou o dono -> Peca*
Um dono, no heap -> unique_ptr<Peca>
Vários donos de verdade -> shared_ptr<Peca>
Olhar algo de shared_ptr sem segurar -> weak_ptr<Peca>
```

Todos os nomes acima moram em `std::`.

## Escrever

```cpp posse.cpp
#include <memory>
#include <print>
#include <string>
#include <vector>

struct Peca {
    std::string nome;
    explicit Peca(std::string n) : nome{std::move(n)} { std::print("[+{}] ", nome); }
    ~Peca() { std::print("[-{}] ", nome); }
};

void ler(const Peca& p) { std::print("li {} ", p.nome); }
void talvez(const Peca* p) { std::print("{} ", p ? p->nome : "nada"); }
void guardar(std::unique_ptr<Peca> p) { std::print("agora é meu: {} ", p->nome); }     // recebe a posse

int main() {
    int x = 5;
    int* p = &x;       // p guarda o endereço de x
    *p = 6;            // * vai até lá
    int& r = x;        // r é outro nome de x
    r = 7;
    std::println("{} {} {}", x, *p, p == &r);

    auto dono = std::make_unique<Peca>("roda");
    ler(*dono); talvez(dono.get()); talvez(nullptr);
    guardar(std::move(dono));                                   // entregou, e a função apagou ao sair
    std::println("sobrou? {}", dono != nullptr);

    auto a = std::make_shared<Peca>("motor");
    { auto b = a; std::print("donos: {} ", a.use_count()); }
    std::weak_ptr<Peca> olhar = a;
    std::print("donos: {} ", a.use_count());
    a.reset();
    std::println("ainda existe? {}", !olhar.expired());

    std::vector<int> v{1, 2, 3};
    int* q = v.data();
    std::println("{} {} {}", q[1], *(q + 2), &v[2] - &v[0]);    // ponteiro anda de elemento em elemento
}
```

O resultado:

```text saída
7 7 true
[+roda] li roda roda nada agora é meu: roda [-roda] sobrou? false
[+motor] donos: 2 donos: 1 [-motor] ainda existe? false
2 3 2
```

## Onde vai o const

Leia da **direita para a esquerda**:

| Escrita | Quer dizer |
| --- | --- |
| `const int* p` | Não mudo o valor por aqui. `p` pode apontar para outro |
| `int* const p` | `p` é fixo. O valor pode mudar |
| `const int* const p` | Nenhum dos dois |

## Regra de zero, três e cinco

| Regra | Diz |
| --- | --- |
| **Zero** | Use `vector`, `string` e `unique_ptr`, e não escreva destrutor nenhum |
| **Três** | Escreveu destrutor, cópia ou atribuição? Precisa dos três |
| **Cinco** | Some os dois de **mover** |

```cpp trecho: uma classe que é dona de algo de fora
class Textura {
public:
    explicit Textura(const char* arquivo);
    ~Textura();
    Textura(const Textura&) = delete;                  // não se copia
    Textura& operator=(const Textura&) = delete;
    Textura(Textura&& o) noexcept : id_{std::exchange(o.id_, 0)} {}
    Textura& operator=(Textura&& o) noexcept { std::swap(id_, o.id_); return *this; }
private:
    unsigned id_ = 0;
};
```

## Erros clássicos

| Erro | O que é | Evite com |
| --- | --- | --- |
| Ponteiro pendurado | Aponta para algo já apagado | Não guarde ponteiro além da vida do dono |
| Devolver `&local` | A variável morreu no `}` | Devolva por valor |
| Apagar duas vezes | Dois donos sem combinar | `unique_ptr` |
| Vazamento | Ninguém apagou | `unique_ptr`, `vector` |
| Ciclo de `shared_ptr` | A segura B, que segura A | `weak_ptr` em um lado |
| Ponteiro após `push_back` | O `vector` mudou de lugar | Guarde a **posição** |

Quase todos aparecem na hora com `-fsanitize=address`.

## E na engine?

Jogos grandes trocam ponteiros por **identificadores**: um número com posição e geração. Se o objeto morreu, a geração não bate, e você descobre sem travar.

> [!atencao] shared_ptr por preguiça
>
> Com ele em toda parte, ninguém sabe quando algo morre, e cada cópia paga uma conta atômica. Comece com `unique_ptr`. Mude só quando houver, **de verdade**, dois donos.
