import type { ConceptMap } from "../types";

export const cpp = {
  "compilacao-em-cpp": {
    slug: "compilacao-em-cpp",
    title: "Compilação em C++",
    domain: "variantes-do-programador",
    track: "cpp",
    aliases: ["Compilador", "g++", "Primeiro programa em C++"],
    keywords: ["main", "iostream", "tipos", "executável", "ligador", "começar"],
    summary: "O código vira um executável antes de rodar, e os tipos são conferidos nessa etapa.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "programa.cpp", detail: "O código-fonte." },
        { title: "Compilador e ligador", detail: "Conferem os tipos e geram código de máquina." },
        { title: "Executável", detail: "Roda direto no sistema." },
      ],
    },
    visualCaption: "O executável vale para um sistema e um tipo de processador. Para outros, compile de novo.",
    whatItIs: ["C++ é uma linguagem compilada com tipos definidos no código. O compilador traduz cada arquivo, e o ligador junta as partes e as bibliotecas em um programa."],
    problem: ["Jogos, navegadores e sistemas embarcados precisam aproveitar bem o processador e a memória. O C++ dá esse controle e deixa boa parte do trabalho para antes da execução."],
    howItWorks: [
      "`#include` traz as declarações de uma biblioteca.",
      "O programa começa na função `main`.",
      "Cada variável tem um tipo, como `int` ou `std::string`.",
      "As opções `-Wall -Wextra` ativam avisos sobre código suspeito.",
    ],
    whenToUse: ["Quando desempenho e controle de memória são requisitos.", "Jogos, programas de desktop, robótica e bibliotecas usadas por outras linguagens."],
    limitations: ["A linguagem é grande e leva tempo para aprender.", "Alguns erros de memória não são detectados pelo compilador.", "Projetos grandes podem demorar a compilar."],
    example: {
      intro: "Compile com `g++ -std=c++20 -Wall -Wextra programa.cpp -o programa` e execute `./programa`.",
      samples: [{ language: "C++", code: `#include <iostream>
#include <string>

int main() {
    std::string nome = "Ana";
    int itens = 3;
    double preco = 2.5;

    std::cout << nome << " deve " << itens * preco << " reais\\n";
}` }],
      result: "Ana deve 7.5 reais",
      explanation: "Na conta, o inteiro 3 é convertido para `double`. Se `preco` também fosse `int`, o valor 2.5 perderia a parte decimal.",
    },
    commonMistake: {
      title: "Ler uma variável sem valor inicial",
      description: "Um `int` local sem valor não começa em zero. Lê-lo é um comportamento indefinido: o programa pode mostrar qualquer coisa. Inicialize sempre.",
      sample: { language: "C++", code: `int total = 0; // e não apenas: int total;` },
    },
    related: ["referencias-e-ponteiros", "variaveis-e-tipos", "tipos-basicos"],
  },
  "referencias-e-ponteiros": {
    slug: "referencias-e-ponteiros",
    title: "Referências e ponteiros",
    domain: "variantes-do-programador",
    track: "cpp",
    aliases: ["Ponteiro", "Referência em C++", "nullptr"],
    keywords: ["endereço", "memória", "cópia", "const", "passagem por valor"],
    summary: "Duas formas de alcançar um valor que já existe, sem copiá-lo.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Valor", items: ["`int n`", "Uma cópia independente"] },
        { title: "Referência", items: ["`int& n`", "Outro nome para o original"] },
        { title: "Ponteiro", items: ["`int* p`", "Guarda um endereço ou `nullptr`"] },
      ],
    },
    visualCaption: "O tipo do parâmetro diz se a função pode alterar o original.",
    whatItIs: ["Uma referência é um apelido para uma variável existente. Um ponteiro é uma variável que guarda um endereço de memória e pode mudar de alvo ou não ter nenhum."],
    problem: ["Em C++, passar um argumento comum cria uma cópia. Isso é caro para dados grandes e impede a função de alterar o original."],
    howItWorks: [
      "`&` em um tipo declara uma referência, que precisa de um alvo desde o início.",
      "`&preco`, em uma expressão, obtém o endereço da variável.",
      "`*p` acessa o valor no endereço guardado.",
      "`const std::string&` evita a cópia e impede a alteração.",
    ],
    whenToUse: ["Referência `const`: para ler objetos grandes sem copiar.", "Referência comum: para alterar o argumento.", "Ponteiro: quando pode não haver um objeto."],
    limitations: ["Acessar um ponteiro nulo ou um objeto que já foi destruído é comportamento indefinido.", "Para tipos pequenos, como `int`, a cópia é simples e barata."],
    example: {
      intro: "Compare as três formas com o mesmo preço.",
      samples: [{ language: "C++", code: `#include <iostream>

void dobrar_copia(int n) { n *= 2; }
void dobrar(int& n) { n *= 2; }

int main() {
    int preco = 10;

    dobrar_copia(preco);
    std::cout << preco << "\\n";

    dobrar(preco);
    std::cout << preco << "\\n";

    int* p = &preco;
    *p = 50;
    std::cout << preco << "\\n";
}` }],
      result: "10\n20\n50",
      explanation: "A primeira função altera só a própria cópia. A segunda e o ponteiro alcançam a variável original.",
    },
    commonMistake: {
      title: "Devolver referência a uma variável local",
      description: "A variável deixa de existir quando a função termina, e a referência aponta para algo inválido. Devolva o valor.",
      sample: { language: "C++", code: `int& errado() { int n = 1; return n; } // referência inválida
int certo() { int n = 1; return n; }` },
    },
    related: ["compilacao-em-cpp", "raii-em-cpp", "listas-encadeadas"],
  },
  "raii-em-cpp": {
    slug: "raii-em-cpp",
    title: "RAII e ponteiros inteligentes",
    domain: "variantes-do-programador",
    track: "cpp",
    aliases: ["RAII", "unique_ptr", "shared_ptr", "Destrutor"],
    keywords: ["memória", "recurso", "vazamento", "new", "delete", "exceção"],
    summary: "O objeto cuida do recurso: obtém ao nascer e libera quando sai de cena.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Construtor", detail: "Abre o arquivo ou reserva a memória." },
        { title: "Uso", detail: "O recurso vale enquanto o objeto existir." },
        { title: "Destrutor", detail: "Libera ao fim do escopo, mesmo com exceção." },
      ],
    },
    visualCaption: "Você não precisa lembrar de liberar em cada saída da função.",
    whatItIs: [
      "RAII, sigla em inglês para “obter o recurso é inicializar”, é a prática de ligar um recurso à vida de um objeto. Ponteiros inteligentes aplicam a ideia à memória.",
      "`std::unique_ptr` tem um único dono. `std::shared_ptr` permite vários e libera quando o último deixa de existir.",
    ],
    problem: ["Com `new` e `delete`, um retorno antecipado ou uma exceção pode pular a liberação, e a memória vaza. O destrutor é chamado nesses casos também."],
    howItWorks: [
      "`std::make_unique<Tipo>()` cria o objeto e entrega o dono.",
      "Ao fim do bloco, os objetos locais são destruídos na ordem inversa da criação.",
      "O `unique_ptr` não pode ser copiado. `std::move` transfere a posse.",
      "`std::vector`, `std::string` e `std::fstream` já funcionam assim.",
    ],
    whenToUse: ["Para todo recurso: memória, arquivos, conexões e travas.", "Comece por variáveis comuns e use `unique_ptr` quando precisar de alocação dinâmica."],
    limitations: ["Dois `shared_ptr` que apontam um para o outro nunca são liberados. Use `std::weak_ptr` em um dos lados.", "Se a exceção não for capturada em lugar nenhum, os destrutores podem não ser executados."],
    example: {
      intro: "A conexão é fechada mesmo quando a função falha.",
      samples: [{ language: "C++", code: `#include <iostream>
#include <memory>
#include <stdexcept>

struct Conexao {
    Conexao() { std::cout << "abre\\n"; }
    ~Conexao() { std::cout << "fecha\\n"; }
    void enviar() { std::cout << "envia\\n"; }
};

void processar() {
    auto conexao = std::make_unique<Conexao>();
    conexao->enviar();
    throw std::runtime_error("falhou");
}

int main() {
    try {
        processar();
    } catch (const std::exception& erro) {
        std::cout << erro.what() << "\\n";
    }
}` }],
      result: "abre\nenvia\nfecha\nfalhou",
      explanation: "“fecha” aparece antes de “falhou”: o objeto é destruído na saída de `processar`, antes de o `catch` ser executado.",
    },
    commonMistake: {
      title: "Usar `shared_ptr` para tudo",
      description: "Contar os donos tem custo e esconde quem é responsável pelo objeto. Comece com `unique_ptr` e passe uma referência a quem só precisa usar.",
    },
    related: ["referencias-e-ponteiros", "programacao-orientada-a-objetos", "escopo-e-closures"],
  },
} satisfies ConceptMap;
