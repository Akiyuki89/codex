> [!definicao]
>
> **Cadeia de custódia** é o registro de tudo o que aconteceu com uma prova, da coleta ao descarte: quem a teve em mãos, quando, onde e o que fez com ela. **Custódia** é a guarda. **Cadeia**, porque cada pessoa é um elo, e um elo que falta deixa a corrente solta.

> [!analogia] O bolo do casamento em viagem
>
> O bolo saiu da confeitaria de Santos e chega à festa em Campinas. A confeiteira entrega ao motorista, que assina. O motorista entrega à recepção, que assina e olha: caixa fechada, fita intacta. Se faltar um pedaço, dá para saber **em qual trecho** faltou. Sem as assinaturas, todos juram que receberam inteiro.

```animacao
bolo-em-viagem
```

## Por que isso importa tanto?

Um arquivo digital se altera sem deixar marca visível. Alguém pode perguntar, meses depois: “como sei que este registro não foi editado por vocês?”. A resposta não é “confie”. É um papel com horas, nomes e **hashes**.

Vale também para casos pequenos. Você ainda não sabe quais vão parar na Justiça.

## As dez etapas da lei

O Código de Processo Penal trata do assunto nos artigos **158-A a 158-F**. As etapas, em palavras simples:

| Etapa | O que é |
| --- | --- |
| Reconhecimento | notar que aquilo pode ser prova |
| Isolamento | não deixar ninguém mexer |
| Fixação | descrever e fotografar como estava |
| Coleta | recolher, sem estragar |
| Acondicionamento | embalar e identificar, cada item separado |
| Transporte | levar em condições adequadas |
| Recebimento | passar adiante, com registro de quem e quando |
| Processamento | examinar |
| Armazenamento | guardar, para uma nova perícia |
| Descarte | liberar, com autorização quando preciso |

A lei fala de **processo penal** e de peritos oficiais. Uma empresa não é obrigada a fazer igual, mas quem segue a mesma ordem entrega uma prova bem mais forte.

## O formulário

```text custodia.md
ITEM 2026-041-A        Pendrive azul, 8 GB, marca gravada "KZ", sem número visível
ONDE ESTAVA            Sala 3, computador 07, porta da frente
COLETA                 18/12/2026, 14h32   por Leo   testemunha: Marta
LACRE                  0009312
SHA-256 DA CÓPIA       (preenchido depois da cópia)

QUANDO             ENTREGOU   RECEBEU   MOTIVO               LACRE ANTES / DEPOIS
18/12 14h50        Leo        Eva       guardar no cofre     0009312 / 0009312
19/12 09h10        Eva        Rui       fazer a cópia        0009312 / 0009313
```

O lacre mudou no dia 19, porque foi preciso abrir. Isso **não é** problema. Problema é abrir e não escrever.

## Um registro que se protege

Uma planilha comum aceita correções silenciosas. Dá para fazer melhor com pouco: cada linha guarda o **hash da linha anterior**. Mudar uma quebra todas as seguintes.

```py custodia.py
import hashlib
import json
import sys

ARQ = "custodia.jsonl"

def selo(linha):
    return hashlib.sha256(linha.encode()).hexdigest()

def linhas():
    try:
        return open(ARQ, encoding="utf-8").read().splitlines()
    except FileNotFoundError:
        return []

def anota(**dados):
    antes = linhas()
    dados["anterior"] = selo(antes[-1]) if antes else "início"
    with open(ARQ, "a", encoding="utf-8") as f:
        f.write(json.dumps(dados, ensure_ascii=False) + "\n")

def confere():
    esperado = "início"
    for n, linha in enumerate(linhas(), 1):
        if json.loads(linha)["anterior"] != esperado:
            return f"QUEBRADO: a linha {n - 1} foi alterada depois de escrita"
        esperado = selo(linha)
    return f"íntegro, {n} linhas, último selo {esperado[:16]}"

if __name__ == "__main__" and sys.argv[1:] == ["confere"]:
    print(confere())
```

Três passagens anotadas. Confira:

```text saída
íntegro, 3 linhas, último selo dc52f26070318b5e
```

Agora alguém “corrige” a hora da segunda linha:

```bash
sed -i '2s/14:50/14:35/' custodia.jsonl
python3 custodia.py confere
```

```text saída
QUEBRADO: a linha 2 foi alterada depois de escrita
```

Falta um detalhe: quem altera pode refazer **todos** os selos, e quem mexe só na última linha não é percebido. Por isso, mande o último selo, de tempos em tempos, para um lugar que você **não controla sozinho**: um e-mail ao jurídico, por exemplo.

## O que derruba uma prova

- [ ] Uma hora sem dono: “ficou na minha mesa no fim de semana”
- [ ] Hash calculado só depois da análise
- [ ] Trabalho feito no original, e não na cópia
- [ ] Dois itens no mesmo saco
- [ ] Horários sem dizer o fuso

## E se eu errei?

Escreva o erro. “Às 15h10 abri o arquivo no original, por engano; a data de último acesso mudou.” Uma falha **contada** costuma ser explicável. Uma falha descoberta pelo outro lado põe tudo em dúvida.

> [!nao] Hash prova menos do que parece
>
> O hash prova que o arquivo **não mudou** desde que o hash foi feito. Não prova quem o criou, nem que o conteúdo é verdadeiro.

> [!atencao] Papel ainda serve
>
> Um caderno numerado, escrito à caneta, com data e assinatura, é uma ótima cadeia de custódia para quem está começando. Fotografe a página ao fim do dia.
