> [!definicao]
>
> ***Reranking*** (reordenação) é uma **segunda passada**: um modelo mais caro olha os 10 ou 20 primeiros candidatos, um por um, e refaz a ordem. O modelo costuma ser um ***cross-encoder***.

> [!analogia] Comprar um carro usado
>
> Você olha cinquenta anúncios em dez minutos: ano, preço, foto. Ninguém dirige cinquenta carros. Escolhe **cinco** e faz o ***test drive***. No volante, aparecem o barulho e a embreagem que a foto escondia. Só que o carro ótimo cujo anúncio você **pulou** não está na lista, e nenhum *test drive* vai trazê-lo de volta.

```animacao
carro-usado-ml
```

## Cross-encoder: o par lido junto

Na busca densa, a pergunta e o trecho viram vetores **separados**. O trecho foi resumido antes de a pergunta existir. O cross-encoder lê os dois **na mesma entrada** e devolve uma nota para aquele par. Enxerga mais, e nada pode ser calculado de véspera. A comparação completa está em [bi-encoder e cross-encoder](/conceitos/bi-encoder-e-cross-encoder).

O arquivo `reordenar.py` carrega um pequeno, multilíngue, com licença Apache 2.0:

```py reordenar.py
import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

REPO = "cross-encoder/mmarco-mMiniLMv2-L12-H384-v1"
REV = "1427fd652930e4ba29e8149678df786c240d8825"

class Reordenador:
    def __init__(self):
        self.tok = Tokenizer.from_file(hf_hub_download(REPO, "tokenizer.json", revision=REV))
        self.tok.enable_truncation(512)
        self.tok.enable_padding(pad_id=1, pad_token="<pad>")
        op = ort.SessionOptions()
        op.intra_op_num_threads = 3
        self.rede = ort.InferenceSession(
            hf_hub_download(REPO, "onnx/model_quint8_avx2.onnx", revision=REV), op)
        self.entradas = {e.name for e in self.rede.get_inputs()}

    def __call__(self, pergunta, trechos):
        fichas = self.tok.encode_batch([(pergunta, t) for t in trechos])     # o par entra junto
        ids = np.array([f.ids for f in fichas], dtype=np.int64)
        dados = {"input_ids": ids, "token_type_ids": np.zeros_like(ids),
                 "attention_mask": np.array([f.attention_mask for f in fichas], dtype=np.int64)}
        nota = self.rede.run(None, {k: v for k, v in dados.items() if k in self.entradas})[0]
        return nota[:, 0]
```

Veja um caso em que ele ajuda. O acervo vem da [prática dos dois modelos](/conceitos/pratica-dois-modelos-de-embedding):

```py reranking.py
import time
import numpy as np
from acervo import ACERVO, IDS, TEXTOS, COM_RESPOSTA
from reordenar import Reordenador
from vetores import Codificador

codificar, reordenar = Codificador("e5"), Reordenador()
V = codificar(TEXTOS)

def densa(pergunta, k):
    return list(np.argsort(-(V @ codificar([pergunta], pergunta=True)[0]))[:k])

def com_reranking(pergunta, iniciais, finais):
    cand = densa(pergunta, iniciais)
    notas = reordenar(pergunta, [TEXTOS[i] for i in cand])
    return [cand[i] for i in np.argsort(-notas)[:finais]]

pergunta = "como baixo a lista das minhas cartas numa planilha?"
print("densa:    ", [ACERVO[i]["titulo"] for i in densa(pergunta, 3)])
print("reranking:", [ACERVO[i]["titulo"] for i in com_reranking(pergunta, 10, 3)])
```

```text
densa:     ['Cartas duplicadas', 'Plano Sabiá', 'Papéis de usuário']
reranking: ['Exportar o acervo em CSV', 'Cadastrar carta por foto', 'Cartas duplicadas']
```

A exportação em CSV estava em sétimo lugar e foi para o topo.

## Quantos entram, quantos ficam

São dois números. O **inicial** diz quantos candidatos o reranker lê. O **corte final** diz quantos vão para o contexto. Vamos medir nas 34 perguntas com resposta:

```py reranking.py
def acerto(funcao, k):
    return sum(
        any(IDS[i] in p["evidencias"] for i in funcao(p["pergunta"])[:k]) for p in COM_RESPOSTA
    )

print(
    f"sem reranking   1º {acerto(lambda q: densa(q, 3), 1)}, top 3 {acerto(lambda q: densa(q, 3), 3)}"
)
for iniciais in (5, 10, 20):
    t = time.perf_counter()
    respostas = {p["pergunta"]: com_reranking(p["pergunta"], iniciais, 3) for p in COM_RESPOSTA}
    ms = (time.perf_counter() - t) / len(COM_RESPOSTA) * 1000
    print(
        f"{iniciais:>2} candidatos   1º {acerto(respostas.get, 1)}, top 3 {acerto(respostas.get, 3)}"
        f" | {ms:.0f} ms por pergunta"
    )
```

```text
sem reranking   1º 29, top 3 33
 5 candidatos   1º 29, top 3 32 | 49 ms por pergunta
10 candidatos   1º 31, top 3 32 | 82 ms por pergunta
20 candidatos   1º 28, top 3 32 | 169 ms por pergunta
```

Aí está um resultado que propaganda nenhuma mostra: neste acervo, o reranker **quase não mudou** o placar. Com 10 candidatos, ganhou duas perguntas no 1º lugar e perdeu uma no top 3. Com 20, leu mais e **piorou**. São diferenças de uma ou duas perguntas em 34, ou seja, um empate. O modelo é pequeno, foi treinado com textos traduzidos por máquina e enfrenta uma busca densa que já ia bem.

Em outros acervos, a mesma peça é a que mais ajuda. A regra é medir **no seu** antes de pagar por ela.

## Custo e timeout

O tempo sobe junto com o número de candidatos: cada par é uma leitura completa. Numa busca com alguém esperando, combine um **prazo** e um **plano B**. O plano B existe de graça: é a ordem que você já tinha.

```py reranking.py
from concurrent.futures import ThreadPoolExecutor, TimeoutError

equipe = ThreadPoolExecutor(1)

def com_prazo(pergunta, cand, reranker, prazo):
    tarefa = equipe.submit(reranker, pergunta, cand)
    try:
        return tarefa.result(timeout=prazo), "reranking"
    except TimeoutError:
        return cand, "ordem original"

def lento(pergunta, cand):
    time.sleep(0.3)
    return cand[::-1]

print(com_prazo("x", ["a", "b", "c"], lento, prazo=1.0))
print(com_prazo("x", ["a", "b", "c"], lento, prazo=0.05))
```

```text
(['c', 'b', 'a'], 'reranking')
(['a', 'b', 'c'], 'ordem original')
```

O usuário recebeu resposta nos dois casos. Registre quantas vezes o plano B entrou: se for um terço das consultas, o reranker está grande demais. E atenção: o prazo libera **quem espera**, mas a tarefa atrasada continua ocupando a máquina.

> [!sim] Reranker também passa pelo filtro
>
> Só entregue a ele trechos que a pessoa pode ler. Se o serviço for externo, os textos **saem** da sua casa a cada pergunta.

> [!nao] Usar a nota como certeza
>
> A nota do cross-encoder ordena. Se 3,2 é “bom” ou “ruim”, só os seus exemplos dizem.

> [!atencao] Conserte antes o que vem antes
>
> O reranker não encontra nada, só arruma. Se o documento certo não está entre os 20 candidatos, o defeito é da busca, do corte ou do texto. A [prática das quatro buscas](/conceitos/pratica-quatro-buscas) mostra como descobrir.
