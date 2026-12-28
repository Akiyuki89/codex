> [!definicao]
>
> **Investigar o histórico** é perguntar a versões antigas “você também tem este defeito?”. O `git bisect` escolhe qual versão perguntar, sempre no meio do que falta, e cada resposta joga metade fora.

> [!analogia] O pisca-pisca da árvore
>
> Uma lâmpada queimada apagou o cordão inteiro de 128. Trocar uma por uma leva a noite. Você testa **o meio**: se a primeira metade acende, o defeito está na segunda. Corta de novo. Em sete testes, a lâmpada está na sua mão.

```animacao
pisca-pisca-da-arvore-git
```

## Um histórico para investigar

Um projeto novinho não ensina isto. Este programa inventa cinco anos de trabalho, com 5.000 merges, 20 mil fichas de animais, fotos que mudam e **um defeito escondido**:

```py laboratorio/historia.py
"""Inventa a história da rede de clínicas: 5.000 pedidos de merge em cinco anos.

uso: python3 historia.py <pasta-do-projeto> <servidor.git>
O git fast-import lê a história pronta pela entrada padrão, sem criar pasta nenhuma.
"""
import random, subprocess, sys
from pathlib import Path

projeto, servidor = Path(sys.argv[1]), sys.argv[2]
PEDIDOS, FICHAS, FOTOS, DEFEITO = 5000, 20_000, 400, 3137
sorte = random.Random(7)  # mesma semente, mesma história, mesmos códigos de commit
PESSOAS = ["ana", "bruno", "carla", "davi", "elisa", "fabio"]

subprocess.run(["git", "init", "-q", "--bare", "-b", "main", servidor], check=True)
git = subprocess.Popen(["git", "-C", servidor, "fast-import", "--quiet"], stdin=subprocess.PIPE)
marca, hora = 0, 1_640_995_200  # 1º de janeiro de 2022


def dados(conteudo):
    conteudo = conteudo if isinstance(conteudo, bytes) else conteudo.encode()
    git.stdin.write(b"data %d\n%s\n" % (len(conteudo), conteudo))


def commit(ref, pessoa, titulo, arquivos, pais=()):
    global marca, hora
    marca, hora = marca + 1, hora + sorte.randint(2000, 15000)
    quem = f"{pessoa.title()} <{pessoa}@clinica.example> {hora} -0300"
    git.stdin.write(f"commit {ref}\nmark :{marca}\nauthor {quem}\ncommitter {quem}\n".encode())
    dados(titulo)
    for i, pai in enumerate(pais):
        git.stdin.write(f"{'merge' if i else 'from'} :{pai}\n".encode())
    for caminho, conteudo, modo in arquivos:
        git.stdin.write(f"M {modo} inline {caminho}\n".encode())
        dados(conteudo)
    return marca


ficha = lambda n: f"conteudo/fichas/{n % 200:03}/animal-{n:05}.md"
foto = lambda n: f"conteudo/fotos/{n:03}.jpg"
foto_nova = lambda: sorte.randbytes(sorte.randint(30_000, 120_000))
texto = lambda n: f"# Animal {n}\n\nPeso: {sorte.randint(1, 60)} kg\nVisitas: {sorte.randint(1, 40)}\n"

DATAS = (projeto / "libs/datas/datas.mjs").read_text()
DATAS_RUIM = DATAS.replace("Math.min(dia, ultimoDia)", "dia").replace(
    "  const ultimoDia = new Date(Date.UTC(ano, mes + meses, 0)).getUTCDate();\n", "")
assert DATAS_RUIM != DATAS

inicio = [(str(a.relative_to(projeto)), a.read_bytes(), 100755 if a.stat().st_mode & 0o100 else 100644)
          for a in sorted(projeto.rglob("*")) if a.is_file()]
inicio += [(ficha(n), texto(n), 100644) for n in range(FICHAS)]
inicio += [(foto(n), foto_nova(), 100644) for n in range(FOTOS)]
principal = commit("refs/heads/main", "ana", "build: começa o repositório único", inicio)

feriados = "export const FERIADOS = [\n];\n"
for n in range(1, PEDIDOS + 1):
    pessoa, ponta, mudou = sorte.choice(PESSOAS), principal, {}

    def passo(titulo, *arquivos):
        mudou.update(arquivos)
        return commit("refs/heads/obra", pessoa, titulo, [(c, t, 100644) for c, t in arquivos], (ponta,))

    if n == DEFEITO:
        assunto = "arruma-datas"
        ponta = passo("test(datas): cobre a virada de ano", ("libs/datas/notas.md", "Virada de ano conferida.\n"))
        ponta = passo("refactor(datas): simplifica a soma de meses", ("libs/datas/datas.mjs", DATAS_RUIM))
    elif n % 31 == 0:  # commit pela metade no meio do ramo, consertado logo depois
        assunto = "feriados"
        atual = DATAS_RUIM if n > DEFEITO else DATAS
        ponta = passo("chore(datas): pela metade", ("libs/datas/datas.mjs", atual + "export const = \n"))
        feriados = feriados.replace("];", f'  "{2022 + n // 1000}-{n % 12 + 1:02}-{n % 28 + 1:02}",\n];')
        ponta = passo("feat(datas): acrescenta um feriado",
                      ("libs/datas/datas.mjs", atual), ("libs/datas/feriados.mjs", feriados))
    elif n % 9 == 0:
        assunto = "troca-fotos"
        ponta = passo("docs(site): troca as fotos", *[(foto(sorte.randrange(FOTOS)), foto_nova()) for _ in range(3)])
    else:
        assunto = "fichas"
        for _ in range(sorte.randint(1, 3)):
            quais = [sorte.randrange(FICHAS) for _ in range(4)]
            ponta = passo("docs(fichas): atualiza pesos", *[(ficha(q), texto(q)) for q in quais])
    principal = commit("refs/heads/main", pessoa, f"Merge {pessoa}/{n}-{assunto}",
                       [(c, t, 100644) for c, t in mudou.items()], (principal, ponta))
    if n % 500 == 0:
        git.stdin.write(f"tag agenda/v1.{n // 500}.0\nfrom :{principal}\ntagger Fila <fila@clinica.example> {hora} -0300\n".encode())
        dados(f"agenda 1.{n // 500}.0")
git.stdin.write(b"reset refs/heads/obra\nfrom 0000000000000000000000000000000000000000\n\ndone\n")
git.stdin.close()
sys.exit(git.wait())
```

