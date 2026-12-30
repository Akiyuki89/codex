> [!definicao]
>
> Uma **dependência** é código de outra pessoa que o seu programa usa. Ela roda com as **mesmas permissões** que o seu. As que você escolheu são **diretas**. As que vieram junto com elas, **indiretas**, e costumam ser muito mais numerosas.

> [!analogia] Os ajudantes do mutirão
>
> Para pintar a escola, você chamou dois amigos. Cada um trouxe três primos. Um primo trouxe o vizinho. No sábado, há **onze** pessoas com acesso às salas, e você conhece duas. Quase sempre dá certo. Uma lista na porta, com nome e quem trouxe, já ajuda bastante.

```animacao
ajudantes-do-mutirao
```

## Precisa mesmo?

Para completar um número com zeros à esquerda, não se instala nada: a linguagem já faz. Para criptografia, datas com fuso ou PDF, **não escreva** a sua. A linha divisória é: errar isto é fácil e grave? Use a biblioteca.

## Escolher

| Olhe | Bom sinal | Mau sinal |
| --- | --- | --- |
| manutenção | versão nos últimos meses, avisos respondidos | dois anos em silêncio |
| pessoas | mais de um responsável | uma conta só, recém-criada |
| tamanho | faz uma coisa | traz 80 indiretas para somar datas |
| segurança | canal de aviso, falhas antigas corrigidas | falha aberta há meses |
| instalação | não roda nada ao instalar | roda um programa seu ao instalar |
| nome | veio da documentação oficial | veio de uma busca apressada |

Uma nota rápida, com dados inventados para o exemplo:

```text candidatas.json
[
  {"nome": "calendario-facil", "meses_sem_versao": 2, "mantenedores": 4, "indiretas": 3, "roda_ao_instalar": false, "falhas_abertas": 0},
  {"nome": "super-datas-pro", "meses_sem_versao": 27, "mantenedores": 1, "indiretas": 61, "roda_ao_instalar": true, "falhas_abertas": 1},
  {"nome": "datinha", "meses_sem_versao": 9, "mantenedores": 1, "indiretas": 0, "roda_ao_instalar": false, "falhas_abertas": 0}
]
```

```py escolher.py
import json

REGRAS = [
    ("falha conhecida sem correção", lambda p: p["falhas_abertas"] > 0),
    ("roda programa ao instalar", lambda p: p["roda_ao_instalar"]),
    ("parada há mais de um ano", lambda p: p["meses_sem_versao"] > 12),
    ("uma pessoa só mantém", lambda p: p["mantenedores"] < 2),
    ("traz indiretas demais", lambda p: p["indiretas"] > 30),
]
for p in json.load(open("candidatas.json")):
    ruins = [texto for texto, ruim in REGRAS if ruim(p)]
    print(f"{p['nome']:<17} {'; '.join(ruins) or 'nada contra'}")
```

O resultado:

```text saída
calendario-facil  nada contra
super-datas-pro   falha conhecida sem correção; roda programa ao instalar; parada há mais de um ano; uma pessoa só mantém; traz indiretas demais
datinha           uma pessoa só mantém
```

`datinha` tem uma pessoa só, e zero indiretas. Pode ser uma boa escolha, sabendo do risco. O programa **pergunta**; quem decide é você. O projeto **OpenSSF Scorecard** faz isso com dados reais.

## Travar

“Qualquer versão 4” quer dizer que o programa de amanhã pode ser diferente do que você testou hoje. O **arquivo de travas** (`package-lock.json`, `poetry.lock`, `composer.lock`, `Cargo.lock`) guarda a versão exata **e o hash** de cada uma. Vai para o Git.

O hash é o que impede a troca. Preparamos um pacote de mentira, travamos e depois o alteramos, sem mudar a versão:

```bash
pip install --require-hashes -r requirements.txt
```

```text saída
ERROR: THESE PACKAGES DO NOT MATCH THE HASHES FROM THE REQUIREMENTS FILE.
        Expected sha256 80f70bc4d806f596e6c3e4e3…
             Got        2f4720991886a2ae13d64932…
```

Mesmo nome, mesma versão, conteúdo diferente: **recusado**. No Node, o equivalente é `npm ci`, que instala só o que está travado.

## Atualizar

Quem atualiza uma vez por ano muda cem coisas de uma vez e tem medo. Quem atualiza toda semana muda três.

| Tipo | Quando |
| --- | --- |
| correção de falha **em uso por invasores** | hoje |
| correção de segurança | esta semana |
| versão pequena (4.2 → 4.3) | na rotina semanal, junto com outras |
| versão grande (4 → 5) | planejada, uma por vez |

E a novidade: **espere uns dias** pelas versões comuns. Boa parte dos pacotes adulterados é descoberta em horas ou poucos dias. Renovate, Dependabot, pnpm e outros têm uma opção para só propor versões com alguns dias de vida. Correções de segurança passam na frente.

## Rotina

- [ ] Um robô abre os pedidos de atualização, em grupo
- [ ] Os testes dizem se quebrou
- [ ] Alguém lê o resumo das mudanças
- [ ] Biblioteca nova é decisão de **duas** pessoas
- [ ] Uma vez por trimestre: o que dá para **remover**?

A última é a mais barata de todas. O que não está lá não precisa ser atualizado, nem pode ser invadido.

> [!nao] O alerta que ninguém fecha
>
> Trezentos avisos abertos são o mesmo que nenhum. Veja primeiro o que é **alcançável** pelo seu código e o que já é explorado. O resto entra na rotina.

> [!atencao] Saiba explicar
>
> Para cada direta, uma frase: “está aqui porque…”. Se ninguém souber completar, tente tirar e rode os testes.
