> [!definicao]
>
> O **motor de inferência** (*runtime*) é o programa que executa o modelo já treinado. O **ONNX Runtime** é um motor de uso geral. O **vLLM** é um servidor especializado em modelos de linguagem.

> [!analogia] O vídeo da formatura
>
> Quem editou usou um programa pesado, cheio de botões. Para os parentes, ele **exporta** um arquivo comum, que toca na TV, no celular e no computador, sem o programa. Essa é a ideia do ONNX. Já um **cinema** só passa filmes, e tem sala, tela e som feitos para isso: é o vLLM. E, quando a procura dobra, a saída é abrir **outra sala** com o mesmo filme, e não cortar a tela ao meio.

```animacao
video-da-formatura-ml
```

## ONNX Runtime

O PyTorch é ótimo para treinar, e pesado para só prever. O **ONNX** é um formato aberto que descreve as contas do modelo. Exporte uma vez e rode com o ONNX Runtime, que existe para Python, Node.js, Java, C#, celular e navegador.

```py
import os, time, warnings, logging

warnings.filterwarnings("ignore")
logging.disable(logging.WARNING)
import numpy as np, torch, onnxruntime as ort  # pip install torch onnx onnxscript onnxruntime

torch.manual_seed(70)
rede = torch.nn.Sequential(
    torch.nn.Linear(64, 1024),
    torch.nn.ReLU(),
    torch.nn.Linear(1024, 1024),
    torch.nn.ReLU(),
    torch.nn.Linear(1024, 2),
).eval()
lote = {"input": {0: torch.export.Dim("lote")}}  # o tamanho do lote pode variar
torch.onnx.export(
    rede,
    (torch.randn(4, 64),),
    "rede.onnx",
    input_names=["x"],
    output_names=["y"],
    dynamic_shapes=lote,
    external_data=False,
    verbose=False,
)

X = np.random.default_rng(70).standard_normal((512, 64), dtype="float32")
sessao = ort.InferenceSession("rede.onnx", providers=["CPUExecutionProvider"])
onnx, original = sessao.run(None, {"x": X})[0], rede(torch.tensor(X)).detach().numpy()
print(
    "entrada:",
    sessao.get_inputs()[0].shape,
    "| arquivo:",
    round(os.path.getsize("rede.onnx") / 1e6, 1),
    "MB",
)
print(
    f"maior diferença: {np.abs(onnx - original).max():.0e} | mesma classe em {(onnx.argmax(1) == original.argmax(1)).mean():.0%}"
)
```

```text
entrada: ['lote', 64] | arquivo: 4.5 MB
maior diferença: 1e-07 | mesma classe em 100%
```

Exportou, **comparou**. A diferença minúscula vem do arredondamento. O erro comum é outro: exportar só a rede e esquecer o preparo dos dados. O arquivo não sabe normalizar nada que não esteja dentro dele.

O ONNX Runtime também [quantiza](/conceitos/memoria-e-qlora), trocando números de 32 bits por 8:

```py
from onnxruntime.quantization import quantize_dynamic

quantize_dynamic("rede.onnx", "rede8.onnx")
s8 = ort.InferenceSession("rede8.onnx", providers=["CPUExecutionProvider"])
y8 = s8.run(None, {"x": X})[0]
print(
    f"{os.path.getsize('rede8.onnx') / 1e6:.1f} MB | mesma classe em {(y8.argmax(1) == original.argmax(1)).mean():.1%}"
)
```

```text
1.1 MB | mesma classe em 99.6%
```

Quatro vezes menor, com algumas respostas trocadas. A rede do exemplo tem pesos sorteados, e muitas contas ficam perto do empate. No seu modelo, meça a métrica que importa antes de aceitar.

## vLLM

