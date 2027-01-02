> [!definicao]
>
> A raylib separa o som em dois tipos. **Sound** é um efeito curto, como um pulo ou uma moeda, guardado inteiro na memória. **Music** é uma faixa longa, lida do disco **aos pedaços** enquanto toca.

> [!analogia] O apito e o rio
>
> O **apito** do seu Tião cabe no bolso: é pegar e soprar, na hora. Já o barulho do **riacho** que passa atrás da oficina não cabe em bolso nenhum. Ele chega um balde por vez, e alguém precisa continuar trazendo os baldes. Efeito é apito. Música é riacho.

```animacao
apito-e-riacho-cpp
```

## O mínimo para ouvir algo

```cpp
InitWindow(640, 360, "Som");
InitAudioDevice();                              // liga a placa de som

Sound pulo = LoadSound("pulo.wav");
Music tema = LoadMusicStream("tema.ogg");
PlayMusicStream(tema);

while (!WindowShouldClose()) {
  UpdateMusicStream(tema);                      // traz o próximo balde
  if (IsKeyPressed(KEY_SPACE)) PlaySound(pulo); // sopra o apito
  // ... atualizar e desenhar
}

UnloadSound(pulo);
UnloadMusicStream(tema);
CloseAudioDevice();
CloseWindow();
```

A linha mais esquecida é `UpdateMusicStream`. Sem ela, a música toca um instante e **para**, ou fica repetindo um soluço.

| | Sound | Music |
| --- | --- | --- |
| Duração típica | Menos de 10 segundos | Minutos |
| Memória | O som inteiro, já aberto | Só um pedaço |
| Tocar | `PlaySound` | `PlayMusicStream`, com atualização por quadro |
| Repetir | Você chama de novo | Sozinha, com `looping` ligado |
| Formato comum | `.wav` | `.ogg` ou `.mp3` |

## Fabricar um efeito

Som é uma fila de números: quanto o alto-falante deve ir para a frente ou para trás em cada instante. Uma onda que sobe de tom vira um "pulo" de jogo antigo. Assim você testa sem procurar arquivo:

```cpp efeito.cpp
#include <raylib.h>
#include <cmath>
#include <cstdint>
#include <numbers>
#include <print>
#include <vector>

Wave subida(float inicio, float fim, float segundos) {
  const int ritmo = 44100;                                  // números por segundo
  int total = int(ritmo * segundos);
  auto* dados = static_cast<std::int16_t*>(MemAlloc(total * sizeof(std::int16_t)));
  float fase = 0;
  for (int i = 0; i < total; ++i) {
    float t = float(i) / total;                             // de 0 a 1
    fase += 2 * std::numbers::pi_v<float> * (inicio + (fim - inicio) * t) / ritmo;
    float onda = std::sin(fase) > 0 ? 1.0f : -1.0f;         // onda quadrada: som de videogame
    dados[i] = std::int16_t(onda * (1 - t) * 8000);         // vai sumindo
  }
  return {.frameCount = unsigned(total), .sampleRate = ritmo, .sampleSize = 16,
          .channels = 1, .data = dados};
}

int main() {
  SetTraceLogLevel(LOG_WARNING);                            // só avisos, sem relatório
  InitAudioDevice();
  Wave onda = subida(300, 900, 0.18f);
  ExportWave(onda, "pulo.wav");                             // para usar depois
  Sound pulo = LoadSoundFromWave(onda);
  UnloadWave(onda);

  PlaySound(pulo);
  std::println("tocando: {}", IsSoundPlaying(pulo));
  WaitTime(0.4);
  std::println("depois de 0,4 s: {}", IsSoundPlaying(pulo));
  UnloadSound(pulo);
  CloseAudioDevice();
}
```

```bash
g++ -std=c++23 efeito.cpp -o efeito -lraylib && ./efeito
```

```text saída
tocando: true
depois de 0,4 s: false
```

O `WaitTime` só está ali porque este programa não tem laço. Em um jogo, nunca espere um som acabar.

Como números viram som, e o que é onda quadrada, está em [Como o som digital funciona](/conceitos/como-o-som-digital-funciona).

## O mesmo som sobre ele mesmo

`PlaySound` recomeça o som do início. Em uma rajada de tiros, cada tiro corta o anterior. Para deixá-los se sobrepor, crie cópias leves com `LoadSoundAlias`, que dividem os mesmos dados, e use uma por vez:

```cpp
class SomRepetido {
  Sound original;
  std::array<Sound, 8> copias;
  std::size_t vez = 0;
 public:
  explicit SomRepetido(const char* arquivo) : original(LoadSound(arquivo)) {
    for (auto& c : copias) c = LoadSoundAlias(original);
  }
  ~SomRepetido() {
    for (auto& c : copias) UnloadSoundAlias(c);      // primeiro as cópias
    UnloadSound(original);
  }
  SomRepetido(const SomRepetido&) = delete;
  SomRepetido& operator=(const SomRepetido&) = delete;

  void tocar() {
    Sound& s = copias[vez];
    vez = (vez + 1) % copias.size();
    SetSoundPitch(s, 0.95f + GetRandomValue(0, 10) / 100.0f);   // de 0,95 a 1,05
    PlaySound(s);
  }
};
```

O `SetSoundPitch` com um sorteio pequeno é um truque de ouro. O ouvido percebe na hora quando o **mesmo** passo se repete vinte vezes. Com 5% de variação, parece natural.

## Volumes

| Função | Muda |
| --- | --- |
| `SetMasterVolume(v)` | Tudo |
| `SetMusicVolume(m, v)` | Uma música |
| `SetSoundVolume(s, v)` | Um efeito |
| `SetSoundPan(s, p)` | O lado: -1 esquerda, 0 meio, 1 direita |

Guarde dois números nas opções, um para música e outro para efeitos, de 0 a 1. Muita gente joga ouvindo outra coisa e vai querer a música em zero **com** os efeitos ligados.

Na pausa, `PauseMusicStream` e `ResumeMusicStream` param e continuam do mesmo ponto.

> [!nao] De onde tirar sons
>
> Há bancos com licença livre, mas leia a licença de cada arquivo: alguns pedem o nome do autor nos créditos e outros proíbem uso em jogo vendido. Mais sobre isso em [Direitos autorais e licenças](/conceitos/direitos-autorais-licencas-e-marcas).

> [!atencao] Som que só você conhece
>
> Nunca deixe uma informação importante **apenas** no som, como "ouça o bip antes da explosão". Há quem não escute e quem jogue no mudo. Junte sempre um sinal na tela.
