> [!definicao]
>
> Um **exemplo adversarial** é uma imagem alterada de propósito para o modelo errar, muitas vezes sem que uma pessoa perceba a diferença. É um parente dos enganos mais simples: a foto na frente da câmera, o adesivo na placa.

> [!analogia] O júri que soma décimos
>
> Cem jurados dão nota de zero a dez. Ninguém vira o voto de um jurado. Mas alguém ofereceu um **cafezinho** a cada um, e cada nota subiu dois décimos. Dois décimos não são nada. Vezes cem, mudou a campeã. E nenhum jurado acha que foi influenciado.

```animacao
juri-dos-decimos
```

## Por que funciona

Um modelo soma milhares de números, um para cada ponto da imagem, cada um com um **peso**. Uma mudança mínima em cada ponto, sempre no sentido do peso, vira uma mudança grande na soma. Ruído ao acaso não faz isso: metade empurra para um lado, metade para o outro.

Dá para ver com um modelo linear de brinquedo, com pesos sorteados. Nada de imagem real:

```py soma.py
import random

r = random.Random(1)

def testa(pontos, mudanca=0.02, vezes=300):
    pesos = [r.choice([-1, 1]) for _ in range(pontos)]
    acaso = dirigido = 0.0
    for _ in range(vezes):
        acaso += abs(sum(p * r.choice([-mudanca, mudanca]) for p in pesos)) / vezes
    dirigido = sum(abs(p) * mudanca for p in pesos)
    return acaso, dirigido

print("mudança de 2% em cada ponto")
for n in (100, 1_000, 10_000):
    a, d = testa(n, vezes=300 if n < 10_000 else 40)
    print(f"{n:>7} pontos   ao acaso: {a:6.1f}   dirigida: {d:6.1f}")
```

O resultado:

```text saída
mudança de 2% em cada ponto
    100 pontos   ao acaso:    0.2   dirigida:    2.0
   1000 pontos   ao acaso:    0.5   dirigida:   20.0
  10000 pontos   ao acaso:    1.8   dirigida:  200.0
```

O ruído cresce devagar. A mudança dirigida cresce com o **tamanho** da imagem. Redes de verdade são mais complicadas, e a intuição se mantém.

## No mundo de verdade

Alterar pontos exige controlar o arquivo. Diante de uma câmera, os enganos são outros:

| Engano | Onde | Defesa |
| --- | --- | --- |
| foto ou vídeo na frente da câmera | catraca, abertura de conta | prova de vida, sensor de profundidade |
| imagem **injetada**, sem câmera | aplicativo | conferir o aparelho e o canal |
| adesivo ou roupa com padrão | contagem, trânsito | mais de um sensor |
| sujeira, contraluz, chuva | todos | treinar e testar com isso |
| texto dentro da imagem | assistentes que leem imagens | é [prompt injection](/conceitos/prompt-injection-direta-e-indireta) |

O quarto não tem atacante nenhum, e é o que mais acontece. Cuide dele, e boa parte dos outros melhora.

## Medir a sua fragilidade

Precisão em fotos boas não diz nada sobre fotos ruins. Uma tabela com condições variadas mostra onde o modelo quebra. Os números são inventados:

```py quebra.py
CASOS = {"foto boa": (980, 1000), "pouca luz": (910, 1000), "boné ou máscara": (840, 1000), "câmera suja": (795, 1000), "foto impressa aceita": (62, 100)}
base = CASOS["foto boa"][0] / CASOS["foto boa"][1]
for nome, (ok, n) in CASOS.items():
    t = ok / n
    if "aceita" in nome:
        print(f"{nome:<22}{t:>5.0%}   REPROVADO: deveria ser perto de zero")
    else:
        print(f"{nome:<22}{t:>5.0%}   {'' if base - t < 0.1 else 'cai demais: tratar'}")
```

O resultado:

```text saída
foto boa                98%   
pouca luz               91%   
boné ou máscara         84%   cai demais: tratar
câmera suja             80%   cai demais: tratar
foto impressa aceita    62%   REPROVADO: deveria ser perto de zero
```

A última linha reprova o sistema inteiro, por melhor que sejam as outras. E abra os erros por **grupo** de pessoas: um modelo que falha mais com um tom de pele ou uma idade é um problema de [equidade](/conceitos/equidade-em-modelos), além de segurança.

## A catraca da escola

A direção quer reconhecimento facial na entrada. Antes da técnica, três perguntas:

1. **Precisa?** Rosto é dado pessoal **sensível**, e de criança. Uma carteirinha resolve?
2. **E quando errar?** Quem fica de fora na chuva, e quem ajuda?
3. **O que se guarda?** Rosto não se troca depois de vazar.

Se ainda assim for adiante:

- [ ] alternativa sem rosto, sem constrangimento;
- [ ] prova de vida testada com foto e com tela;
- [ ] modelo guardado cifrado, com prazo para apagar;
- [ ] uma pessoa por perto, que pode contrariar a máquina;
- [ ] avaliação de impacto antes da compra.

## Defesas no modelo

- **Treinar com exemplos difíceis**, inclusive os adversariais. É a defesa com mais evidência, e custa precisão e tempo.
- **Responder “não sei”** abaixo de um limiar.
- **Limitar** tentativas: quem procura um engano precisa perguntar muitas vezes.
- **Não devolver** a confiança exata a quem consulta de fora.
- **Somar** outra evidência antes de decidir.

Filtros de “limpeza” da imagem ajudam contra ruído comum. Contra quem conhece o filtro, pouco.

## Perceber

- a mesma conta enviando dezenas de imagens quase iguais;
- confiança alta em imagem estranha;
- queda na precisão de **um** aparelho: lente suja ou alguém mexeu;
- entradas sem o ruído normal de uma câmera.

O MITRE mantém o **ATLAS**, um catálogo de técnicas contra sistemas de IA, irmão do ATT&CK.

> [!nao] Só a aritmética
>
> Não há imagem nem rede neural aqui, e o programa não serve para enganar um modelo. Os índices da tabela são inventados.

> [!atencao] Teste com uma folha
>
> Se a sua escola já tem catraca por rosto, peça autorização e mostre a ela uma foto impressa da própria pessoa responsável. É o teste mais barato do módulo.

## Fontes

- [Goodfellow e outros: a explicação linear](https://arxiv.org/abs/1412.6572)
- [MITRE ATLAS](https://atlas.mitre.org/)
- [NIST AI 100-2: taxonomia de ataques](https://csrc.nist.gov/pubs/ai/100/2/e2025/final)