Um LLM precisa de batching contínuo, KV cache e cache de prefixo. O **vLLM** traz tudo isso e conversa no formato da API da OpenAI, que muitos programas já conhecem. Ele roda em Linux e foi feito para GPU. Os comandos abaixo vêm da [documentação oficial](https://docs.vllm.ai/en/stable/) e **não foram executados** aqui, por falta de GPU:

```bash
pip install vllm
vllm serve HuggingFaceTB/SmolLM2-135M-Instruct --host 127.0.0.1 --port 8000 --api-key "$CHAVE" \
  --max-model-len 4096 --max-num-seqs 64 --gpu-memory-utilization 0.9
```

```bash
curl http://127.0.0.1:8000/v1/chat/completions -H "Authorization: Bearer $CHAVE" -H "Content-Type: application/json" \
  -d '{"model": "HuggingFaceTB/SmolLM2-135M-Instruct", "messages": [{"role": "user", "content": "Olá!"}], "max_tokens": 50}'
```

Os botões que mais importam:

| Opção | O que faz |
| --- | --- |
| `--max-model-len` | Limite de tokens por conversa. Menor, cabem mais conversas |
| `--max-num-seqs` | Quantas conversas no mesmo passo |
| `--max-num-batched-tokens` | Tokens por passo. Maior favorece a primeira palavra e a vazão; menor, o ritmo das seguintes |
| `--gpu-memory-utilization` | Fração da placa que ele pode ocupar |

Quando o cache não cabe, o vLLM **interrompe** alguns pedidos e os recalcula depois. Funciona, e fica lento. Se isso aparece muito nos registros, reduza as conversas simultâneas ou o tamanho delas. E a chave de API é um portão simples: deixe o servidor na rede interna, com a [camada de produto](/conceitos/topologia-nestjs-e-python) na frente.

## CPU, GPU e paralelismo por réplica

Precisa de GPU? Depende do modelo:

- **Tabela, árvore, regressão, rede pequena**: processador comum. A GPU perderia tempo levando os dados até ela.
- **Embeddings e classificadores de texto**: processador para pouco volume, GPU para muito.
- **LLM com várias conversas**: GPU, quase sempre.

E para crescer, há dois caminhos. **Réplicas** são cópias inteiras do modelo, cada uma atendendo os seus pedidos. **Dividir o modelo** entre placas (paralelismo de tensor) serve quando ele **não cabe** em uma só. Com três núcleos, compare uma cópia usando os três e três cópias usando um cada:

```py
from concurrent.futures import ThreadPoolExecutor

def vazao(copias, nucleos, pedidos=3000):
    o = ort.SessionOptions()
    o.intra_op_num_threads = nucleos
    o.inter_op_num_threads = 1
    s = [
        ort.InferenceSession("rede.onnx", o, providers=["CPUExecutionProvider"])
        for _ in range(copias)
    ]

    def trabalhar(k):
        for _ in range(pedidos // copias):
            s[k].run(None, {"x": X[:32]})

    for k in range(copias):
        s[k].run(None, {"x": X[:32]})  # aquecimento
    t = time.perf_counter()
    with ThreadPoolExecutor(copias) as e:
        list(e.map(trabalhar, range(copias)))
    return pedidos / (time.perf_counter() - t)

for copias, nucleos in ((1, 1), (1, 3), (3, 1)):
    print(
        f"{copias} cópia(s) x {nucleos} núcleo(s): {vazao(copias, nucleos):>6.0f} lotes por segundo"
    )
```

```text
1 cópia(s) x 1 núcleo(s):   1485 lotes por segundo
1 cópia(s) x 3 núcleo(s):   3255 lotes por segundo
3 cópia(s) x 1 núcleo(s):   3681 lotes por segundo
```

As duas formas usam os três núcleos e passam longe de uma cópia com um. A diferença entre elas foi pequena e muda de uma execução para outra. O que não muda é o custo: três cópias ocupam **três vezes a memória**. Em troca, se uma cai, sobram duas.

> [!sim] Comece pelo mais simples que atende
>
> Um modelo de tabela no mesmo processo da API atende muita gente. Um motor especializado entra quando a medição pedir.

> [!nao] Somar núcleos sem configurar
>
> Cada cópia tenta usar **todos** os núcleos por padrão. Quatro cópias em quatro núcleos criam dezesseis linhas de trabalho brigando, e tudo fica mais lento.

> [!atencao] Fixe a versão do motor junto com a do modelo
>
> Uma atualização do motor pode mudar o arredondamento, a velocidade e até o texto gerado. Ela merece o mesmo teste de um modelo novo.
