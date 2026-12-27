> [!definicao]
>
> Neste projeto, você faz **dois experimentos**. No primeiro, treina um modelo de linguagem **do zero** e o compara com bigramas. No segundo, pega um modelo **pronto** e compara usá-lo com **prompt** ou adaptá-lo com **LoRA**. Junta as etapas 7, 8 e 11.

> [!analogia] Dois ajudantes na cozinha
>
> O primeiro **nunca viu uma cozinha**. Lendo só o seu caderno de receitas, ele aprende que depois de “uma pitada de” vem “sal”. É bonito de ver, e ele não sabe cozinhar. O segundo já trabalhou em **mil restaurantes**. Você pode lhe dar um **bilhete** a cada pedido ou uma **tarde de treino** no seu jeito de servir.

```animacao
dois-ajudantes-na-cozinha-ml
```

## O que entregar

- [ ] Tokenizador, configuração, *checkpoint* e script de inferência
- [ ] Tabela 1: perda de teste **por token**, bigramas contra Transformer
- [ ] Tabela 2: F1 **por campo**, JSON válido e memória, prompt contra LoRA
- [ ] Cinco falhas comentadas

## 1. Os documentos, em famílias

Use textos **seus** ou com permissão. Aqui, um gerador cria avisos de manutenção. Cada aviso tem uma **revisão** quase igual, como acontece com documentos de verdade:

```py textos.py
import json, random

r = random.Random(101)
e = r.choice
SERV = [
    "o servidor de arquivos",
    "a rede do segundo andar",
    "o sistema de ponto",
    "a impressora da recepção",
    "o banco de dados",
    "o portão da garagem",
    "o site da loja",
    "a central telefônica",
]
FAZ = [
    "será reiniciado",
    "ficará fora do ar",
    "passará por limpeza",
    "vai receber uma peça nova",
    "terá a senha trocada",
    "será mudado de sala",
]
PORQUE = [
    "porque o disco está quase cheio",
    "por causa do barulho relatado",
    "para corrigir uma falha de segurança",
    "a pedido da diretoria",
    "depois da queda de energia",
    "porque a garantia termina este mês",
]
FIM = [
    "Salve o seu trabalho antes.",
    "Ninguém precisa fazer nada.",
    "Em caso de dúvida, procure o plantão.",
    "Use a entrada lateral.",
    "O acesso volta sozinho.",
    "Avise os colegas de turno.",
]

def aviso():
    f1 = f"Na {e(['segunda', 'terça', 'quarta', 'quinta', 'sexta'])}, às {r.randint(6, 22)}h, {e(SERV)} {e(FAZ)} {e(PORQUE)}."
    return f"{f1} O trabalho deve levar {r.randint(1, 9)} horas. {' '.join(r.sample(FIM, r.randint(1, 3)))}"

def revisar(t):
    return "Revisado: " + t.replace("deve levar", "pode levar") + " " + e(FIM)

familias = [[t := aviso(), revisar(t)] for _ in range(500)]
r.shuffle(familias)
treino, valida, teste = familias[:400], familias[400:450], familias[450:]
print(treino[0][0])
print(treino[0][1])
```

```text
Na segunda, às 11h, o portão da garagem vai receber uma peça nova depois da queda de energia. O trabalho deve levar 5 horas. Salve o seu trabalho antes. O acesso volta sozinho.
Revisado: Na segunda, às 11h, o portão da garagem vai receber uma peça nova depois da queda de energia. O trabalho pode levar 5 horas. Salve o seu trabalho antes. O acesso volta sozinho. O acesso volta sozinho.
```

A divisão é por **família**: o aviso e a revisão vão juntos.

## 2. O tokenizador, só com o treino

```py lm.py
import torch
from torch import nn
from tokenizers import Tokenizer, decoders, models, pre_tokenizers, trainers

tk = Tokenizer(models.BPE(unk_token="[?]"))
tk.pre_tokenizer, tk.decoder = pre_tokenizers.Metaspace(), decoders.Metaspace()
tk.train_from_iterator(
    [t for f in treino for t in f],
    trainers.BpeTrainer(vocab_size=400, special_tokens=["[?]", "[FIM]"], show_progress=False),
)
tk.save("tokenizador.json")
V, FIM_ID = tk.get_vocab_size(), tk.token_to_id("[FIM]")

def ids(fams):
    return torch.tensor([i for f in fams for t in f for i in tk.encode(t).ids + [FIM_ID]])

dt, dv, ds = ids(treino), ids(valida), ids(teste)
print(V, "tokens no vocabulário |", len(dt), "no treino |", tk.encode(teste[0][0]).tokens[:9])
```

