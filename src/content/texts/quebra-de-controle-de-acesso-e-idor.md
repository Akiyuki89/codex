> [!definicao]
>
> **Controle de acesso quebrado** é deixar alguém ver ou fazer algo sem direito. **IDOR** (*Insecure Direct Object Reference*) é o caso mais comum: o sistema usa o número que a pessoa mandou, sem conferir se o registro é dela.

> [!analogia] A ficha da chapelaria
>
> Você deixa o casaco e recebe a ficha 40. Na saída, alguém diz “quarenta e um, por favor”. O atendente olha o cabide 41 e entrega o casaco. Ele conferiu que a ficha existe. Não conferiu de quem era.

```animacao
ficha-da-chapelaria
```

## Quatro formas

| Forma | Exemplo no portal |
| --- | --- |
| **De lado** | responsável vê o boletim de outra família |
| **Para cima** | aluno abre a tela de lançar notas |
| **Função esquecida** | o botão some da tela, e a rota continua respondendo |
| **Campo demais** | a pessoa pode editar o perfil, e o pedido aceita `papel: "admin"` |

A terceira engana muito. Esconder o botão é conforto para quem usa. Quem protege é o servidor.

## O defeito e a correção

```py boletim.py
BOLETINS = {101: {"aluno": "ana", "media": 8.5}, 102: {"aluno": "caio", "media": 6.0}}
FILHOS = {"rosa": {"ana"}, "jorge": {"caio"}}

class NaoEncontrado(Exception):
    pass

def ver_sem_conferir(pessoa, numero):
    return BOLETINS[numero]                       # pessoa nem é usada

def ver(pessoa, numero):
    b = BOLETINS.get(numero)
    if b is None or b["aluno"] not in FILHOS.get(pessoa, set()):
        raise NaoEncontrado                       # a mesma resposta nos dois casos
    return b

if __name__ == "__main__":
    print("sem conferir, rosa pede o 102:", ver_sem_conferir("rosa", 102))
    for n in (101, 102, 999):
        try:
            print(f"conferindo, rosa pede o {n}:", ver("rosa", n))
        except NaoEncontrado:
            print(f"conferindo, rosa pede o {n}: não encontrado")
```

O resultado:

```text saída
sem conferir, rosa pede o 102: {'aluno': 'caio', 'media': 6.0}
conferindo, rosa pede o 101: {'aluno': 'ana', 'media': 8.5}
conferindo, rosa pede o 102: não encontrado
conferindo, rosa pede o 999: não encontrado
```

Na primeira função, a variável `pessoa` existe e **não é usada**. Em uma revisão, é o sinal mais rápido de procurar.

O 102 e o 999 respondem igual de propósito. “Você não tem acesso ao 102” contaria que o 102 existe.

## Ponha o dono na consulta

Buscar e depois conferir funciona até alguém esquecer o segundo passo. Melhor é a consulta que **só alcança** o que pode:

```sql
SELECT b.*
FROM boletins b
JOIN responsaveis r ON r.aluno_id = b.aluno_id
WHERE b.id = ? AND r.pessoa_id = ?;   -- a pessoa vem da sessão, nunca do pedido
```

Se o banco permitir, a segurança por linha (*row level security*) do PostgreSQL faz isso para todas as consultas.

## Números difíceis não são permissão

Trocar `101` por um código longo e aleatório atrapalha quem chuta. Só que endereços vazam: em histórico, em e-mail encaminhado, em captura de tela. Use, se quiser, **junto** com a conferência.

## O teste em tabela

Escreva quem pode o quê, e deixe o computador conferir tudo a cada mudança:

```py matriz.py
from boletim import NaoEncontrado, ver, ver_sem_conferir

ESPERADO = {
    ("rosa", 101): True, ("rosa", 102): False,
    ("jorge", 101): False, ("jorge", 102): True,
    ("visitante", 101): False, ("visitante", 102): False,
}

def pode(f, pessoa, numero):
    try:
        f(pessoa, numero)
        return True
    except NaoEncontrado:
        return False

for f in (ver_sem_conferir, ver):
    erros = [k for k, certo in ESPERADO.items() if pode(f, *k) != certo]
    print(f"{f.__name__:<18} {len(ESPERADO) - len(erros)}/{len(ESPERADO)} certos", erros or "")
```

O resultado:

```text saída
ver_sem_conferir   2/6 certos [('rosa', 102), ('jorge', 101), ('visitante', 101), ('visitante', 102)]
ver                6/6 certos 
```

Um [escâner](/conceitos/dast-contra-o-ambiente-de-teste) não encontraria isso. Para ele, a página abriu, com código 200 e sem erro. Só a tabela sabe que Rosa **não deveria** ver o 102.

## Perceber nos registros

Registre **quem**, **qual registro** e **se foi negado**. Com isso, dois sinais aparecem:

- uma conta com muitos “não encontrado” em sequência;
- uma conta que abriu em uma hora mais registros do que abre em um ano.

O segundo pega o caso em que a falha existe e está sendo usada, porque ali tudo responde 200.

## Prevenir em todo o sistema

- [ ] Negar por padrão: rota nova sem regra não responde.
- [ ] Um ponto único que decide, chamado por todas as rotas.
- [ ] A pessoa sai da sessão, nunca de um campo do pedido.
- [ ] Lista de campos aceitos em cada edição.
- [ ] Tabela de testes com pelo menos duas famílias.
- [ ] Arquivos (PDF, foto) passam pela mesma conferência.

O último é o esquecido clássico. O boletim na tela está protegido, e o PDF dele está em um endereço aberto.

> [!nao] Teste no que é seu
>
> Trocar números no sistema dos outros para “ver se abre” pode ser crime, mesmo por curiosidade. Faça isso nos seus sistemas, com duas contas suas, ou nos laboratórios da PortSwigger e do TryHackMe.

> [!atencao] Duas contas no navegador
>
> Entre com Rosa em uma janela e Jorge em outra, anônima. Copie um endereço de uma para a outra. Cinco minutos por tela, e é o teste mais valioso que existe.

## Fontes

- [OWASP: autorização](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [CWE-639](https://cwe.mitre.org/data/definitions/639.html)
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
