> [!definicao]
>
> Uma **rede recorrente** (*RNN*) lê uma sequência **um passo por vez** e carrega um resumo do que já viu, o **estado oculto**. A mesma rede, com os mesmos pesos, é usada em todos os passos.

> [!analogia] O caderninho da novela
>
> Você não lembra cada cena de 150 capítulos. Tem um **caderninho** de uma página. A cada capítulo, **risca** o que não importa mais, **anota** a novidade e segue. Quando alguém pergunta “quem é o pai da Júlia?”, a resposta sai da página, e não da novela inteira. Se a página é pequena e a anotação é do capítulo 1, talvez já tenha sido riscada.

```animacao
caderninho-da-novela-ml
```

## Janelas, padding e máscaras

Sequências longas são cortadas em **janelas**: 24 horas para trás, uma hora para a frente. Sequências de tamanhos diferentes recebem **enchimento** (*padding*) e uma **máscara** que diz o que é de verdade:

```py
import torch
from torch import nn
from torch.nn.utils.rnn import pad_sequence, pack_padded_sequence

serie = torch.arange(10.0)
print("janelas de 4:", serie.unfold(0, 4, 3).tolist())

frases = [torch.tensor([5, 2, 9, 4]), torch.tensor([7, 1])]
lote = pad_sequence(frases, batch_first=True)
mascara = torch.arange(lote.shape[1]) < torch.tensor([[4], [2]])
print(lote.tolist(), mascara.int().tolist())
```

```text
janelas de 4: [[0.0, 1.0, 2.0, 3.0], [3.0, 4.0, 5.0, 6.0], [6.0, 7.0, 8.0, 9.0]]
[[5, 2, 9, 4], [7, 1, 0, 0]] [[1, 1, 1, 1], [1, 1, 0, 0]]
```

O passo de 3 entre janelas de 4 deixa um número repetido entre vizinhas. Guarde esse detalhe: janela sobreposta não pode ficar metade no treino e metade no teste.

E se a rede ler o enchimento como se fosse dado?

```py
torch.manual_seed(42)
emb, gru = nn.Embedding(10, 4), nn.GRU(4, 3, batch_first=True)
arruma = lambda t: [round(v, 3) for v in t.tolist()]
with torch.no_grad():
    sozinha = gru(emb(frases[1][None]))[1][0, 0]
    com_zeros = gru(emb(lote))[1][0, 1]
    pacote = pack_padded_sequence(emb(lote), lengths=torch.tensor([4, 2]), batch_first=True)
    empacotada = gru(pacote)[1][0, 1]
print("frase curta sozinha: ", arruma(sozinha))
print("lendo os zeros:      ", arruma(com_zeros))
print("com pack_padded:     ", arruma(empacotada))
```

```text
frase curta sozinha:  [-0.422, 0.162, -0.678]
lendo os zeros:       [-0.807, 0.709, -0.684]
com pack_padded:      [-0.422, 0.162, -0.678]
```

O `pack_padded_sequence` para cada frase no tamanho certo. Sem ele, a memória da frase curta foi mexida por dois passos de nada.

## RNN, LSTM e GRU

A **RNN** básica faz uma conta por passo:

```text
h novo = tanh( W × entrada + U × h anterior + b )
```

```py
rnn = nn.RNN(2, 3)
x = torch.randn(5, 1, 2)  # 5 instantes, 2 medidas
h = torch.zeros(1, 3)
with torch.no_grad():
    for passo in x:
        h = torch.tanh(
            passo @ rnn.weight_ih_l0.T
            + h @ rnn.weight_hh_l0.T
            + rnn.bias_ih_l0
            + rnn.bias_hh_l0
        )
    print("igual ao nn.RNN?", torch.allclose(h, rnn(x)[1][0], atol=1e-6))
```

```text
igual ao nn.RNN? True
```

O problema: a página é **reescrita inteira** a cada passo. As versões com **portões** (*gates*) aprendem o que preservar. Cada portão é uma sigmoide, de 0 (fechado) a 1 (aberto).

| | Portões | Memória | Pesos (entrada 32, memória 64) |
| --- | --- | --- | --- |
| **RNN** | Nenhum | Uma página | 6.272 |
| **GRU** | Atualizar e reiniciar | Uma página | 18.816 |
| **LSTM** | Esquecer, anotar e mostrar | Duas: a de longo prazo e a que se mostra | 25.088 |