```text
400 tokens no vocabulário | 29885 no treino | ['▁Na', '▁terça,', '▁às', '▁1', '2h,', '▁o', '▁banco', '▁de', '▁dados']
```

## 3. Experimento 1: bigramas contra Transformer

Mesmo vocabulário, mesmos textos, mesma medida: a [entropia cruzada](/conceitos/entropia-e-divergencia-kl) média por token.

```py lm.py
conta = torch.ones(V, V) * 0.05  # um tiquinho para pares nunca vistos
conta.index_put_((dt[:-1], dt[1:]), torch.ones(len(dt) - 1), accumulate=True)
logp = (conta / conta.sum(1, keepdim=True)).log()

def perda_bigrama(d):
    return -logp[d[:-1], d[1:]].mean().item()

CFG = {"vocab": V, "dim": 96, "cabecas": 4, "camadas": 2, "janela": 64}
json.dump(CFG, open("config.json", "w"))

class Pequeno(nn.Module):
    def __init__(self, c):
        super().__init__()
        d = c["dim"]
        self.tok, self.pos = nn.Embedding(c["vocab"], d), nn.Embedding(c["janela"], d)
        camada = nn.TransformerEncoderLayer(
            d, c["cabecas"], 4 * d, 0.1, "gelu", batch_first=True, norm_first=True
        )
        self.corpo = nn.TransformerEncoder(
            camada, c["camadas"], nn.LayerNorm(d), enable_nested_tensor=False
        )
        self.saida = nn.Linear(d, c["vocab"])

    def forward(self, x):
        n = x.shape[1]
        mascara = nn.Transformer.generate_square_subsequent_mask(n)  # não olha o futuro
        return self.saida(
            self.corpo(self.tok(x) + self.pos(torch.arange(n)), mask=mascara, is_causal=True)
        )

def perda_rede(m, d):
    m.eval()
    x = d[: (len(d) - 1) // 64 * 64 + 1]
    with torch.no_grad():
        return nn.functional.cross_entropy(m(x[:-1].view(-1, 64)).flatten(0, 1), x[1:]).item()

torch.manual_seed(101)
m = Pequeno(CFG)
otim = torch.optim.AdamW(m.parameters(), lr=2e-3)
melhor = 9.0
for passo in range(1, 601):
    m.train()
    i = torch.randint(len(dt) - 65, (32,))
    x = torch.stack([dt[k : k + 65] for k in i])
    perda = nn.functional.cross_entropy(m(x[:, :-1]).flatten(0, 1), x[:, 1:].flatten())
    otim.zero_grad()
    perda.backward()
    otim.step()
    if passo % 100 == 0 and (v := perda_rede(m, dv)) < melhor:
        melhor = v
        torch.save(m.state_dict(), "modelo.pt")
m.load_state_dict(torch.load("modelo.pt", weights_only=True))
print(f"parâmetros: {sum(p.numel() for p in m.parameters())} | melhor validação {melhor:.3f}")
print(
    f"perda de teste por token: chute {torch.tensor(float(V)).log():.2f} | bigramas {perda_bigrama(ds):.2f} | Transformer {perda_rede(m, ds):.2f}"
)
```

```text
parâmetros: 307216 | melhor validação 0.491
perda de teste por token: chute 5.99 | bigramas 0.92 | Transformer 0.49
```

## 4. O script de inferência

Ele só usa os **arquivos gravados**. Se funcionar numa pasta vazia, a entrega está completa.

```py gerar.py
def gerar(comeco, n=60, temperatura=0.8, semente=0):
    c = json.load(open("config.json"))
    t = Tokenizer.from_file("tokenizador.json")
    rede = Pequeno(c)
    rede.load_state_dict(torch.load("modelo.pt", weights_only=True))
    rede.eval()
    torch.manual_seed(semente)
    s = t.encode(comeco).ids
    with torch.no_grad():
        for _ in range(n):
            p = (rede(torch.tensor([s[-c["janela"] :]]))[0, -1] / temperatura).softmax(0)
            s.append(int(torch.multinomial(p, 1)))
            if s[-1] == t.token_to_id("[FIM]"):
                break
    return t.decode(s[:-1] if s[-1] == t.token_to_id("[FIM]") else s)

print(gerar("Na quarta, às"))
print(gerar("O gato da vizinha"))
```

