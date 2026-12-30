> [!definicao]
>
> **Ransomware** é um programa que **cifra** os arquivos da vítima e cobra pela chave. Hoje, a maioria dos grupos também **copia** os dados antes e ameaça publicá-los. São dois incidentes em um: parada e vazamento.

> [!analogia] O incêndio no prédio
>
> Você não começa contando o que queimou. Fecha as **portas corta-fogo**, para salvar os outros andares. Confere se a **saída** está livre. Só depois vem o bombeiro com a prancheta. Quem corre primeiro para salvar o sofá perde o andar de cima.

```animacao
portas-corta-fogo
```

## Os primeiros 15 minutos

1. **Isole** o que está sendo cifrado: cabo, Wi-Fi, porta do switch. Aqui, se não der para isolar, **desligue**.
2. **Proteja o backup**: desconecte-o da rede agora, mesmo que pareça bem.
3. **Bloqueie** a conta que está mexendo nos arquivos.
4. **Avise**: “não ligue nenhum computador, não entre no compartilhado”.
5. **Fotografe** o bilhete com o celular.

O segundo item é o que decide se a história acaba bem. Os grupos procuram o backup **antes** de começar a cifrar.

## A primeira hora

- [ ] Declarado como **crítico**, com alguém coordenando
- [ ] Conversa em canal **fora** da empresa
- [ ] Lista do que está atingido e do que **ainda não** está
- [ ] Seguradora e ajuda externa chamadas
- [ ] Contas de administrador: sessões encerradas, senhas trocadas a partir de máquina **limpa**
- [ ] Ligações com parceiros e filiais cortadas, com aviso

## Medir o estrago

Duas perguntas valem ouro: **quando** começou e **de onde** partiu. Os horários dos arquivos respondem. No laboratório, substituí o conteúdo de alguns arquivos de teste por bytes aleatórios e mudei o nome, para imitar o **resultado**. Um programa só de leitura mede:

```py estrago.py
import math
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

BRASILIA = timezone(timedelta(hours=-3))

def desordem(dados):
    """0 = tudo igual; perto de 8 = parece aleatório, como um arquivo cifrado."""
    total = len(dados)
    return -sum(n / total * math.log2(n / total) for n in Counter(dados).values())

pastas = defaultdict(lambda: [0, 0])
horas = []
for arquivo in Path("compartilhado").rglob("*"):
    if arquivo.is_file():
        atingido = desordem(arquivo.read_bytes()) > 7.5
        pastas[arquivo.parent.name][0] += 1
        pastas[arquivo.parent.name][1] += atingido
        if atingido:
            horas.append(arquivo.stat().st_mtime)

for pasta, (total, ruins) in sorted(pastas.items(), key=lambda p: -p[1][1] / p[1][0]):
    print(f"{pasta:<12} {ruins:>3} de {total:>3} atingidos")
inicio, fim = (datetime.fromtimestamp(h, BRASILIA) for h in (min(horas), max(horas)))
print(f"primeiro às {inicio:%H:%M:%S}, último às {fim:%H:%M:%S}, {len(horas) / ((fim - inicio).seconds / 60):.0f} arquivos por minuto")
```

O resultado:

```text saída
matriculas    80 de  80 atingidos
financeiro    60 de  60 atingidos
professores   17 de  50 atingidos
direcao        0 de  30 atingidos
primeiro às 16:41:00, último às 16:51:55, 14 arquivos por minuto
```

Ele parou no **meio** de uma pasta: foi quando alguém puxou o cabo. A pasta da direção escapou. E a hora do primeiro arquivo diz qual conta estava logada e de qual máquina, nos registros do servidor.

A “desordem” alta também aparece em fotos e arquivos compactados. Aqui funciona porque eram planilhas.

## O começo é antes

A cifragem é o **fim** do ataque. A entrada costuma ser dias ou semanas antes. Procure a primeira conta estranha, e só então escolha o backup. Restaurar para um dia em que o invasor já estava dentro é convidá-lo de volta.

## Pagar?

As polícias e o CERT.br recomendam **não pagar**. Os motivos são práticos:

- Quem paga nem sempre recebe uma chave que funciona.
- Os dados copiados continuam com eles.
- Quem pagou uma vez vira alvo de novo.
- Pagar a um grupo sob sanções pode ser **crime** em alguns países.

Quem decide é a direção, com advogado e seguradora. Nunca o plantão. E ninguém conversa com os criminosos por conta própria.

Antes, veja o [No More Ransom](https://www.nomoreransom.org/pt/index.html), iniciativa de polícias europeias e empresas. Ela reúne chaves gratuitas para algumas famílias. Guarde os arquivos cifrados: a chave pode surgir meses depois.

## O primeiro dia

| Frente | Tarefa |
| --- | --- |
| Investigar | por onde entraram, o que foi copiado |
| Recuperar | testar **um** backup em rede separada |
| Funcionar | como a escola trabalha sem sistema: papel, telefone |
| Avisar | direção, equipe, famílias; [ANPD](/conceitos/comunicar-a-anpd), se há dados pessoais |
| Registrar | ocorrência na polícia |

## Quanto tempo leva?

Mais do que se espera. Restaurar **todos** os servidores leva dias, mesmo com backup bom, porque ninguém nunca fez todos de uma vez. Meça antes: quanto demora restaurar **um**?

> [!nao] Restaurar por cima
>
> Voltar o backup para o mesmo servidor, sem reinstalar, cifra o backup também. Máquina nova, rede separada, porta de entrada fechada.

> [!atencao] A lista em papel
>
> Tenha impressa a ordem de importância dos sistemas e os telefones. No dia, a planilha com essa lista vai se chamar `sistemas.csv.trancado`.
