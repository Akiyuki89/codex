> [!definicao]
>
> **Virada** (*cutover*) é a troca do sistema antigo pelo novo, com gente usando. O **plano de volta** é o caminho para desfazer, escrito antes, com hora marcada para desistir.

> [!analogia] A ponte ao lado
>
> Não se derruba a ponte velha para erguer a nova no mesmo lugar. Constrói-se **ao lado**. Num domingo de madrugada, com cones, o trânsito é desviado. A velha fica de pé por semanas: se aparecer uma rachadura na nova, os cones mudam de lugar em dez minutos.

```animacao
ponte-ao-lado-aws
```

## As três formas de virar

| Forma | Como | Parada | Volta |
| --- | --- | --- | --- |
| **De uma vez** | Para, copia, liga o novo | Minutos a horas | Ligar o antigo |
| **Aos poucos** | 5% das pessoas, depois 20%, depois todas | Quase nenhuma | Devolver os 5% |
| **Por partes** | Uma função por vez muda de lado | Nenhuma | Só aquela função |

A segunda pede que os **dois** lados usem o mesmo banco, ou bancos sincronizados. A terceira é o [padrão Strangler Fig](/conceitos/strangler-fig-pattern). Para sistemas pequenos, a primeira, às cinco da manhã de domingo, é a mais honesta.

## O roteiro da quitanda

Cada linha tem hora, dono e um jeito de conferir:

```text
ANTES
-7 dias   Ensaio completo com cópia dos dados. Cronometrar cada passo
-2 dias   Baixar o TTL do DNS de 3600 para 60
-1 dia    Avisar clientes. Congelar publicações nos dois lados
DIA
05:00     Página de manutenção no sistema antigo. Conferir: ninguém grava
05:05     Última sincronização do banco. Conferir: contagens iguais
05:15     Ligar o novo, sem clientes. Conferir: fazer um pedido de teste e cancelar
05:25     DECISÃO: segue ou volta? Dona: Jandira
05:30     Trocar o DNS. Conferir: acessos chegando no novo
05:45     Conferir: pedidos de clientes reais entrando e sendo pagos
06:30     HORA LIMITE. Se algo essencial falha, voltar sem discussão
DEPOIS
+1 dia    Conferir fila de e-mail, relatórios da noite, backup do novo
+14 dias  Desligar o antigo. Guardar o último backup por um ano
```

A linha das 06:30 é a mais valiosa. De madrugada, cansado, todo mundo acredita que "faltam só cinco minutos".

## Conferir os dados, e não achar

Contar linhas não basta: uma tabela pode ter o mesmo número e valores diferentes. Compare contagem, soma e uma impressão digital:

```py conferir.py
import hashlib, sqlite3

def banco(linhas):
    b = sqlite3.connect(":memory:")
    b.execute("create table pedidos (id integer, cliente text, centavos integer)")
    b.executemany("insert into pedidos values (?,?,?)", linhas)
    return b

base = [(i, f"cliente {i % 90}", 1500 + i * 7) for i in range(1, 5001)]
antigo = banco(base)
novo = banco([(i, c, v + (100 if i == 3120 else 0) - (100 if i == 3121 else 0)) for i, c, v in base])

def retrato(b):
    n, soma = b.execute("select count(*), sum(centavos) from pedidos").fetchone()
    h = hashlib.sha256()
    for linha in b.execute("select * from pedidos order by id"):
        h.update(repr(linha).encode())
    return {"linhas": n, "soma": soma, "digital": h.hexdigest()[:12]}

a, n = retrato(antigo), retrato(novo)
for k in a:
    print(f"{k:<8} {a[k]!s:>13} {n[k]!s:>13}  {'ok' if a[k] == n[k] else 'DIFERENTE'}")
```

```bash
python3 conferir.py
```

```text saída
linhas            5000          5000  ok
soma          95017500      95017500  ok
digital   86caa61ae683  549e6a237e9f  DIFERENTE
```

Contagem e soma bateram, e duas linhas estavam trocadas. Só a impressão digital viu.

## O ponto sem volta

**Até quando voltar é de graça**

```fluxo
Novo ligado, sem clientes | volta: apontar o DNS de novo
Clientes lendo no novo | volta: idem
Primeiro pedido gravado no novo | a partir daqui, voltar **perde** pedidos
Uma semana de pedidos no novo | voltar virou outra migração
```

Há duas formas de empurrar esse ponto para a frente: gravar nos dois lados por um tempo, ou manter uma replicação **de volta**, do novo para o antigo, com o [DMS](/conceitos/migrar-com-o-banco-no-ar-com-dms). As duas dão trabalho. Use para o que envolve dinheiro.

```ramos
Algo deu errado. Voltar?
Uma função secundária falha, e há contorno -> Siga, e conserte
Pedidos ou pagamentos falham, e não sei por quê -> Volte agora
Está lento, mas funciona -> Aumente a máquina, e volte se passar da hora limite
Passou da hora limite -> Volte. A decisão já foi tomada na semana passada
```

## O DNS não é instantâneo

Mesmo com TTL de 60 segundos, alguns clientes continuam no endereço antigo por horas. Deixe no sistema antigo um **repasse** para o novo (um Nginx com `proxy_pass`), e não a página de manutenção. Sem isso, as duas lojas recebem pedidos ao mesmo tempo.

> [!nao] Ensaie a volta também
>
> Quase todos ensaiam a ida. Ponha no ensaio uma volta completa, com o cronômetro. Um plano de volta nunca testado é um desejo.

> [!atencao] Não aproveite a viagem
>
> "Já que vamos parar, atualizamos o PHP." Se algo falhar, ninguém saberá se foi a mudança ou o PHP. Na virada muda-se **só** o lugar.
