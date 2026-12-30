> [!definicao]
>
> **Pós-exploração** é a etapa que responde o que a falha **significa**: que sistemas, dados e funções ficam ao alcance a partir daquele ponto. O nome em inglês para esse alcance é *blast radius*.

> [!analogia] A pedra no lago
>
> A pedra é pequena e cai em um lugar só. As ondas é que chegam à margem, ao barquinho, à taboa. Quem mede o estrago não olha a pedra. Olha quem estava na água e até onde o círculo foi antes de sumir.

```animacao
pedra-no-lago
```

## Do técnico ao que dói

| O que o teste achou | O que a direção precisa ouvir |
| --- | --- |
| “obtive acesso à conta da secretaria” | “por uma senha, dá para ler a ficha de saúde de 412 alunos” |
| “o serviço roda como administrador” | “uma falha no site entrega o servidor inteiro” |
| “a cópia de segurança é acessível” | “quem entrar apaga também o que nos salvaria” |

A coluna da direita decide orçamento. A da esquerda, não.

## Calcular sem abrir nada

Para saber até onde a conta vai, não é preciso ir. As permissões contam. Este é um recorte inventado da escola:

```json acessos.json
{
  "beto":        ["grupo:cantina"],
  "lia":         ["grupo:secretaria"],
  "svc-backup":  ["grupo:copias"],
  "grupo:cantina":    ["sistema de estoque"],
  "grupo:secretaria": ["fichas de alunos", "grupo:relatorios"],
  "grupo:relatorios": ["notas", "folha de pagamento"],
  "grupo:copias":     ["fichas de alunos", "notas", "folha de pagamento", "cópias de segurança"]
}
```

```py alcance.py
import json

G = json.load(open("acessos.json"))
SENSIVEL = {"fichas de alunos": 5, "folha de pagamento": 4, "notas": 3, "cópias de segurança": 5, "sistema de estoque": 1}

def alcanca(quem, caminho=()):
    for x in G.get(quem, []):
        if x in SENSIVEL:
            yield x, caminho + (quem,)
        elif x not in caminho:
            yield from alcanca(x, caminho + (quem,))

for conta in ("beto", "lia", "svc-backup"):
    r = dict(alcanca(conta))
    print(f"{conta}: peso {sum(SENSIVEL[d] for d in r)}")
    for dado, via in r.items():
        print(f"   {dado:<21} via {' > '.join(via[1:])}")
```

O resultado:

```text saída
beto: peso 1
   sistema de estoque    via grupo:cantina
lia: peso 12
   fichas de alunos      via grupo:secretaria
   notas                 via grupo:secretaria > grupo:relatorios
   folha de pagamento    via grupo:secretaria > grupo:relatorios
svc-backup: peso 17
   fichas de alunos      via grupo:copias
   notas                 via grupo:copias
   folha de pagamento    via grupo:copias
   cópias de segurança   via grupo:copias
```

Duas surpresas, e nenhuma exigiu entrar em lugar nenhum. **Lia lê a folha de pagamento**, porque alguém pôs o grupo da secretaria dentro do grupo de relatórios. E a conta mais perigosa da escola é a **do backup**, que ninguém vigia, porque “é só um serviço”.

## O que um profissional faz, e onde para

Em um teste, essa etapa é **curta e olhada de perto**:

- lista o que a conta alcança;
- prova **um** acesso, com dado de teste;
- para, e telefona.

Não procura “tudo o que der”, não mantém acesso e não copia. O tempo aqui é o de maior risco para o cliente.

## O rastro

Quem acaba de entrar precisa se orientar. Pergunta quem é, a que grupos pertence, que máquinas existem, que pastas estão compartilhadas. No ATT&CK, é a tática [*Discovery*](https://attack.mitre.org/tactics/TA0007/). Cada pergunta, sozinha, é inocente. **Várias em um minuto**, vindas da conta de alguém da secretaria, não são.

- [ ] Alerta para sequência de comandos de descoberta em conta comum.
- [ ] Alerta para leitura em volume fora do costume.
- [ ] Arquivo-isca em pasta que ninguém deveria abrir.

## Diminuir o círculo

| Alcance vem de | Aperte assim |
| --- | --- |
| grupo dentro de grupo | revisar aninhamentos duas vezes por ano |
| conta de serviço poderosa | permissão só do que faz; sem entrada interativa |
| cópia de segurança | outra conta, outro lugar, versão que não se apaga |
| sessão que dura semanas | prazo menor, e revogar de verdade |

Refaça a conta depois. O **peso** da Lia caiu? Então houve melhora, e dá para mostrar.

> [!nao] Pesos de exemplo
>
> Os números de 1 a 5 são escolha da escola. Defina com quem responde pelos dados, em uma conversa de meia hora.

> [!atencao] Comece pelas contas de serviço
>
> Liste as cinco mais antigas e calcule o alcance de cada uma. É quase certo que uma delas tenha mais poder que a direção.

## Fontes

- [ATT&CK: Discovery](https://attack.mitre.org/tactics/TA0007/)
- [NIST SP 800-115](https://csrc.nist.gov/pubs/sp/800/115/final)
