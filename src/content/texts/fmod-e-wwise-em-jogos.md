> [!definicao]
>
> **FMOD** e **Wwise** são **middlewares** de áudio: um editor para quem faz o som e uma biblioteca para quem faz o código. O jogo diz "o Faísca pulou". O que toca, com que variação e com que eco, está decidido no editor, e não no C++.

> [!analogia] O sonoplasta da radionovela
>
> O diretor não entende de chapas de metal nem de cocos batidos na mesa. Ele faz um **sinal**: "chuva". O **sonoplasta** decide se é arroz na peneira ou água no balde, se é chuva fraca ou temporal. Amanhã ele acha um som melhor e troca, e o diretor continua fazendo o **mesmo sinal**.

```animacao
sonoplasta-da-radio-cpp
```

## O que muda no trabalho

| Sem middleware | Com middleware |
| --- | --- |
| Volume no código; mudar exige compilar | Volume no editor, com o jogo aberto |
| `PlaySound(passo3)` | Evento "Passo", com piso e rapidez |
| Variação feita à mão | Lista de variações, sem repetir a última |
| Quem programa é o gargalo do som | Cada um na sua ferramenta |

Os dois se organizam de modo parecido:

| Ideia | FMOD | Wwise |
| --- | --- | --- |
| Algo aconteceu | *Event* | *Event* |
| Número que muda o som | *Parameter* | *RTPC* |
| Escolha entre tipos, como o piso | Parâmetro com rótulos | *Switch* |
| Pacote de sons | *Bank* | *SoundBank* |

## Como fica o código

Estes dois trechos são para ler. Eles precisam das bibliotecas e de um projeto de som criado no editor, e não foram executados aqui.

FMOD:

```cpp
FMOD::Studio::System* som = nullptr;
FMOD::Studio::System::create(&som);
som->initialize(512, FMOD_STUDIO_INIT_NORMAL, FMOD_INIT_NORMAL, nullptr);

FMOD::Studio::Bank* banco = nullptr;
som->loadBankFile("Master.bank", FMOD_STUDIO_LOAD_BANK_NORMAL, &banco);
som->loadBankFile("Master.strings.bank", FMOD_STUDIO_LOAD_BANK_NORMAL, &banco);   // os nomes dos eventos

FMOD::Studio::EventDescription* ficha = nullptr;
FMOD::Studio::EventInstance* motor = nullptr;
som->getEvent("event:/Faisca/Motor", &ficha);
ficha->createInstance(&motor);
motor->start();

motor->setParameterByName("Rapidez", 0.8f);   // no laço do jogo
som->update();                                // uma vez por quadro
```

Wwise:

```cpp
AK::SoundEngine::RegisterGameObj(FAISCA, "Faisca");
AK::SoundEngine::PostEvent("Tocar_Motor", FAISCA);
AK::SoundEngine::SetRTPCValue("Rapidez", 80.0f, FAISCA);
AK::SoundEngine::RenderAudio();               // uma vez por quadro
```

Repare no que **não** aparece: nenhum nome de arquivo, nenhum volume.

## Uma camada sua no meio

Não espalhe chamadas do FMOD por duzentos arquivos. Crie uma [interface](/conceitos/interfaces-e-dependencias-em-cpp) pequena. Você ganha testes sem som e liberdade para trocar de ferramenta:

```cpp som.h
#pragma once
#include <map>
#include <print>
#include <random>
#include <string>
#include <vector>

struct Som {                                                   // o que o jogo conhece
  virtual ~Som() = default;
  virtual void evento(const std::string& nome) = 0;
  virtual void numero(const std::string& nome, float valor) = 0;
};

// Uma versão pequena: escolhe a variação e escreve, no lugar de tocar.
class SomDeTeste : public Som {
 public:
  std::map<std::string, std::vector<std::string>> fichas;      // viria de um arquivo

  void evento(const std::string& nome) override {
    auto it = fichas.find(nome);
    if (it == fichas.end()) { std::println("AVISO: evento '{}' não existe", nome); return; }
    const auto& v = it->second;
    std::size_t i = sorte_() % v.size();
    if (v.size() > 1 && v[i] == ultimo_[nome]) i = (i + 1) % v.size();         // não repete a anterior
    ultimo_[nome] = v[i];
    std::println("{} -> {} (rapidez {})", nome, v[i], numeros_["rapidez"]);
  }
  void numero(const std::string& nome, float valor) override { numeros_[nome] = valor; }

 private:
  std::map<std::string, std::string> ultimo_;
  std::map<std::string, float> numeros_;
  std::mt19937 sorte_{4};
};
```

```cpp main.cpp
#include "som.h"

void andar(Som& som, int passos) {                             // a regra do jogo só conhece a interface
  for (int i = 0; i < passos; ++i) som.evento("passo");
}

int main() {
  SomDeTeste som;
  som.fichas = {{"passo", {"passo_a.wav", "passo_b.wav", "passo_c.wav"}}, {"pulo", {"pulo.wav"}}};
  som.numero("rapidez", 0.4f);
  andar(som, 5);
  som.evento("pulo");
  som.evento("pluo");
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
passo -> passo_b.wav (rapidez 0.4)
passo -> passo_a.wav (rapidez 0.4)
passo -> passo_b.wav (rapidez 0.4)
passo -> passo_c.wav (rapidez 0.4)
passo -> passo_a.wav (rapidez 0.4)
pulo -> pulo.wav (rapidez 0.4)
AVISO: evento 'pluo' não existe
```

Nunca saíram dois passos iguais seguidos, e o erro de digitação virou um aviso claro. Uma segunda classe, `SomFmod`, teria as mesmas duas funções chamando a biblioteca.

## Precisa mesmo?

| Projeto | Sugestão |
| --- | --- |
| Primeiro jogo, vinte sons | A biblioteca que você já usa |
| Música que reage, muitas variações | Um dos dois ajuda bastante |
| Há uma pessoa só para o som | Um dos dois, desde o começo |
| Unreal ou Godot | Veja antes o que a engine já traz |

Os dois são produtos **comerciais**. Ambos oferecem uma modalidade sem custo para projetos pequenos, com limite de orçamento e cadastro, e cobram dos maiores. Limites e preços mudam com o tempo. Leia a página de licenças de cada um **antes** de adotar, e de novo antes de publicar.

> [!nao] Nomes combinados
>
> O nome do evento é um contrato entre duas pessoas. Combinem um padrão, como `Faisca/Pulo`, e gerem a lista de nomes para o C++ a partir do projeto de som. Assim o erro de digitação aparece ao compilar.

> [!atencao] Banco que não foi carregado
>
> O evento existe, o código está certo, e não sai som. Quase sempre o **banco** não foi carregado, ou o projeto de som foi salvo sem gerar os bancos. Confira o resultado devolvido por cada chamada e registre no log.