`git fast-import` recebe os commits prontos por um cano, sem abrir pasta nenhuma. É a ferramenta que os conversores usam para trazer projetos de outros sistemas.

```bash laboratorio/abrir.sh
#!/usr/bin/env bash
# Monta o "GitHub de treino" em ./treino: um servidor com história, portão e regras.
set -euo pipefail
projeto=$(readlink -f "$(dirname "$0")/..")
mkdir treino && cd treino
echo "Escrevendo cinco anos de história…"
python3 "$projeto/laboratorio/historia.py" "$projeto" servidor.git
mkdir servidor.git/regras
cp -R "$projeto/ferramentas" "$projeto/servidor" servidor.git/regras/
ln -s ../regras/servidor/pre-receive servidor.git/hooks/pre-receive
git -C servidor.git config uploadpack.allowFilter true # permite o clone parcial
git -C servidor.git gc --quiet
echo "Pronto: $(git -C servidor.git rev-list --count main) commits, $(du -sm servidor.git | cut -f1) MB"
```

```bash
clinica/laboratorio/abrir.sh
clinica/ferramentas/comecar.sh "file://$PWD/treino/servidor.git" apps/agenda ana
```

```text
Pronto: 14444 commits, 162 MB
```

Levou 14 segundos na nossa máquina.

## A reclamação vira prova

Um cliente vacinou a gata em 31 de janeiro. O reforço, um mês depois, apareceu em **3 de março**. O primeiro passo não é abrir o código. É escrever a prova:

```js laboratorio/fim-do-mes.test.mjs
// A reclamação do cliente virou prova: vacina em 31/01, reforço em um mês.
import test from "node:test";
import assert from "node:assert/strict";
const { somarMeses } = await import(`${process.env.RAIZ ?? process.cwd()}/libs/datas/datas.mjs`);

test("reforço não pula fevereiro", () => assert.equal(somarMeses("2026-01-31", 1), "2026-02-28"));
```

```text
  + '2026-03-03'
  - '2026-02-28'
```

A prova fica **fora** do histórico. As versões antigas não a conhecem, então ela recebe pela variável `RAIZ` a pasta que deve examinar.

## O caçador

