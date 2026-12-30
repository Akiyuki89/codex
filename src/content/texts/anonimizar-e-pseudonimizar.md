> [!definicao]
>
> **Pseudonimizar** é trocar o que identifica por um código, guardando a tabela que desfaz a troca em outro lugar. O dado **continua pessoal**. **Anonimizar** é tirar a ligação com a pessoa de um jeito que não se consiga refazer com esforço razoável. Aí, a LGPD deixa de se aplicar (art. 12).

> [!analogia] A festa à fantasia
>
> Com um **crachá numerado** e a lista na portaria, ninguém ali sabe quem você é, e a portaria sabe. É o pseudônimo. Sem lista nenhuma, só a máscara, você se sente anônimo. Até alguém dizer: “aquele de dois metros, com sotaque gaúcho e que chegou com a Lia? É o Jorge.”

```animacao
festa-a-fantasia
```

## O hash de CPF

“Guardamos só o hash, então está anônimo.” Vamos conferir. Aqui está o hash de um CPF de exemplo:

```text saída
7281dfb5e8becca0a1c5e77c1268baacb0f983572b8c204fd8df72b24175b231
```

Existe só **um bilhão** de CPFs possíveis (os dois últimos dígitos são calculados). Testamos um pedaço:

```text saída
testados: 1.000.000 em 3 s, só com Python
encontrado: sim
todos os CPFs possíveis, neste ritmo: 49 minutos em um núcleo
```

Um programa feito para isso, em uma placa de vídeo, percorre **todos** em menos de um segundo. O hash serve para senha longa e única. Para CPF, telefone ou data de nascimento, a lista de possíveis é curta demais.

O certo, para pseudônimo, é **HMAC**: o mesmo cálculo com uma **chave secreta**. Sem a chave, tentar não adianta:

```py pseudonimo.py
import hashlib
import hmac
import secrets

chave = secrets.token_bytes(32)            # mora em um cofre, longe dos dados

def apelido(cpf):
    return hmac.new(chave, cpf.encode(), hashlib.sha256).hexdigest()[:16]

a, b, c = apelido("52998224725"), apelido("52998224725"), apelido("11144477735")
print("mesma pessoa, mesmo apelido:", a == b)
print("pessoas diferentes:         ", a != c)
```

O resultado:

```text saída
mesma pessoa, mesmo apelido: True
pessoas diferentes:          True
```

Dá para juntar tabelas pela mesma pessoa, sem saber quem é. Quem tiver a chave consegue refazer. Apague a chave, e o caminho de volta se fecha quase todo.

## Tirar o nome não basta

A escola quer publicar uma pesquisa de saúde. Tirou nome e CPF:

```text pesquisa.csv
nascimento,bairro,sexo,condicao
2015-03-02,Centro,F,asma
2015-03-19,Centro,F,nenhuma
2015-07-09,Centro,F,nenhuma
2014-11-20,Vila Nova,M,diabetes
2014-08-05,Vila Nova,M,nenhuma
2014-02-11,Vila Nova,M,asma
2012-05-30,Alto,F,epilepsia
```

Quem conhece a turma sabe quem faz aniversário em 20 de novembro. Medimos quantas pessoas dividem a **mesma combinação**. Isso se chama **k-anonimato**:

```py k.py
import csv
from collections import Counter

linhas = list(csv.DictReader(open("pesquisa.csv")))

def mede(nome, chave):
    grupos = Counter(chave(l) for l in linhas)
    sozinhos = sum(n == 1 for n in grupos.values())
    print(f"{nome:<36} menor grupo: {min(grupos.values())}   identificáveis: {sozinhos} de {len(linhas)}")

mede("data completa + bairro + sexo", lambda l: (l["nascimento"], l["bairro"], l["sexo"]))
mede("só o ano + bairro + sexo", lambda l: (l["nascimento"][:4], l["bairro"], l["sexo"]))
linhas = [l for l in linhas if l["bairro"] != "Alto"]
mede("só o ano, sem o grupo de um", lambda l: (l["nascimento"][:4], l["bairro"], l["sexo"]))
```

O resultado:

```text saída
data completa + bairro + sexo        menor grupo: 1   identificáveis: 7 de 7
só o ano + bairro + sexo             menor grupo: 1   identificáveis: 1 de 7
só o ano, sem o grupo de um          menor grupo: 3   identificáveis: 0 de 6
```

**Generalizar** (ano no lugar da data) e **suprimir** (tirar quem está sozinho) levaram o menor grupo de 1 para 3. A menina do bairro Alto era única, e tinha a condição mais delicada.

## E ainda falta

Se, no grupo de três, **as três** tivessem diabetes, você saberia a condição de cada uma sem saber qual é qual. Por isso, olhe também a **variedade** dentro do grupo. Para estatísticas publicadas com frequência, há a **privacidade diferencial**: soma-se um pouco de ruído calculado, de modo que a presença de uma pessoa não mude o resultado de forma perceptível.

## Escolher

| Preciso de | Use |
| --- | --- |
| acompanhar a mesma pessoa em um estudo | pseudônimo com HMAC, chave separada |
| publicar um resumo | contagens, com grupo mínimo de 5 ou 10 |
| testar o sistema | dados **inventados** |
| mostrar na tela do atendimento | esconder parte: `***.982.247-**` |

## O que diz a regra

A LGPD fala em “**esforços razoáveis**” para refazer a ligação, considerando custo, tempo e tecnologia. A régua se move: o que era difícil em 2015 é trivial hoje. A ANPD publicou estudos sobre o tema, e uma regulamentação específica ainda estava em andamento no fim de 2026.

- [ ] Nenhum hash simples de CPF, telefone ou data
- [ ] Chave do pseudônimo em outro sistema
- [ ] Menor grupo medido antes de publicar
- [ ] Alguém tentou reidentificar, de propósito
- [ ] Reavaliação quando sair um dado novo parecido

> [!nao] “Anonimizado” no nome do arquivo
>
> Só o nome mudou. Trate como pessoal até alguém provar o contrário, com a conta do grupo mínimo.

> [!atencao] Tente com um colega
>
> Entregue a tabela e pergunte: “acha a si mesmo aqui?”. Se ele achar em um minuto, um estranho com uma rede social aberta também acha.