```text
Na quarta, às 7h, o portão da garagem será reiniciado para corrigir uma falha de segurança. O trabalho deve levar 6 horas. Em caso de dúvida, procure o plantão. Salve o seu trabalho antes.
O gato da vizinha a central telefônica passará por limpeza por causa do barulho relatado. O trabalho pode levar 6 horas. Use a entrada lateral. O acesso volta sozinho.
```

O Transformer errou bem menos que os bigramas, e o primeiro aviso parece escrito por uma pessoa. O segundo mostra o tamanho do mundo dele: o gato virou uma central telefônica em duas palavras. Ele aprendeu a **forma** dos avisos e não sabe de mais nada. Era essa a finalidade.

## 5. Experimento 2: prompt contra LoRA

A tarefa muda: **extrair campos** de um aviso. O campo `responsavel` às vezes **não existe**, e a resposta certa é `null`. O modelo é o [SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct) (Apache 2.0, uns 270 MB), o mesmo das práticas da etapa 11.

```py extrair.py
SETOR = {
    "rede": ["a internet do andar", "o wi-fi", "o cabo da sala 3", "o roteador"],
    "predio": ["o elevador", "o portão", "a lâmpada do corredor", "a caixa d'água"],
    "sistema": ["o sistema de ponto", "o site da loja", "o e-mail", "o programa de notas"],
}
NOMES = ["Ana", "Beto", "Carla", "Davi", "Elisa", "Fábio", "Gil", "Helena", "Ivo", "Jonas"]
MOLDES = [
    "{s} vai parar às {h}h.{r}",
    "Aviso: às {h}h mexeremos n{s}.{r}",
    "Manutenção n{s}, {h}h.{r}",
    "Atenção!{r} Às {h}h, {s} fica fora do ar.",
]
MOLDES_TESTE = [
    "Pessoal, {s} sai do ar às {h}h em ponto.{r} Obrigado!",
    "Hoje tem conserto às {h}h: {s}.{r}",
]

def casos(n, moldes, parte, nomes, semente):
    q = random.Random(semente)
    saida = []
    for _ in range(n):
        s = q.choice(list(SETOR))
        h = q.randint(6, 22)
        quem = q.choice(nomes) if q.random() < 0.6 else None
        frase = q.choice(["Fale com {}.", "Responsável: {}."]).format(quem) if quem else ""
        t = q.choice(moldes).format(
            s=q.choice(SETOR[s][parte]), h=h, r=" " + frase if quem else ""
        )
        saida.append((t, {"setor": s, "hora": h, "responsavel": quem}))
    return saida

tr = casos(240, MOLDES, slice(0, 3), NOMES[:7], 1)
te = casos(36, MOLDES_TESTE, slice(3, 4), NOMES[7:], 2)  # molde, nome e assunto inéditos
te_meio = casos(
    24, MOLDES_TESTE, slice(0, 3), NOMES[7:], 3
)  # molde e nome inéditos, assunto conhecido
for t, y in te[:2]:
    print(t, "=>", json.dumps(y, ensure_ascii=False))
```

```text
Hoje tem conserto às 8h: o roteador. Responsável: Helena. => {"setor": "rede", "hora": 8, "responsavel": "Helena"}
Hoje tem conserto às 7h: o programa de notas. Responsável: Helena. => {"setor": "sistema", "hora": 7, "responsavel": "Helena"}
```

O teste principal não repete **nada** do treino. O segundo repete só os assuntos, e vai ajudar a entender o resultado.

