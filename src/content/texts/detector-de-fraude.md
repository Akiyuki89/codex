> [!definicao]
>
> Um **detector de fraude** dá uma nota de risco a cada compra e transforma a nota numa decisão: deixar passar ou **segurar**, que aqui quer dizer pedir uma confirmação ao dono do cartão.

> [!analogia] O falso neto ao telefone
>
> A avó atende: “vó, bati o carro, preciso de dinheiro”. As palavras fazem sentido. O que não faz é o resto: ele **nunca liga a essa hora**, nunca pediu dinheiro e a chama de “vó”, quando sempre disse “vovó”. Nenhum sinal prova nada sozinho. Juntos, eles a fazem desligar e **ligar de volta**.

```animacao
falso-neto-ao-telefone-ml
```

> [!sim] Tudo aqui é inventado
>
> Não há cliente, loja nem golpe reais neste projeto. Um programa sorteia seis meses de compras. Isso serve para aprender o caminho inteiro e **não** para saber quanto um modelo destes acertaria num banco. Fraude de verdade é feita por gente que estuda como passar.

## Por que é difícil

Em 1,2 milhão de compras, 5.771 são fraudes: uma em cada 207. Um programa que sempre responde “está tudo bem” acerta **99,1%** das compras do mês de teste, e não serve para nada.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Raridade | A porcentagem de acertos esconde o fracasso | Medir precisão média e reais |
| O futuro vaza | O teste fica ótimo, e a vida real, ruim | Dividir por data, com uma semana de intervalo |
| Duas contas para a mesma coisa | O treino calcula a média de um jeito, e o serviço, de outro | Um código só para os dois |
| Corte no chute | “Acima de 0,5” deixa passar quase tudo | Escolher pelo custo de cada erro |
| O mundo muda | Um golpe novo aparece e o modelo não o conhece | Um vigia das entradas e outro dos resultados |

## O caminho

**Do dado à decisão**

```fluxo
Inventar seis meses de compras
Transformar cada compra em 13 números, usando só o passado
Treinar com os meses antigos
Escolher o corte com um mês que o modelo não viu
Conferir tudo no último mês, uma vez só
Servir por HTTP
Vigiar o que muda
```

## As pastas

```arvore
detector/
├── requirements.txt
├── fraude/
│   ├── dados.py  # inventa as compras
│   ├── atributos.py  # de compra para números
│   ├── treino.py  # treina e compara
│   ├── limiar.py  # de nota para decisão, em reais
│   ├── detector.py  # decide, sem saber o que é HTTP
│   ├── servico.py  # a porta HTTP
│   └── vigia.py  # percebe mudança
├── carga/
│   ├── medir.py  # quanto demora cada resposta
│   └── simular.py  # muda o mundo de propósito
└── testes/
    └── test_fraude.py
```

Há também um `fraude/__init__.py` vazio, que faz o Python enxergar a pasta como pacote.

## Experimente

```text requirements.txt
fastapi==0.169.0
httpx==0.29.0
lightgbm==4.7.0
numpy==2.5.5
pandas==3.1.2
pyarrow==27.0.0
pytest==9.2.0
scikit-learn==1.10.0
uvicorn==0.58.0
```

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m fraude.dados
python -m fraude.treino
```

```text
1,193,599 compras, 5,771 fraudes (0.48%)
R$ 1,300,040 em fraudes
```

Usamos o Python 3.14. Inventar leva 2 segundos, e treinar leva 10.

## O que saiu no fim

| No último mês | Prejuízo e incômodo | Fraudes pegas |
| --- | --- | --- |
| Não fazer nada | R$ 294.599 | 0 de 1.764 |
| Modelo simples, com o melhor uso | R$ 127.004 | 608 |
| Modelo de árvores, com o melhor corte | R$ 105.177 | 853 |

O detector economiza dinheiro **e deixa passar mais da metade das fraudes**. As duas frases são verdade. As que passam costumam ser as baratas e as de um golpe que o modelo nunca viu.

> [!nao] Comemorar a acurácia
>
> “Meu modelo acerta 99%” é a primeira frase de muito projeto de fraude. Compare sempre com o programa que não faz nada. Se ele também acerta 99%, o número não diz nada.

> [!atencao] Antes de um modelo, regras
>
> Muita empresa pequena fica melhor com três regras escritas à mão, como um limite por hora. Elas se explicam sozinhas e saem hoje. O modelo compensa quando há histórico **com resposta**, e alguém para cuidar dele depois.
