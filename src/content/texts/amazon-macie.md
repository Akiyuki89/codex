> [!definicao]
>
> O **Amazon Macie** procura **dados sensíveis** em arquivos do S3: documentos pessoais, cartões, senhas, chaves. Ele abre uma parte dos objetos, reconhece os formatos e diz **em que bucket** está o problema. Ajuda a responder, para a LGPD, onde estão os dados das pessoas.

> [!analogia] A faxina do porão
>
> Na mudança, a Jandira abriu as caixas do porão marcadas "papéis". Em uma, notas velhas. Em outra, **cópias de identidade** de clientes de 2014, guardadas "por enquanto". Ela não precisou ler folha por folha: abriu cada caixa, puxou **algumas folhas**, e já soube quais pediam uma tarde inteira.

```animacao
faxina-do-porao-aws
```

## Como ele reconhece

Procurar "11 dígitos" acharia telefones, pedidos e códigos de barras. A detecção boa confere também os **dígitos verificadores** e o **contexto**. Uma versão mínima para o CPF:

```py procurar_cpf.py
import re

def valido(cpf):
    d = [int(c) for c in cpf if c.isdigit()]
    if len(d) != 11 or len(set(d)) == 1:
        return False
    for n in (9, 10):
        soma = sum(d[i] * (n + 1 - i) for i in range(n))
        if d[n] != soma * 10 % 11 % 10:
            return False
    return True

def examinar(texto):
    for m in re.finditer(r"\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b", texto):
        perto = texto[max(0, m.start() - 30):m.start()].lower()
        if valido(m[0]):
            yield m[0][:3] + ".***.***-**", "alta" if re.search(r"cpf|documento|cliente", perto) else "média"

ARQUIVOS = {
    "pedidos.csv":  "pedido;telefone\n10020030040;11987654321\n",
    "backup.txt":   "cliente: Maria, CPF 111.444.777-35, pediu caju",
    "codigos.txt":  "lote 52998224725 recebido em maio",
    "zeros.txt":    "documento 000.000.000-00",
}
for nome, texto in ARQUIVOS.items():
    print(f"{nome:<13}", list(examinar(texto)) or "nada")
```

```bash
python3 procurar_cpf.py
```

```text saída
pedidos.csv   nada
backup.txt    [('111.***.***-**', 'alta')]
codigos.txt   [('529.***.***-**', 'média')]
zeros.txt     nada
```

Os telefones e os zeros ficaram de fora pela conta dos dígitos. O `lote` passou na conta por acaso, e por isso saiu com confiança **média**. E repare na máscara: o relatório **não repete** o dado inteiro. Um relatório de vazamento com os CPFs dentro é outro vazamento.

O Macie já traz identificadores para CPF e CNPJ, cartões, chaves da AWS e dezenas de documentos de outros países. O que é só seu, como o número da matrícula, entra como identificador **próprio**, com expressão regular e palavras próximas.

## Dois jeitos de examinar

```ramos
O que você precisa saber?
Onde, na conta inteira, pode haver dado sensível? -> Descoberta automática: amostra um pouco de cada bucket, todo dia
O que exatamente há neste bucket? -> Trabalho de descoberta: lê o que você mandar
```

Comece pelo primeiro. Ele dá uma **nota** para cada bucket, e você gasta a leitura completa só nos que assustaram.

## Quanto custa

São Paulo, janeiro de 2027, com 30 dias de teste:

- US$ 0,0033 por bucket ao dia, pelo inventário.
- US$ 0,0225 por 100.000 objetos ao mês, na descoberta automática.
- US$ 2,25 por GB **lido**, com 1 GB grátis por mês.

```py conta.py
def mes(buckets, objetos, gb_lidos):
    return buckets * 0.0033 * 30 + objetos / 100_000 * 0.0225 + max(0, gb_lidos - 1) * 2.25

print(f"40 buckets, amostra de 50 GB       US$ {mes(40, 5_000_000, 50):>9.2f}")
print(f"ler 20 TB inteiros, de uma vez     US$ {mes(40, 5_000_000, 20_000):>9.2f}")
```

```bash
python3 conta.py
```

```text saída
40 buckets, amostra de 50 GB       US$    115.33
ler 20 TB inteiros, de uma vez     US$  45002.83
```

A segunda linha é um susto que já aconteceu a muita gente. Antes de um trabalho grande, use a **estimativa** do console, filtre por tipo e data, e examine uma porcentagem.

## Achou. E agora?

**Para cada bucket com dado sensível**

```fluxo
Precisa existir? | Não: apague, inclusive as versões antigas
Precisa estar ali? | Mova para o bucket certo, com chave própria
Quem lê? | Corte o acesso de quem não precisa
Como chegou? | Conserte a origem, ou volta na semana que vem
```

O quarto passo é o que decide se você vai fazer tudo de novo. Quase sempre é um **log** que grava o pedido inteiro, ou uma exportação de banco "temporária".

Para o que é de verdade necessário, ponha **prazo**: uma [regra de ciclo de vida](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3) que apaga em 90 dias.

## O que ele não vê

- Só o **S3**. Bancos, EFS, DynamoDB e logs do CloudWatch ficam de fora. Para tabelas, exporta-se uma amostra para o S3; para logs, há a máscara do próprio CloudWatch.
- Arquivos cifrados por você antes do envio, ou com chave que o papel do Macie não pode usar.
- Imagens: uma foto da identidade passa. Ele lê texto.
- Formatos que não conhece. Confira a lista de objetos **não examinados**.

## Quando não usar

Com três buckets cujo conteúdo você conhece, ligue por um mês, limpe e desligue. Ele rende quando há dezenas de buckets e muitas equipes, e ninguém sabe tudo.

> [!nao] Nota do bucket
>
> Além dos dados, o Macie aponta bucket público, sem criptografia padrão ou compartilhado com fora. Essa parte se sobrepõe ao [Access Analyzer](/conceitos/iam-access-analyzer), que é gratuito para isso.

> [!atencao] O resultado também é sensível
>
> Os resultados detalhados vão para um bucket seu, com a posição de cada achado. Quem lê esse bucket tem o mapa do tesouro. Cifre com chave própria e deixe só para a segurança.
