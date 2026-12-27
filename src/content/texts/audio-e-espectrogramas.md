> [!definicao]
>
> Som é o ar vibrando. O computador mede essa vibração milhares de vezes por segundo e guarda uma **fila de números**. Para uma rede, costuma ser melhor transformar a fila em um **espectrograma**: uma figura que mostra **quais frequências** soam **em cada momento**.

> [!analogia] A roda que gira para trás no filme
>
> No cinema, a roda do carro às vezes parece girar **para trás**. O carro está certo, e a câmera também. É que ela tira **poucas fotos por segundo**: entre uma e outra, a roda dá quase uma volta inteira, e o olho completa errado. Medir devagar demais inventa um movimento que **não existe**.

```animacao
roda-para-tras-ml
```

## Amostragem e aliasing

A **taxa de amostragem** é a quantidade de medidas por segundo, em hertz (Hz). Um som de 440 Hz vibra 440 vezes por segundo. Para registrá-lo, é preciso medir **mais que o dobro** disso. Metade da taxa é o limite, chamado **frequência de Nyquist**.

```py
import numpy as np

def mais_forte(freq, taxa):
    t = np.arange(taxa) / taxa  # um segundo
    espectro = np.abs(np.fft.rfft(np.sin(2 * np.pi * freq * t)))
    return np.fft.rfftfreq(taxa, 1 / taxa)[espectro.argmax()]

for taxa in (16000, 4000, 1000):
    print(
        f"som de 700 Hz medido {taxa:5} vezes por segundo -> parece {mais_forte(700, taxa):.0f} Hz"
    )
```

```text
som de 700 Hz medido 16000 vezes por segundo -> parece 700 Hz
som de 700 Hz medido  4000 vezes por segundo -> parece 700 Hz
som de 700 Hz medido  1000 vezes por segundo -> parece 300 Hz
```

Com 1.000 medidas, o som de 700 Hz virou um de **300 Hz**. É o **aliasing**, a roda girando para trás. Não há conserto depois da gravação. Por isso, antes de reduzir a taxa, passe um **filtro** que retire os agudos que não cabem. Bibliotecas de áudio fazem isso ao reamostrar; pular amostras com `x[::4]` não faz.

Para voz, 16.000 Hz é uma taxa muito usada. E toda gravação precisa estar na **taxa que o modelo espera**: a diferença não dá erro, só dá resposta ruim.

## FFT, STFT e espectrogramas mel

A **FFT** (transformada rápida de Fourier) responde: que notas há neste trecho? Vamos criar um som com um grave seguido de um agudo:

```py
taxa = 16000
t = np.arange(taxa) / taxa
som = np.where(t < 0.5, np.sin(2 * np.pi * 300 * t), np.sin(2 * np.pi * 2000 * t))

espectro = np.abs(np.fft.rfft(som))
freqs = np.fft.rfftfreq(len(som), 1 / taxa)
print("notas do som inteiro:", sorted(freqs[np.argsort(-espectro)[:2]].round().tolist()), "Hz")
```

```text
notas do som inteiro: [300.0, 2000.0] Hz
```

As duas notas apareceram, sem dizer **qual veio primeiro**. A **STFT** (*short-time*) corta o som em janelinhas sobrepostas e faz uma FFT em cada uma:

```py
import torch

janela, passo = 400, 160  # 25 ms de janela, a cada 10 ms
X = torch.stft(
    torch.tensor(som, dtype=torch.float32),
    n_fft=400,
    hop_length=passo,
    win_length=janela,
    window=torch.hann_window(janela),
    return_complex=True,
)
potencia = X.abs() ** 2
print("espectrograma:", tuple(potencia.shape), "= frequências x momentos")
for quadro in (20, 80):
    print(
        f"em {quadro * passo / taxa:.1f} s: {potencia[:, quadro].argmax().item() * taxa / 400:.0f} Hz"
    )
```

```text
espectrograma: (201, 101) = frequências x momentos
em 0.2 s: 280 Hz
em 0.8 s: 2000 Hz
```