```bash ferramentas/cacar.sh
#!/usr/bin/env bash
# Acha o merge que trouxe um defeito, sem mexer na sua pasta de trabalho.
# uso: cacar.sh <bom> <ruim> <prova.mjs> [caminhos...]
set -euo pipefail
bom=$1 ruim=$2 prova=$(readlink -f "$3"); shift 3
raiz=$(git rev-parse --show-toplevel)
copia=$(mktemp -d)
trap 'cd "$raiz"; git worktree remove --force "$copia"; rm -f "$copia.log"' EXIT
git worktree add --quiet --detach --no-checkout "$copia" "$ruim"
cd "$copia"
git sparse-checkout set apps libs ferramentas # cada passo troca só as pastas que a prova usa
git checkout --quiet

git bisect start --first-parent "$ruim" "$bom" -- "$@" >/dev/null
if ! RAIZ=$copia git bisect run bash -c '
  for f in "$RAIZ"/libs/*/*.mjs; do node --check "$f" 2>/dev/null || exit 125; done # nem abre: pule
  node --test "$0"' "$prova" >"$copia.log" 2>&1; then
  tail -5 "$copia.log" >&2; exit 1
fi
culpado=$(git rev-parse refs/bisect/bad)
echo "Versões testadas: $(grep -c '^running' "$copia.log")"
git show --no-patch --format='Culpado: %h %s (%an, %as)' "$culpado"
git log --format='  %h %s' "$culpado^1..$culpado^2"
```

```bash
ferramentas/cacar.sh agenda/v1.1.0 main ../clinica/laboratorio/fim-do-mes.test.mjs libs/datas
```

```text
Versões testadas: 7
Culpado: 2d8c0fcbb Merge davi/3137-arruma-datas (Davi, 2024-06-14)
  4012e5ed7 refactor(datas): simplifica a soma de meses
  9d8739b5e test(datas): cobre a virada de ano
```

São quatro decisões:

- **`--first-parent`** anda só pelos merges da `main`. Os commits do meio de um ramo podem estar quebrados, e com razão: alguém estava trabalhando.
- **O caminho no final** diz a pasta suspeita. Dos 4.500 merges do período, 146 mexeram em `libs/datas`.
- **`exit 125`** quer dizer “esta versão nem abre, pule”. Responder “ruim” acusaria um inocente.
- **Um *worktree* à parte** guarda a investigação. Seu trabalho pela metade continua onde estava.

| Como procurar | Testes | Tempo |
| --- | --- | --- |
| Um merge por vez, do mais antigo ao culpado | 2.637 | Não medimos |
| `bisect` em todos os merges | 12 | 2,3 s |
| `bisect` nos que mexeram em `libs/datas` | 7 | 1,4 s |

Cinco testes a menos parecem pouco, porque cada um leva um décimo de segundo. Se a sua prova precisa compilar o projeto e leva cinco minutos, são 25 minutos.

## Entender antes de consertar

Achado o commit, falta o motivo. Duas perguntas ao histórico respondem:

```bash
git blame -s -L4,4 libs/datas/datas.mjs
git log --oneline -S'Math.min(dia' -- libs/datas/datas.mjs
```

```text
4012e5ed7f 4)   const d = new Date(Date.UTC(ano, mes - 1 + meses, dia));
4012e5ed7 refactor(datas): simplifica a soma de meses
dd24dd4d3 build: começa o repositório único
```

`blame` mostra quem deixou a linha **como está**. `-S` mostra quando um texto **entrou ou saiu**, e por isso acha o que foi apagado. Davi tirou a proteção do fim do mês porque nenhum teste explicava para que ela servia.

O conserto devolve a proteção e **traz a prova junto**, para dentro de `libs/datas`. Da próxima vez, quem simplificar demais descobre em um segundo.

> [!nao] Usar o culpado para culpar
>
> O título diz “Culpado”, e é um commit. Davi trabalhou com os testes que existiam, alguém revisou e a esteira aprovou. A pergunta útil é o que faltou **no caminho**. A resposta era um teste.

> [!atencao] O defeito precisa responder sempre igual
>
> Se a prova depende da hora, da rede ou da sorte, uma resposta errada manda a busca para a metade errada, e ela termina com ar de certeza num commit inocente. Na dúvida, rode a prova três vezes na versão boa e três na ruim antes de começar.