```py extrair.py
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()
from peft import LoraConfig, get_peft_model

NOME, REV = "HuggingFaceTB/SmolLM2-135M-Instruct", "12fd25f77366fa6b3b4b768ec3050bf629380bac"
tok = AutoTokenizer.from_pretrained(NOME, revision=REV, padding_side="left")
base = AutoModelForCausalLM.from_pretrained(NOME, revision=REV, dtype=torch.float32)
json_de = lambda y: json.dumps(y, ensure_ascii=False)

def prompt(t, exemplos=()):
    ms = [
        {
            "role": "system",
            "content": "Extraia setor (rede, predio ou sistema), hora e responsavel (ou null). Responda em JSON.",
        }
    ]
    for a, b in exemplos:
        ms += [{"role": "user", "content": a}, {"role": "assistant", "content": json_de(b)}]
    return tok.apply_chat_template(
        ms + [{"role": "user", "content": t}], tokenize=False, add_generation_prompt=True
    )

@torch.no_grad()
def responder(modelo, exemplos=(), quais=te):
    modelo.eval()
    out = []
    for i in range(0, len(quais), 16):
        x = tok(
            [prompt(t, exemplos) for t, _ in quais[i : i + 16]],
            return_tensors="pt",
            padding=True,
        )
        g = modelo.generate(
            **x, max_new_tokens=32, do_sample=False, pad_token_id=tok.pad_token_id
        )
        out += tok.batch_decode(g[:, x.input_ids.shape[1] :], skip_special_tokens=True)
    return out

def ler(resposta):
    try:
        d = json.loads(resposta)
    except ValueError:
        return None
    return d if isinstance(d, dict) else None

def tabela(respostas, te=te):
    d = [ler(x) for x in respostas]
    linha = {"JSON válido": f"{sum(x is not None for x in d)}/{len(d)}"}
    for k in ("setor", "hora", "responsavel"):
        certo = sum(y[k] is not None and (x or {}).get(k) == y[k] for x, (_, y) in zip(d, te))
        disse = sum((x or {}).get(k) is not None for x in d)
        havia = sum(y[k] is not None for _, y in te)
        linha["F1 " + k] = round(2 * certo / (disse + havia), 2)
    return linha

exemplos = [
    next(c for c in tr if c[1]["setor"] == s and (c[1]["responsavel"] is None) == n)
    for s, n in (("rede", False), ("predio", True), ("sistema", False), ("predio", False))
]
r_prompt = responder(base, exemplos)
print("prompt com 4 exemplos:", tabela(r_prompt))
```

```text
prompt com 4 exemplos: {'JSON válido': '36/36', 'F1 setor': 0.33, 'F1 hora': 1.0, 'F1 responsavel': 0.79}
```

O F1 junta dois erros: **inventar** um valor que não havia e **deixar de achar** um que havia.

```py extrair.py
torch.manual_seed(101)
q = random.Random(101)
aj = get_peft_model(
    base,
    LoraConfig(r=8, lora_alpha=16, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"),
)
otim = torch.optim.AdamW([p for p in aj.parameters() if p.requires_grad], lr=2e-3)
aj.train()
for passo in range(30):
    lote = [
        (tok(prompt(t)).input_ids, tok(json_de(y) + tok.eos_token).input_ids)
        for t, y in q.sample(tr, 6)
    ]
    L = max(len(p) + len(c) for p, c in lote)
    cheio = lambda vs, x: torch.tensor([v + [x] * (L - len(v)) for v in vs])
    aj(
        input_ids=cheio([p + c for p, c in lote], tok.pad_token_id),
        labels=cheio([[-100] * len(p) + c for p, c in lote], -100),
        attention_mask=cheio([[1] * len(p + c) for p, c in lote], 0),
    ).loss.backward()
    otim.step()
    otim.zero_grad()
r_lora = responder(aj)
print("LoRA, só a instrução: ", tabela(r_lora))
print("LoRA, assunto já visto:", tabela(responder(aj, quais=te_meio), te_meio))
MB = lambda ps: sum(p.numel() * p.element_size() for p in ps) / 2**20
print(
    f"pesos na memória: {MB(base.parameters()):.0f} MB | adaptador a mais: {MB(p for p in aj.parameters() if p.requires_grad):.1f} MB"
)
print(
    "tokens de entrada por pedido:",
    len(tok(prompt(te[0][0], exemplos)).input_ids),
    "com exemplos |",
    len(tok(prompt(te[0][0])).input_ids),
    "com LoRA",
)
```

```text
LoRA, só a instrução:  {'JSON válido': '36/36', 'F1 setor': 0.33, 'F1 hora': 1.0, 'F1 responsavel': 0.96}
LoRA, assunto já visto: {'JSON válido': '24/24', 'F1 setor': 0.5, 'F1 hora': 1.0, 'F1 responsavel': 1.0}
pesos na memória: 515 MB | adaptador a mais: 1.8 MB
tokens de entrada por pedido: 326 com exemplos | 66 com LoRA
```

## 6. Cinco falhas, lidas uma a uma