Agora temos o **quando**. Só que a nota de 300 Hz saiu como 280. Com janela de 400 amostras, as frequências andam de **40 em 40 Hz** (16.000 ÷ 400), e 300 não está na lista. É uma troca: janela longa separa bem as notas e borra o tempo; janela curta faz o contrário.

O ouvido distingue bem 200 de 300 Hz e quase nada de 7.000 para 7.100. A **escala mel** imita isso: muitas faixas finas nos graves, poucas e largas nos agudos.

```py
mel = lambda f: 2595 * np.log10(1 + f / 700)
hz = lambda m: 700 * (10 ** (m / 2595) - 1)

def filtros_mel(n_mels=40, n_fft=400, taxa=16000):
    pontos = hz(np.linspace(mel(0), mel(taxa / 2), n_mels + 2))  # igualmente espaçados em mel
    f = np.fft.rfftfreq(n_fft, 1 / taxa)
    sobe = (f - pontos[:-2, None]) / (pontos[1:-1] - pontos[:-2])[:, None]
    desce = (pontos[2:, None] - f) / (pontos[2:] - pontos[1:-1])[:, None]
    return torch.tensor(np.maximum(0, np.minimum(sobe, desce)), dtype=torch.float32), pontos

F, pontos = filtros_mel()
logmel = torch.log(F @ potencia + 1e-6)
print("log-mel:", tuple(logmel.shape))
print(
    f"primeira faixa: {pontos[0]:.0f} a {pontos[2]:.0f} Hz | última: {pontos[-3]:.0f} a {pontos[-1]:.0f} Hz"
)
```

```text
log-mel: (40, 101)
primeira faixa: 0 a 92 Hz | última: 6994 a 8000 Hz
```

O **log** existe porque o ouvido também percebe volume por proporção. O resultado é uma “foto” de 40 × 101, e as [convoluções](/conceitos/convolucao-e-imagens) servem para ela.

## Normalização e aumento de dados

Uma pessoa fala perto do microfone, outra longe. **Normalize** para a rede não aprender distância:

```py
baixo, alto = logmel, torch.log(F @ (potencia * 100) + 1e-6)  # o mesmo som, 10 vezes mais forte
norma = lambda m: (m - m.mean()) / m.std()
print(
    f"diferença antes: {(alto - baixo).abs().mean():.2f} | depois: {(norma(alto) - norma(baixo)).abs().mean():.2f}"
)
```

```text
diferença antes: 1.96 | depois: 0.15
```

Para **variar** os exemplos no treino:

| Variação | No quê | Imita |
| --- | --- | --- |
| Somar ruído de fundo | Som | Rua, ventilador |
| Deslocar no tempo | Som | Fala que começa antes ou depois |
| Mudar o volume | Som | Distância do microfone |
| Apagar faixas de tempo e de frequência (*SpecAugment*) | Espectrograma | Falhas; impede de depender de um pedaço só |

```py
torch.manual_seed(42)

def apagar(m, faixas=8, tempo=20):
    m = m.clone()
    f, q = (
        torch.randint(0, m.shape[0] - faixas, (1,)).item(),
        torch.randint(0, m.shape[1] - tempo, (1,)).item(),
    )
    m[f : f + faixas], m[:, q : q + tempo] = m.mean(), m.mean()
    return m

print("pedaço apagado:", f"{(apagar(logmel) != logmel).float().mean():.0%} da figura")
```

```text
pedaço apagado: 36% da figura
```

> [!nao] Variação que muda a resposta
>
> Acelerar um áudio é bom para reconhecer palavras e ruim para reconhecer **quem** fala. Espelhar o espectrograma no tempo, como se faz com foto de gato, cria uma fala de trás para a frente.

> [!atencao] Separe por pessoa, e não por trecho
>
> Dez trechos da mesma pessoa no treino e no teste deixam a rede ganhar pontos reconhecendo a voz. É o mesmo [vazamento](/conceitos/pratica-classificar-imagens-proprias) das fotos do mesmo objeto.