```py
for nome, tipo in [("RNN", nn.RNN), ("GRU", nn.GRU), ("LSTM", nn.LSTM)]:
    print(nome, sum(p.numel() for p in tipo(32, 64).parameters()))
```

```text
RNN 6272
GRU 18816
LSTM 25088
```

A GRU é a LSTM enxuta. No desempenho, uma ou outra ganha conforme o problema: teste as duas.

## Backpropagation através do tempo

Para treinar, a rede é **desenrolada**: cada instante vira uma camada. A volta percorre todas, do último instante ao primeiro. É o *backpropagation through time*, **BPTT**. Uma sequência de 200 passos se comporta como uma rede de 200 camadas, e o gradiente [some ou explode](/conceitos/depurar-o-treino-de-redes) do mesmo jeito.

Vamos medir o que isso custa. A tarefa: o primeiro número da sequência é 0 ou 1, o resto é ruído. No fim, a rede precisa dizer **qual era o primeiro**.

```py
def lembrar(nome, distancia, semente):
    torch.manual_seed(semente)
    rede, saida = (nn.RNN if nome == "RNN" else nn.GRU)(1, 32, batch_first=True), nn.Linear(
        32, 1
    )
    if nome == "GRU aberta":
        with torch.no_grad():
            rede.bias_ih_l0[32:64] = 4.0  # o portão começa em "guarde o que tem"
    ps = [*rede.parameters(), *saida.parameters()]
    otim = torch.optim.Adam(ps, lr=0.01)

    def lote(n):
        x, y = torch.randn(n, distancia, 1) * 0.3, torch.randint(0, 2, (n, 1)).float()
        x[:, 0] = y * 2 - 1
        return x, y

    for _ in range(300):
        x, y = lote(64)
        perda = nn.functional.binary_cross_entropy_with_logits(saida(rede(x)[0][:, -1]), y)
        otim.zero_grad()
        perda.backward()
        nn.utils.clip_grad_norm_(ps, 1.0)
        otim.step()
    with torch.no_grad():
        x, y = lote(1000)
        return ((saida(rede(x)[0][:, -1]) > 0) == (y == 1)).float().mean().item()

for d in (10, 100):
    for nome in ("RNN", "GRU", "GRU aberta"):
        print(
            f"distância {d:3} | {nome:<10} | acerto em 3 sementes:",
            " ".join(f"{lembrar(nome, d, s):4.0%}" for s in range(3)),
        )
```

```text
distância  10 | RNN        | acerto em 3 sementes: 100% 100% 100%
distância  10 | GRU        | acerto em 3 sementes: 100% 100% 100%
distância  10 | GRU aberta | acerto em 3 sementes: 100% 100% 100%
distância 100 | RNN        | acerto em 3 sementes:  49%  50% 100%
distância 100 | GRU        | acerto em 3 sementes:  49%  50%  50%
distância 100 | GRU aberta | acerto em 3 sementes: 100% 100% 100%
```

A dez passos, todas acertam. A cem, a RNN depende da **sorte**. A surpresa é a GRU padrão: ela fracassa nas três. Os portões dela começam **meio fechados**, a memória perde cerca de metade a cada passo, e 0,5 multiplicado cem vezes dá quase nada. Bastou começar com o portão **aberto** para acertar sempre.

A lição: o portão **pode** guardar por muito tempo, e o treino precisa de um empurrão para descobrir isso. Na LSTM, o truque equivalente é começar com o viés do portão de esquecer mais alto.

Em sequências enormes, usa-se o **BPTT truncado**: a memória segue adiante, e a volta é cortada a cada tantos passos com `h = h.detach()`. A memória do computador agradece. O preço é que a rede não aprende ligações mais longas que o corte.

> [!sim] Prefira GRU ou LSTM à RNN pura
>
> A RNN básica serve para entender a ideia. Junte sempre o corte de gradiente (`clip_grad_norm_`), porque explosões são comuns em sequências.

> [!atencao] E os Transformers?
>
> Eles tomaram o lugar das redes recorrentes em texto, porque olham a sequência toda [de uma vez](/conceitos/atencao-em-transformers) e aproveitam melhor a placa de vídeo. As recorrentes ainda têm lugar em sinais ao vivo e aparelhos pequenos: a memória é de tamanho fixo, e cada passo novo custa sempre o mesmo.