```py falhas.py
vistas = {}
for (t, y), a, b in zip(te, r_prompt, r_lora):
    for quem, resp in (("prompt", a), ("LoRA", b)):
        erro = tuple(
            (k, (ler(resp) or {}).get(k) if k != "responsavel" else y[k] is None)
            for k in y
            if (ler(resp) or {}).get(k) != y[k]
        )
        if erro:
            vistas.setdefault((quem, y["setor"], erro), (quem, t, y, resp))  # uma de cada tipo
for quem, t, y, resp in sorted(
    vistas.values(), key=lambda v: (v[2]["responsavel"] is not None, v[0])
)[:5]:
    print(f"[{quem}] {t}\n   certo {json_de(y)}\n   saiu  {resp[:90]}")
```

```text
[LoRA] Pessoal, o roteador sai do ar às 12h em ponto. Obrigado!
   certo {"setor": "rede", "hora": 12, "responsavel": null}
   saiu  {"setor": "ar", "hora": 12, "responsavel": "bolha"}
[LoRA] Pessoal, o roteador sai do ar às 20h em ponto. Obrigado!
   certo {"setor": "rede", "hora": 20, "responsavel": null}
   saiu  {"setor": "ar", "hora": 20, "responsavel": null}
[prompt] Hoje tem conserto às 19h: a caixa d'água.
   certo {"setor": "predio", "hora": 19, "responsavel": null}
   saiu  {"setor": "sistema", "hora": 19, "responsavel": "Ana"}
[prompt] Pessoal, o programa de notas sai do ar às 9h em ponto. Obrigado!
   certo {"setor": "sistema", "hora": 9, "responsavel": null}
   saiu  {"setor": "sistema", "hora": 9, "responsavel": "Obrigado"}
[prompt] Pessoal, o roteador sai do ar às 12h em ponto. Obrigado!
   certo {"setor": "rede", "hora": 12, "responsavel": null}
   saiu  {"setor": "sistema", "hora": 12, "responsavel": "Obrigado"}
```

Uma leitura possível de cada uma:

1. **Setor “ar”.** O LoRA pegou a palavra de “sai do **ar**”. Ele aprendeu que o setor é copiado do texto, e não que é uma de três opções. E inventou um responsável, “bolha”.
2. **“ar” de novo**, agora com `null` certo. A mesma frase, o mesmo tropeço: o molde “sai do ar às” não existia no treino.
3. **“Ana”** veio de um dos **exemplos** do prompt. É contaminação, comum em modelo pequeno.
4. **“Obrigado” virou nome.** O prompt procura algo para preencher, e quase nunca diz `null`.
5. **“Sistema” para tudo.** No prompt, é o chute padrão. O modelo não liga “roteador” a “rede”.

## O que concluir

- **JSON válido em 100%** dos casos, nos dois. Formato certo não diz nada sobre o conteúdo.
- O LoRA melhorou o **responsável** (0,96 contra 0,79), que depende de aprender **quando dizer `null`**. Isso é comportamento, e poucos exemplos ensinam.
- No **setor**, empate em 0,33. Saber que roteador é coisa de rede é **conhecimento de mundo**, em português, e este modelo mal o tem. Com assuntos já vistos, subiu só para 0,50.
- A memória dos pesos é a mesma, mais 1,8 MB de adaptador. O prompt cobra de outro jeito: **326 tokens** por pedido, contra 66.
- **Decisão:** nenhum dos dois serve para o setor. O próximo passo é um modelo pronto maior, e não mais treino neste.

## O que falta para a versão completa

- [ ] Trocar os geradores por textos seus, com 100 casos de teste escritos por gente
- [ ] Limitar o setor às três opções com [saída estruturada](/conceitos/saidas-estruturadas-de-llms)
- [ ] Repetir com três sementes e calcular o intervalo por **documento**
- [ ] Testar um modelo de 1 a 3 bilhões de parâmetros, com GPU, e medir o pico de memória
- [ ] Publicar o tokenizador, a configuração e o *checkpoint* juntos, com a [licença e a origem dos dados](/conceitos/registro-de-modelos)

> [!atencao] O tokenizador é metade do checkpoint
>
> O `modelo.pt` guarda uma tabela em que a linha 57 é um certo pedaço de palavra. Com outro tokenizador, a linha 57 vira outra coisa, e o modelo fala bobagem **sem dar erro**. Grave os dois na mesma pasta, com a mesma versão.
