> [!definicao]
>
> **Diagnosticar** um erro de LLM é descobrir **o que faltou** ao modelo: um fato, um jeito de responder ou uma capacidade. Cada falta pede um conserto diferente.

> [!analogia] O carro que não pega
>
> O carro não liga. Pode ser bateria, gasolina ou a chave errada. Trocar as três coisas de uma vez custa caro e não ensina nada. O mecânico testa **uma por vez**: liga uma bateria emprestada. Pegou? Era a bateria. Com o LLM, a “bateria emprestada” é uma ajuda colocada no prompt.

```animacao
carro-que-nao-pega-ml
```

## Conhecimento ausente ou desatualizado

O modelo aprendeu com textos que vão até uma certa data. Daí saem dois erros parecidos:

- **Ausente**: o fato nunca esteve no treino. O manual interno da sua empresa, por exemplo.
- **Desatualizado**: o fato esteve lá, e mudou depois. O preço do plano subiu, e o modelo repete o antigo.

Nos dois casos, ele pode responder com toda a segurança. O tom não avisa que falta o fato.

**Teste:** cole o trecho certo no prompt e pergunte de novo. Se acertar, faltava o fato.

## Vocabulário, formato e estilo

Aqui, o modelo **sabe** a resposta e a entrega do jeito errado:

| O que falhou | Exemplo |
| --- | --- |
| **Vocabulário** | A empresa diz “conta”, e ele escreve “usuário” |
| **Formato** | Você pediu `cobranca`, e veio “Parece ser cobrança!” |
| **Estilo** | O texto saiu longo e formal, e o canal é um chat |

**Teste:** mostre um ou dois exemplos prontos. Se ele imitar, faltava o modelo de resposta.

## Falha de raciocínio ou de ferramenta

O fato está ali, o formato está certo, e a conclusão sai errada: ele esquece o desconto, troca a ordem dos passos, soma mal. É falha de **raciocínio**.

Quando o sistema usa [ferramentas](/conceitos/chamada-de-ferramentas-e-mcp), há mais lugares para quebrar. Olhe o registro da execução, nesta ordem:

**Onde a ferramenta falhou?**

```fluxo
Escolheu a ferramenta certa?
Mandou os argumentos certos?
A ferramenta respondeu, ou deu erro?
O modelo usou a resposta que recebeu?
```

**Teste:** entregue o passo difícil já pronto, como o resultado da conta. Se a resposta final ficar certa, o problema estava naquele passo.

## Os três testes lado a lado

O “modelo” abaixo é um **dublê**: uma função que erra de propósito, de três jeitos. Assim o exemplo roda igual para todo mundo. Troque-a pela chamada ao seu modelo, e o resto continua valendo.

```py
def modelo(prompt):  # dublê: imita três defeitos
    if "duas vezes" in prompt:
        return "cobranca" if "=> login" in prompt else "Parece ser cobrança!"
    if "7 meses" in prompt:
        if "560,70" in prompt:
            return "R$ 560,70"
        return "R$ 623,00" if "R$ 89" in prompt else "R$ 553,00"  # esquece o desconto
    return "R$ 89" if "R$ 89" in prompt else "R$ 79"  # preço antigo

perguntas = {
    "preço": ("Quanto custa o plano Pro?", "R$ 89"),
    "rótulo": ("Classifique: fui cobrado duas vezes", "cobranca"),
    "conta": ("Plano Pro, 7 meses, 10% de desconto. Total?", "R$ 560,70"),
}
ajudas = {
    "sem ajuda": "",
    "com o fato": "Tabela atual: o plano Pro custa R$ 89.\n",
    "com exemplo": "Exemplo: não consigo entrar => login\n",
    "com a conta": "Calculadora: 89 x 7 x 0,9 = 560,70\n",
}
print(f"{'':<8}" + "".join(f"{a:>13}" for a in ajudas))
for nome, (pergunta, certo) in perguntas.items():
    notas = [
        "certo" if modelo(texto + pergunta) == certo else "errado" for texto in ajudas.values()
    ]
    print(f"{nome:<8}" + "".join(f"{n:>13}" for n in notas))
```

```text
            sem ajuda   com o fato  com exemplo  com a conta
preço          errado        certo       errado       errado
rótulo         errado       errado        certo       errado
conta          errado       errado       errado        certo
```

Leia por linha. A coluna que virou “certo” aponta a causa: faltava o **fato**, faltava o **exemplo**, faltava a **conta**. Repare na terceira linha: mesmo com o preço atual, a conta continua errada. Dar mais texto a esse erro não ajudaria.

> [!sim] Repita cada teste algumas vezes
>
> Um LLM sorteia palavras, e a mesma pergunta pode dar respostas diferentes. Com dez tentativas de cada lado, você separa causa de sorte.

> [!nao] Dar todas as ajudas juntas
>
> O erro some, e você não sabe por quê. Vai acabar pagando por um conserto que não era necessário.

> [!atencao] Existe uma quarta causa: a pergunta
>
> Às vezes, dois especialistas também discordariam da resposta. “O ticket é urgente?” não tem resposta certa sem uma regra escrita. Antes de culpar o modelo, dê a mesma pergunta a duas pessoas.
