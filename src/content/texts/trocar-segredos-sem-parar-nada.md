> [!definicao]
>
> **Trocar** (ou *rotacionar*) um segredo é substituir uma senha ou chave por outra. O difícil não é gerar a nova: é que vários programas usam a velha **neste instante**, e eles não mudam todos no mesmo segundo.

> [!analogia] Trocar a fechadura do prédio com quarenta moradores
>
> O chaveiro que troca e vai embora deixa trinta e nove do lado de fora. O bom instala uma que aceita **as duas chaves**. Entrega a nova, de porta em porta. Quando a última pessoa mostra que a nova abre, ele desativa a antiga. Ninguém dormiu na calçada.

```animacao
fechadura-do-predio
```

## A diferença, em números

O portal tem três servidores. Cada um relê a senha em um momento diferente, como na vida real. Simulamos um minuto com dez pedidos por segundo:

```py simula.py
RELE = {"servidor 1": 12, "servidor 2": 20, "servidor 3": 28}   # segundo em que cada um passa à nova
TROCA = 10                                                       # segundo em que a nova passa a existir

def roda(desliga_velha):
    erros = 0
    for segundo in range(60):
        aceitas = set()
        if segundo < desliga_velha:
            aceitas.add("velha")
        if segundo >= TROCA:
            aceitas.add("nova")
        for pedido in range(10):
            servidor = list(RELE)[pedido % 3]
            usa = "nova" if segundo >= RELE[servidor] else "velha"
            erros += usa not in aceitas
    return erros

print("troca direta (a velha morre na hora):", roda(desliga_velha=TROCA), "erros")
print("as duas valem por 30 segundos:       ", roda(desliga_velha=TROCA + 30), "erros")
print("desligou a velha cedo demais:        ", roda(desliga_velha=25), "erros")
```

O resultado:

```text saída
troca direta (a velha morre na hora): 92 erros
as duas valem por 30 segundos:        0 erros
desligou a velha cedo demais:         9 erros
```

O terceiro caso é o traiçoeiro: a ordem estava certa, e faltou **conferir** se todos já tinham mudado.

## Os quatro passos

**A troca**

```fluxo
criar | a nova passa a existir; a velha continua
distribuir | cofre, servidores, esteira, parceiros
conferir | alguém ainda usa a velha? olhe o registro
desligar | desative; dias depois, apague
```

O passo 3 precisa de **prova**. Bons sistemas registram qual chave foi usada (o apelido, nunca o valor).

## Quando só pode haver uma

Muitos bancos aceitam uma senha por usuário. A saída são **dois usuários**, que se revezam:

| Mês | Em uso | Descansando |
| --- | --- | --- |
| janeiro | `portal_a` | `portal_b` |
| fevereiro | `portal_b`, com senha recém-trocada | `portal_a` |
| março | `portal_a`, com senha recém-trocada | `portal_b` |

Você troca a senha de quem está **descansando**, com calma, testa, e só então aponta o portal para ele. Os dois têm as mesmas permissões, herdadas de um grupo:

```sql
CREATE ROLE portal_app NOLOGIN;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA escola TO portal_app;
CREATE ROLE portal_a LOGIN IN ROLE portal_app;
CREATE ROLE portal_b LOGIN IN ROLE portal_app;
```

E o portal precisa saber **reler**. Se ele só lê a senha ao iniciar, a troca inclui reiniciar os servidores, um por vez.

## Quem confere mensagens dos outros

Se o seu sistema **valida** uma assinatura (um aviso de pagamento, por exemplo), aceite uma lista:

```py avisos.py
import hashlib
import hmac

CHAVES = {"2026-12": b"nova-chave-de-exemplo", "2026-06": b"velha-chave-de-exemplo"}
uso = dict.fromkeys(CHAVES, 0)

def assina(chave, corpo):
    return hmac.new(chave, corpo, hashlib.sha256).hexdigest()

def confere(corpo, assinatura):
    for apelido, chave in CHAVES.items():
        if hmac.compare_digest(assina(chave, corpo), assinatura):
            uso[apelido] += 1
            return True
    return False

for i in range(50):
    corpo = f"pagamento {i}".encode()
    remetente = b"velha-chave-de-exemplo" if i < 7 else b"nova-chave-de-exemplo"
    assert confere(corpo, assina(remetente, corpo))
assert not confere(b"pagamento 99", assina(b"outra", b"pagamento 99"))
print(uso, "-> pode desligar a de junho?", "não, ainda chegou com ela" if uso["2026-06"] else "sim")
```

O resultado:

```text saída
{'2026-12': 43, '2026-06': 7} -> pode desligar a de junho? não, ainda chegou com ela
```

Esse contador é o que responde ao passo 3. Quando a velha passar sete dias em zero, desligue.

## Vazou: a ordem muda

Com a chave na rua, cada minuto com as duas valendo é um minuto do invasor:

1. Crie a nova e distribua **só** ao essencial.
2. Desligue a velha **já**, mesmo que algo pare.
3. Conserte o que parou.
4. Olhe o que foi feito com a velha, desde o vazamento.

Combine antes com a direção quem autoriza parar o portal. Às 2h da manhã, é tarde para essa conversa. Veja [conter sem destruir as provas](/conceitos/conter-sem-destruir-as-provas).

## De quanto em quanto tempo?

A orientação atual do NIST é **não** obrigar pessoas a trocar senha por calendário. Para chaves de **máquina**, a conta é outra: ninguém precisa decorar, e a troca frequente limita o estrago. Bom é quando ela é automática. Melhor ainda é a que dura [minutos](/conceitos/trocar-chaves-fixas-por-oidc).

Troque também quando: alguém que a conhecia saiu; um fornecedor foi invadido; ninguém sabe desde quando ela existe.

## A ficha de cada segredo

```text segredos.md
SEGREDO        senha do banco do portal
Dono           Eva                        Substituto: Leo
Onde é usada   portal (3 servidores), relatório noturno, cópia de segurança
Onde mora      cofre: escola/portal/banco
Como trocar    ver troca-banco.md (testado em 2026-11-12, levou 9 min)
Sabemos quem usa?  sim, pelo nome do usuário no registro do banco
Última troca   2026-11-12
```

A terceira linha é onde as trocas dão errado: o relatório noturno que ninguém lembrava.

- [ ] Ficha para cada segredo de produção
- [ ] Troca treinada em dia calmo, com relógio
- [ ] Registro mostra **qual** chave foi usada
- [ ] Alerta se a velha aparecer depois de desligada
- [ ] Decisão pronta para o caso de vazamento

> [!nao] Mudar o valor no cofre e ir embora
>
> O cofre tem a nova; os programas continuam com a velha na memória. Tudo funciona, até o próximo reinício, na madrugada de domingo.

> [!atencao] Comece pela mais velha
>
> Ordene os segredos pela data da última troca. A primeira da lista costuma ser a mais usada, a mais espalhada e a que mais dá medo. É ela.
