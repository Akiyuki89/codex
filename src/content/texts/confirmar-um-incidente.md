> [!definicao]
>
> Um **evento** é qualquer coisa registrada. Um **alerta** é um evento que chamou atenção. Um **incidente** é o que prejudica, ou ameaça prejudicar, dados e serviços. **Confirmar** é decidir, com o que se tem na mão, em qual das três caixas o caso está.

> [!analogia] O barulho no quintal
>
> Duas da manhã, um estrondo. Pode ser o gato, o vento ou alguém. Você não chama a polícia para cada barulho, e também **não volta a dormir** sem olhar. Acende a luz, vê pela janela. O vaso caiu, e o gato está em cima do muro. Se o portão estivesse **aberto**, a conversa seria outra.

```animacao
barulho-no-quintal
```

## Quinze minutos, cinco perguntas

1. **O que** aconteceu, exatamente? O registro bruto, e não o título do alerta.
2. **Quem** é o dono da conta ou da máquina? Ligue e pergunte.
3. Há uma **explicação comum**? Manutenção, viagem, sistema novo?
4. Existe uma **segunda fonte** que confirme?
5. Se for verdade, **quanto pior** fica em uma hora?

A quinta decide o ritmo. Um caso duvidoso que pode cifrar tudo merece mais pressa do que um certo e parado.

## Dois casos parecidos

O mesmo alerta tocou duas vezes: “muitas senhas erradas e depois um acerto”. Os registros:

```text acessos.log
2026-12-28T08:01:10 conta=beto    ip=10.0.4.31     pais=BR resultado=erro
2026-12-28T08:01:19 conta=beto    ip=10.0.4.31     pais=BR resultado=erro
2026-12-28T08:01:31 conta=beto    ip=10.0.4.31     pais=BR resultado=erro
2026-12-28T08:02:02 conta=beto    ip=10.0.4.31     pais=BR resultado=ok
2026-12-28T03:12:01 conta=lia     ip=203.0.113.50  pais=ZZ resultado=erro
2026-12-28T03:12:03 conta=lia     ip=203.0.113.50  pais=ZZ resultado=erro
2026-12-28T03:12:05 conta=lia     ip=203.0.113.50  pais=ZZ resultado=erro
2026-12-28T03:12:07 conta=lia     ip=203.0.113.50  pais=ZZ resultado=ok
2026-12-28T03:14:40 conta=lia     ip=203.0.113.50  pais=ZZ acao=criou-regra-de-email
2026-12-28T07:58:00 conta=lia     ip=10.0.4.18     pais=BR resultado=ok
```

Um programa junta o que ajuda a decidir:

```py confirma.py
import re
from collections import defaultdict
from datetime import datetime

casos = defaultdict(list)
for linha in open("acessos.log"):
    campos = dict(re.findall(r"(\w+)=(\S+)", linha))
    campos["hora"] = datetime.fromisoformat(linha.split()[0])
    casos[campos["conta"]].append(campos)

for conta, eventos in casos.items():
    eventos.sort(key=lambda e: e["hora"])
    erros = [e["hora"] for e in eventos if e.get("resultado") == "erro"]
    ritmo = (erros[-1] - erros[0]).seconds / (len(erros) - 1)
    sinais = {
        "endereço fora da escola": not eventos[0]["ip"].startswith("10."),
        "fora do horário (22h às 6h)": not 6 <= eventos[0]["hora"].hour < 22,
        "ritmo de máquina (menos de 3 s)": ritmo < 3,
        "mudou algo logo depois de entrar": any("acao" in e for e in eventos),
        "dois países no mesmo dia": len({e["pais"] for e in eventos}) > 1,
    }
    print(f"{conta}: {sum(sinais.values())} de {len(sinais)} sinais")
    for nome, presente in sinais.items():
        print("   ", "sim" if presente else "não", nome)
```

O resultado:

```text saída
beto: 0 de 5 sinais
    não endereço fora da escola
    não fora do horário (22h às 6h)
    não ritmo de máquina (menos de 3 s)
    não mudou algo logo depois de entrar
    não dois países no mesmo dia
lia: 5 de 5 sinais
    sim endereço fora da escola
    sim fora do horário (22h às 6h)
    sim ritmo de máquina (menos de 3 s)
    sim mudou algo logo depois de entrar
    sim dois países no mesmo dia
```

- **Beto**: voltou de férias e esqueceu a senha. Uma ligação de um minuto confirmou.
- **Lia**: dormia às 3h12. E uma **regra de e-mail** criada dois minutos depois não tem explicação comum. **É incidente.**

O programa não decide. Ele põe as perguntas em ordem, e a ligação faz o resto.

## A ligação

Use um telefone que **você** já tinha, e não o que veio na mensagem suspeita. E não acuse:

- Bom: “Você entrou no sistema de madrugada?”
- Ruim: “O que você fez com a sua conta?”

## Quando declarar

| Situação | Decisão |
| --- | --- |
| Explicação comum **confirmada** | fecha, com o motivo escrito |
| Sem explicação, dano pequeno e parado | investiga mais, com hora para decidir |
| Sem explicação, e **pode piorar** | declara agora |
| Alguém está agindo neste momento | declara e contém |

Defina um relógio: “se em 30 minutos eu não souber explicar, declaro”. Sem isso, a dúvida se arrasta a tarde toda.

## Ao declarar

- [ ] Abra o registro com a **hora em que se soube**. Prazos legais dependem dela
- [ ] Dê um nome neutro: “Incidente 2026-14”, e não “o vazamento da Lia”
- [ ] Diga o nível e quem coordena
- [ ] Copie os registros que se apagam sozinhos

## Os dois erros

- **Gritar lobo.** Dez falsos incidentes, e ninguém corre no décimo primeiro. Cura: [medir o alarme falso](/conceitos/alarme-falso-medir-e-reduzir).
- **Minimizar.** “Deve ser o sistema.” Este custa mais. Em dúvida real, trate como verdadeiro.

> [!nao] Testar no lugar do invasor
>
> Não abra o link nem rode o arquivo “para ver o que acontece”. Isso pode espalhar o problema e avisar quem está do outro lado. Copie e examine em lugar isolado.

> [!atencao] Escreva os que não eram
>
> O registro de um alarme falso bem explicado economiza a próxima investigação igual. Duas linhas: o que parecia, o que era.
